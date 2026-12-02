import React, { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, Legend, ReferenceLine
} from 'recharts';
import {
  Package, TrendingUp, Globe2, Factory, DollarSign, ShieldCheck,
  AlertTriangle, RotateCcw, CheckCircle2
} from 'lucide-react';
import { INDIA_EXPORT_TREND, ESI_RIVALS, MARKETS, MarketCandidate } from './data/tradeData';

const fmtUsd = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

const fmtNum = (n: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

export default function App() {
  // Interactive Scorecard Weights (sum normalized dynamically if user tweaks, or direct)
  const [wSize, setWSize] = useState(25);
  const [wGrowth, setWGrowth] = useState(20);
  const [wUv, setWUv] = useState(20);
  const [wAccess, setWAccess] = useState(20);
  const [wLogistics, setWLogistics] = useState(15);

  // Interactive Financial & Operational Inputs
  const [unitsPerWeek, setUnitsPerWeek] = useState(120); // tonnes/week
  const [supplyWeeks, setSupplyWeeks] = useState(50);    // weeks/year
  const [sellingPrice, setSellingPrice] = useState(2150); // USD/tonne CIF
  const [varCost, setVarCost] = useState(1850);           // USD/tonne
  const [fixedCosts, setFixedCosts] = useState(450000);   // USD/year

  const resetDefaults = () => {
    setWSize(25); setWGrowth(20); setWUv(20); setWAccess(20); setWLogistics(15);
    setUnitsPerWeek(120); setSupplyWeeks(50); setSellingPrice(2150); setVarCost(1850); setFixedCosts(450000);
  };

  const applyPreset = (preset: 'base' | 'growth' | 'risk' | 'size') => {
    if (preset === 'base') { setWSize(25); setWGrowth(20); setWUv(20); setWAccess(20); setWLogistics(15); }
    if (preset === 'growth') { setWSize(15); setWGrowth(35); setWUv(15); setWAccess(20); setWLogistics(15); }
    if (preset === 'risk') { setWSize(15); setWGrowth(15); setWUv(15); setWAccess(30); setWLogistics(25); }
    if (preset === 'size') { setWSize(45); setWGrowth(15); setWUv(15); setWAccess(15); setWLogistics(10); }
  };

  // Dynamic Market Rankings
  const totalWeight = wSize + wGrowth + wUv + wAccess + wLogistics || 1;
  const rankedMarkets = useMemo(() => {
    return MARKETS.map((m) => {
      const raw =
        m.sizeScore * wSize +
        m.growthScore * wGrowth +
        m.uvScore * wUv +
        m.accessScore * wAccess +
        m.logisticsScore * wLogistics;
      const score = Number((raw / totalWeight).toFixed(2));
      return { ...m, score };
    }).sort((a, b) => b.score - a.score || b.accessScore - a.accessScore);
  }, [wSize, wGrowth, wUv, wAccess, wLogistics, totalWeight]);

  const selectedMarket: MarketCandidate & { score: number } = rankedMarkets[0];

  // Dynamic Financial Calculations
  const fin = useMemo(() => {
    const volume = unitsPerWeek * supplyWeeks;
    const revenue = volume * sellingPrice;
    const contribPerT = sellingPrice - varCost;
    const totalContrib = contribPerT * volume;
    const profit = totalContrib - fixedCosts;
    const breakEven = contribPerT > 0 ? Math.ceil(fixedCosts / contribPerT) : null;

    // Top-down market share implied
    const impliedSharePct = (revenue / (selectedMarket.imports2024UsdM * 1_000_000)) * 100;
    const jslCrapPct = (volume / 2_050_000) * 100;

    // Pessimistic 1: RM cost +8% (RM ~1360/1850 of varCost) & Price -5%
    const p1Price = sellingPrice * 0.95;
    const p1VarCost = varCost + (varCost * (1360 / 1850)) * 0.08;
    const p1Contrib = p1Price - p1VarCost;
    const p1Profit = p1Contrib * volume - fixedCosts;
    const p1Be = p1Contrib > 0 ? Math.ceil(fixedCosts / p1Contrib) : null;

    // Pessimistic 2: Volume -30% & Freight +100% (+$84/t)
    const p2Vol = Math.round(volume * 0.7);
    const p2VarCost = varCost + selectedMarket.freightUsdPerT;
    const p2Contrib = sellingPrice - p2VarCost;
    const p2Profit = p2Contrib * p2Vol - fixedCosts;
    const p2Be = p2Contrib > 0 ? Math.ceil(fixedCosts / p2Contrib) : null;

    // Pessimistic 3 (Combined Downside): Volume -20%, RM +6%, Price -5%
    const p3Vol = Math.round(volume * 0.8);
    const p3Price = sellingPrice * 0.95;
    const p3VarCost = varCost + (varCost * (1360 / 1850)) * 0.06;
    const p3Contrib = p3Price - p3VarCost;
    const p3Profit = p3Contrib * p3Vol - fixedCosts;
    const p3Be = p3Contrib > 0 ? Math.ceil(fixedCosts / p3Contrib) : null;

    const worstCaseProfit = Math.min(p1Profit, p2Profit, p3Profit);

    return {
      volume, revenue, contribPerT, totalContrib, profit, breakEven,
      impliedSharePct, jslCrapPct,
      p1Price, p1VarCost, p1Contrib, p1Profit, p1Be,
      p2Vol, p2VarCost, p2Contrib, p2Profit, p2Be,
      p3Vol, p3Price, p3VarCost, p3Contrib, p3Profit, p3Be,
      worstCaseProfit,
    };
  }, [unitsPerWeek, supplyWeeks, sellingPrice, varCost, fixedCosts, selectedMarket]);

  const breakEvenChartData = useMemo(() => {
    const maxV = Math.max(fin.volume * 1.25, 3000);
    const pts = [];
    for (let i = 0; i <= 6; i++) {
      const v = Math.round((maxV / 6) * i);
      pts.push({
        volume: v,
        Revenue: Math.round((v * sellingPrice) / 1000),
        TotalCost: Math.round((fixedCosts + v * varCost) / 1000),
      });
    }
    return pts;
  }, [fin.volume, sellingPrice, varCost, fixedCosts]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-[#142B4A] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-teal-300 font-semibold">
              <span>Trade Analytics Export Business Model</span>
              <span>•</span>
              <span>HS 721934</span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold mt-0.5">
              Cold-Rolled Stainless Steel — India Export Strategy
            </h1>
            <p className="text-xs text-slate-300 mt-0.5">
              Patel Smit Upendrabhai (DM272079) | Sector: Metals | Data: UN Comtrade, ITC Trade Map, MacMap, JSL FY26
            </p>
          </div>
          <button
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 self-start md:self-auto px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium border border-slate-600 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset All Inputs
          </button>
        </div>
      </header>

      {/* Sticky Live Summary Panel */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-2.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <div className="bg-[#EAF1F8] rounded-lg px-3 py-1.5 border border-blue-200">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Selected Market</div>
            <div className="text-sm font-bold text-[#142B4A] truncate">{selectedMarket.name} ({selectedMarket.score.toFixed(2)})</div>
          </div>
          <div className="bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Export Volume</div>
            <div className="text-sm font-bold text-slate-900">{fmtNum(fin.volume)} t/yr</div>
          </div>
          <div className="bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Year-1 Revenue</div>
            <div className="text-sm font-bold text-[#2864A0]">{fmtUsd(fin.revenue)}</div>
          </div>
          <div className={`rounded-lg px-3 py-1.5 border ${fin.profit >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
            <div className="text-[10px] font-semibold uppercase text-slate-500">Op. Profit (EBIT)</div>
            <div className={`text-sm font-bold ${fin.profit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {fmtUsd(fin.profit)}
            </div>
          </div>
          <div className="bg-slate-50 rounded-lg px-3 py-1.5 border border-slate-200">
            <div className="text-[10px] font-semibold uppercase text-slate-500">Break-Even</div>
            <div className="text-sm font-bold text-slate-900">
              {fin.breakEven !== null ? `${fmtNum(fin.breakEven)} t` : 'Unachievable'}
            </div>
          </div>
          <div className={`rounded-lg px-3 py-1.5 border ${fin.worstCaseProfit >= 0 ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200'}`}>
            <div className="text-[10px] font-semibold uppercase text-slate-500">Worst-Case Profit</div>
            <div className={`text-sm font-bold ${fin.worstCaseProfit >= 0 ? 'text-amber-800' : 'text-rose-700'}`}>
              {fmtUsd(fin.worstCaseProfit)}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        {/* STEP 1: PRODUCT & HS CODE */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-5 h-5 text-[#168A83]" />
            <h2 className="text-lg font-bold text-[#142B4A]">Step 1. Product &amp; HS Classification</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">HS 6-Digit Code</div>
              <div className="text-xl font-bold text-[#142B4A] mt-0.5">721934</div>
              <p className="text-xs text-slate-600 mt-1">
                Flat-rolled stainless steel, width &ge; 600 mm, cold-rolled, 0.5–1.0 mm thick (HS code does not specify grade or finish).
              </p>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Proposed Commercial Spec</div>
              <div className="text-base font-bold text-[#142B4A] mt-0.5">AISI 304, 2B Finish, 0.5–1.0 mm</div>
              <p className="text-xs text-slate-600 mt-1">
                Width &ge; 600 mm (subject to buyer &amp; mill verification). Targets appliances, kitchenware, and industrial fabrication.
              </p>
            </div>
            <div className="bg-[#EAF1F8] p-3.5 rounded-lg border border-blue-200">
              <div className="text-xs font-semibold text-slate-500 uppercase">Export Potential Map (ITC)</div>
              <div className="text-xl font-bold text-[#2864A0] mt-0.5">$88M Potential ($60M Unrealized)</div>
              <p className="text-xs text-slate-700 mt-1">
                Strong headroom to scale exports when routed to tariff-open, non-AD markets.
              </p>
            </div>
          </div>
        </section>

        {/* STEP 2: INDIA'S COMPETITIVE EDGE */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-[#168A83]" />
            <h2 className="text-lg font-bold text-[#142B4A]">Step 2. India&apos;s Competitive Edge (RCA, Unit Value, ESI &amp; HHI)</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">India Exports (2024 / 2025)</div>
              <div className="text-lg font-bold text-[#142B4A]">$42.4M / $48.8M</div>
              <div className="text-xs text-teal-700">20,309 t &rarr; 28,160 t (+38.7%)</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">World Share &amp; Rank (2024 Complete)</div>
              <div className="text-lg font-bold text-[#142B4A]">0.81% (#16)</div>
              <div className="text-xs text-slate-600">2025*: 1.03% (Taiwan absent in 2025)</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">India RCA &amp; HS2 Basket HHI</div>
              <div className="text-lg font-bold text-amber-700">RCA 0.42 &rarr; 0.53*</div>
              <div className="text-xs text-slate-600">India Export Basket Concentration (HS2 HHI): 0.061 (not 721934 dest. HHI)</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Structural Peers (HS2 ESI, 2024)</div>
              <div className="text-sm font-bold text-[#142B4A]">TUR (65.0), BEL (64.0), ITA (62.7)</div>
              <div className="text-xs text-slate-600">Direct 721934 rivals: CHN, IDN, TWN</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-6">
            <div className="h-64 min-w-0">
              <div className="text-xs font-semibold text-slate-600 mb-2">India vs World Export Unit Value (USD/tonne, 2021–2025)</div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={INDIA_EXPORT_TREND}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="indiaUv" name="India UV ($/t)" fill="#168A83" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="worldUv" name="World Avg UV ($/t)" fill="#142B4A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="h-64">
              <div className="text-xs font-semibold text-slate-600 mb-2">Export Similarity Index (ESI) vs India (2024, HS2 Basket)</div>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ESI_RIVALS} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 75]} tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="country" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="esi" name="ESI Score" fill="#D69E36" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* STEP 3: MARKET SELECTION & SCORECARD */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-[#168A83]" />
              <h2 className="text-lg font-bold text-[#142B4A]">Step 3. Market Selection &amp; Interactive Weighted Scorecard</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => applyPreset('base')} className="px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 font-medium cursor-pointer">Base (25/20/20/20/15)</button>
              <button onClick={() => applyPreset('growth')} className="px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 font-medium cursor-pointer">Growth-Seeking</button>
              <button onClick={() => applyPreset('risk')} className="px-2.5 py-1 text-xs rounded bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 font-medium cursor-pointer">Risk-Averse</button>
              <button onClick={() => applyPreset('size')} className="px-2.5 py-1 text-xs rounded bg-slate-100 hover:bg-slate-200 font-medium cursor-pointer">Size-Seeking</button>
            </div>
          </div>

          {/* Sliders */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5 bg-[#EAF1F8] p-3.5 rounded-lg border border-blue-200">
            {[
              { label: 'Import Size', val: wSize, set: setWSize },
              { label: '5Y Growth', val: wGrowth, set: setWGrowth },
              { label: 'Unit Value', val: wUv, set: setWUv },
              { label: 'Market Access', val: wAccess, set: setWAccess },
              { label: 'Logistics Risk', val: wLogistics, set: setWLogistics },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-xs font-semibold text-[#142B4A] mb-1">
                  <span>{item.label}</span>
                  <span>{Math.round((item.val / totalWeight) * 100)}%</span>
                </div>
                <input
                  type="range" min={0} max={60} value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full accent-[#168A83] cursor-pointer"
                />
              </div>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs md:text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#142B4A] text-white">
                  <th className="p-2.5 rounded-tl-lg">Rank</th>
                  <th className="p-2.5">Importing Market</th>
                  <th className="p-2.5 text-right">2024 Imports</th>
                  <th className="p-2.5 text-right">5Y CAGR</th>
                  <th className="p-2.5 text-right">Unit Value</th>
                  <th className="p-2.5 text-right">India Share</th>
                  <th className="p-2.5 text-center">Access (1–5)</th>
                  <th className="p-2.5 text-center">Logistics (1–5)</th>
                  <th className="p-2.5 text-right rounded-tr-lg">Weighted Score</th>
                </tr>
              </thead>
              <tbody>
                {rankedMarkets.map((m, idx) => (
                  <tr key={m.iso3} className={`border-b border-slate-200 ${idx === 0 ? 'bg-emerald-50 font-semibold' : 'hover:bg-slate-50'}`}>
                    <td className="p-2.5">#{idx + 1}</td>
                    <td className="p-2.5 flex items-center gap-1.5">
                      {idx === 0 && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                      {m.name}
                    </td>
                    <td className="p-2.5 text-right">${m.imports2024UsdM.toFixed(1)}M</td>
                    <td className="p-2.5 text-right">{m.cagr2020_24Pct.toFixed(2)}%</td>
                    <td className="p-2.5 text-right">${fmtNum(m.unitValue2024)}/t</td>
                    <td className="p-2.5 text-right">{m.indiaShare2024Pct.toFixed(2)}%</td>
                    <td className="p-2.5 text-center">{m.accessScore}</td>
                    <td className="p-2.5 text-center">{m.logisticsScore}</td>
                    <td className="p-2.5 text-right font-bold text-[#142B4A]">{m.score.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>2025 Market-Risk Note (Rep. of Korea):</strong> Korea&apos;s HS 721934 imports contracted in 2025 to <strong>$197.67M</strong> (vs $260.16M in 2024, -24.0%) and <strong>116,227 t</strong> (vs 137,595 t, -15.5%). Entering Korea requires displacing AD-hit Chinese/Indonesian tons rather than relying on organic market growth.
          </div>
        </section>

        {/* STEP 4 & 5: EXPORT VOLUME, UNIT ECONOMICS & STRESS TESTS */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* STEP 4 */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <Factory className="w-5 h-5 text-[#168A83]" />
              <h2 className="text-lg font-bold text-[#142B4A]">Step 4. Export Volume &amp; Capacity</h2>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Weekly Volume (tonnes/week): <span className="text-[#142B4A]">{unitsPerWeek} t</span>
                  </label>
                  <input
                    type="range" min={20} max={300} step={10} value={unitsPerWeek}
                    onChange={(e) => setUnitsPerWeek(Number(e.target.value))}
                    className="w-full accent-[#168A83] cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Supply Weeks / Year: <span className="text-[#142B4A]">{supplyWeeks} wks</span>
                  </label>
                  <input
                    type="range" min={12} max={52} step={1} value={supplyWeeks}
                    onChange={(e) => setSupplyWeeks(Number(e.target.value))}
                    className="w-full accent-[#168A83] cursor-pointer"
                  />
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Bottom-Up Annual Target (Proposed):</span>
                  <span className="font-bold text-[#142B4A]">{fmtNum(fin.volume)} tonnes ({Math.round(fin.volume / 22)} TEUs @ 22t)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">JSL CRAP Capacity Utilization (2.05 MTPA):</span>
                  <span className="font-bold text-teal-700">{fin.jslCrapPct.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Top-Down Share of {selectedMarket.name} (${selectedMarket.imports2024UsdM.toFixed(1)}M):</span>
                  <span className="font-bold text-[#2864A0]">{fin.impliedSharePct.toFixed(2)}%</span>
                </div>
                <div className="pt-1 border-t border-slate-200 text-[11px] text-slate-600">
                  <strong>Phased Ramp (Proposed Target, Not Secured Orders):</strong> Q1 Entry/Trials (~300 t) &rarr; Q2 Initial POs (~1,200 t) &rarr; H2 Expansion (~4,500 t) = 6,000 t (Anchor Service Centres 3,200 t | Distributors 1,800 t | Fabricators 1,000 t).
                </div>
              </div>

              <div className="h-52">
                <div className="text-xs font-semibold text-slate-600 mb-1">Break-Even Trajectory ($ Thousands)</div>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={breakEvenChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="volume" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="Revenue" stroke="#168A83" strokeWidth={2.5} dot={false} />
                    <Line type="monotone" dataKey="TotalCost" stroke="#C75B5B" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                    {fin.breakEven && <ReferenceLine x={fin.breakEven} stroke="#D69E36" strokeDasharray="3 3" />}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* STEP 5 */}
          <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm min-w-0">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="w-5 h-5 text-[#168A83]" />
              <h2 className="text-lg font-bold text-[#142B4A]">Step 5. Money, Unit Economics &amp; Stress Tests</h2>
            </div>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Selling Price ($/t)</label>
                <input
                  type="number" value={sellingPrice} step={25}
                  onChange={(e) => setSellingPrice(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Variable Cost ($/t)</label>
                <input
                  type="number" value={varCost} step={25}
                  onChange={(e) => setVarCost(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">Fixed Costs ($/yr)</label>
                <input
                  type="number" value={fixedCosts} step={25000}
                  onChange={(e) => setFixedCosts(Number(e.target.value) || 0)}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-lg font-semibold"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-[#142B4A] text-white">
                    <th className="p-2">Scenario</th>
                    <th className="p-2 text-right">Volume</th>
                    <th className="p-2 text-right">Contrib/t</th>
                    <th className="p-2 text-right">Break-Even</th>
                    <th className="p-2 text-right">Scenario EBIT</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-200 bg-emerald-50/60 font-medium">
                    <td className="p-2">Base Case (CIF)</td>
                    <td className="p-2 text-right">{fmtNum(fin.volume)} t</td>
                    <td className="p-2 text-right">${fin.contribPerT.toFixed(0)}</td>
                    <td className="p-2 text-right">{fin.breakEven ? `${fmtNum(fin.breakEven)} t` : 'N/A'}</td>
                    <td className="p-2 text-right font-bold text-emerald-700">{fmtUsd(fin.profit)}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2">Pess. 1 (RM +8%, Price -5%)</td>
                    <td className="p-2 text-right">{fmtNum(fin.volume)} t</td>
                    <td className="p-2 text-right">${fin.p1Contrib.toFixed(1)}</td>
                    <td className="p-2 text-right">{fin.p1Be ? `${fmtNum(fin.p1Be)} t` : 'N/A'}</td>
                    <td className={`p-2 text-right font-bold ${fin.p1Profit >= 0 ? 'text-amber-700' : 'text-rose-700'}`}>
                      {fmtUsd(fin.p1Profit)}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2">Pess. 2 (Vol -30%, Frt +100%)</td>
                    <td className="p-2 text-right">{fmtNum(fin.p2Vol)} t</td>
                    <td className="p-2 text-right">${fin.p2Contrib.toFixed(0)}</td>
                    <td className="p-2 text-right">{fin.p2Be ? `${fmtNum(fin.p2Be)} t` : 'N/A'}</td>
                    <td className={`p-2 text-right font-bold ${fin.p2Profit >= 0 ? 'text-amber-700' : 'text-rose-700'}`}>
                      {fmtUsd(fin.p2Profit)}
                    </td>
                  </tr>
                  <tr className="border-b border-slate-200 bg-rose-50/40">
                    <td className="p-2">Pess. 3 Combined (Vol -20%, RM +6%, P -5%)</td>
                    <td className="p-2 text-right">{fmtNum(fin.p3Vol)} t</td>
                    <td className="p-2 text-right">${fin.p3Contrib.toFixed(1)}</td>
                    <td className="p-2 text-right">{fin.p3Be ? `${fmtNum(fin.p3Be)} t` : 'N/A'}</td>
                    <td className={`p-2 text-right font-bold ${fin.p3Profit >= 0 ? 'text-amber-700' : 'text-rose-700'}`}>
                      {fmtUsd(fin.p3Profit)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] text-slate-700 space-y-1">
              <div><strong>Price &amp; OpEx Basis (Assumptions):</strong> Proposed AISI 304 2B price <strong>${sellingPrice}/t CIF</strong> is a financial-model assumption (not an actual mill quotation), anchored to aggregate India&rarr;KOR UVs ($2,371/t in &apos;24; $2,049/t in &apos;25) vs KOR import UV ($1,891/t in &apos;24). Freight ($84/t) is an indicative benchmark.</div>
              <div><strong>OpEx vs Working Capital (No Double-Counting):</strong> Operating Fixed Costs (${fmtNum(fixedCosts)}/yr = Sales/CEPA $180k + KS QA $90k + Docs/Liaison $90k + Trade-Credit Admin $90k) yield <strong>Operating Profit (EBIT): {fmtUsd(fin.profit)}</strong>. Deducting separate annual financing cost (~$102,600 on ~$1.37M 45-day WC @ 7.5%) yields <strong>Illustrative Profit Before Tax: {fmtUsd(fin.profit - 102600)}</strong> ($0 CapEx).</div>
            </div>
            <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <span>
                <strong>Mitigation:</strong> Pass through LME Nickel/FeCr volatility via quarterly alloy-surcharge clauses; lock fixed-slot 20ft FCL freight contracts.
              </span>
            </div>
          </section>
        </div>

        {/* STEP 6: MARKET ACCESS & LOGISTICS */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-[#168A83]" />
            <h2 className="text-lg font-bold text-[#142B4A]">Step 6. Market Access, NTMs &amp; Logistics ({selectedMarket.name})</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
              <div className="font-bold text-sm text-[#142B4A]">Tariffs, Remedies &amp; RoO</div>
              <div><strong>MFN Basic Duty:</strong> {selectedMarket.mfnDuty}</div>
              <div><strong>Preferential Duty:</strong> {selectedMarket.indiaPrefDuty}</div>
              <div><strong>India AD / CVD / SG:</strong> <span className="font-semibold text-teal-700">{selectedMarket.indiaEffectiveDuty}</span></div>
              <div><strong>Rivals:</strong> {selectedMarket.rival1Duty}; {selectedMarket.rival2Duty}</div>
              <div className="text-slate-600 pt-1">{selectedMarket.tradeRemedies}</div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-bold text-sm text-[#142B4A]">Non-Tariff Measures ({selectedMarket.ntmCount})</div>
              <ul className="list-disc pl-4 space-y-1 text-slate-700">
                {selectedMarket.top3Ntms.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>
            <div className="p-3.5 rounded-lg bg-[#EAF1F8] border border-blue-200 space-y-1.5">
              <div className="font-bold text-sm text-[#142B4A]">Logistics &amp; Contingency Route</div>
              <div><strong>Primary Route:</strong> {selectedMarket.route}</div>
              <div><strong>Transit Time:</strong> {selectedMarket.transitDays} (~${selectedMarket.freightUsdPerT}/t)</div>
              <div className="text-slate-700 pt-1">
                <strong>Contingency:</strong> Backup corridor via JSL Hisar &rarr; Mundra/JNPT &rarr; Busan; secondary pivot to USA (316L) or Spain post-EU FTA ratification.
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
