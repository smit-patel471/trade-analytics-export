export interface MarketCandidate {
  iso3: string;
  name: string;
  imports2024UsdM: number;
  imports2025UsdM: number;
  cagr2020_24Pct: number;
  unitValue2024: number;
  indiaShare2024Pct: number;
  indiaShare2025Pct: number;
  supplierHhi: number;
  sizeScore: number;
  growthScore: number;
  uvScore: number;
  accessScore: number;
  logisticsScore: number;
  mfnDuty: string;
  indiaPrefDuty: string;
  indiaEffectiveDuty: string;
  rival1Duty: string;
  rival2Duty: string;
  ntmCount: string;
  top3Ntms: string[];
  tradeRemedies: string;
  route: string;
  transitDays: string;
  freightUsdPerT: number;
}

export const INDIA_EXPORT_TREND = [
  { year: '2021', indiaValueM: 87.56, indiaQtyKt: 39.78, indiaUv: 2201, worldUv: 2581, rca: 0.663, sharePct: 1.20 },
  { year: '2022', indiaValueM: 83.13, indiaQtyKt: 28.19, indiaUv: 2948, worldUv: 3142, rca: 0.520, sharePct: 0.99 },
  { year: '2023', indiaValueM: 48.85, indiaQtyKt: 21.06, indiaUv: 2320, worldUv: 2608, rca: 0.444, sharePct: 0.84 },
  { year: '2024', indiaValueM: 42.43, indiaQtyKt: 20.31, indiaUv: 2089, worldUv: 2469, rca: 0.417, sharePct: 0.81 },
  { year: '2025', indiaValueM: 48.81, indiaQtyKt: 28.16, indiaUv: 1733, worldUv: 2295, rca: 0.532, sharePct: 1.03 },
];

export const ESI_RIVALS = [
  { country: 'Türkiye', iso3: 'TUR', esi: 65.04, hhi: 0.0464, rank721934: 13 },
  { country: 'Belgium', iso3: 'BEL', esi: 63.97, hhi: 0.0680, rank721934: 4 },
  { country: 'Italy', iso3: 'ITA', esi: 62.65, hhi: 0.0565, rank721934: 5 },
  { country: 'Indonesia', iso3: 'IDN', esi: 59.64, hhi: 0.0680, rank721934: 2 },
  { country: 'Germany', iso3: 'DEU', esi: 58.62, hhi: 0.0595, rank721934: 9 },
  { country: 'China', iso3: 'CHN', esi: 54.22, hhi: 0.1051, rank721934: 1 },
  { country: 'Rep. of Korea', iso3: 'KOR', esi: 53.51, hhi: 0.1434, rank721934: 7 },
];

export const MARKETS: MarketCandidate[] = [
  {
    iso3: 'KOR',
    name: 'Rep. of Korea',
    imports2024UsdM: 260.16,
    imports2025UsdM: 197.67,
    cagr2020_24Pct: 4.18,
    unitValue2024: 1891,
    indiaShare2024Pct: 1.82,
    indiaShare2025Pct: 0.92,
    supplierHhi: 0.320,
    sizeScore: 4,
    growthScore: 2,
    uvScore: 2,
    accessScore: 5,
    logisticsScore: 5,
    mfnDuty: '0.0% (WTO zero-for-zero)',
    indiaPrefDuty: '0.0% (IK-CEPA; no extra cut vs 0% MFN)',
    indiaEffectiveDuty: '0.0% (Excluded from AD; relative edge vs CHN/IDN)',
    rival1Duty: 'China: 23.69%–25.82% AD (excl. Price Undertakings)',
    rival2Duty: 'Indonesia: 25.82% AD | Taiwan: 7.17%–9.47% AD',
    ntmCount: '~8–11 measures',
    top3Ntms: [
      'KS (Korean Industrial Standards) conformity for industrial/construction steel',
      'Mill Test Certificate (chemical/mechanical specs & origin verification)',
      'KCS UNI-PASS customs clearance & IK-CEPA Form-K CoO (CTSH + 35% RVC)',
    ],
    tradeRemedies: 'None on India. MOEF Order No. 1126 (May 16, 2025, valid to May 2030) covers flat-rolled SS <=8mm under HS 7219/7220 (incl. 7219.34), hitting China (23.69%-25.82%), Indonesia (25.82%), and Taiwan (7.17%-9.47%), excluding Price Undertaking mills.',
    route: 'JSL Jajpur -> Paradip Port -> Singapore -> Busan Port',
    transitDays: '14–20 days',
    freightUsdPerT: 84,
  },
  {
    iso3: 'DEU',
    name: 'Germany',
    imports2024UsdM: 635.86,
    imports2025UsdM: 618.69,
    cagr2020_24Pct: 5.55,
    unitValue2024: 2939,
    indiaShare2024Pct: 0.06,
    indiaShare2025Pct: 0.16,
    supplierHhi: 0.195,
    sizeScore: 5,
    growthScore: 3,
    uvScore: 5,
    accessScore: 2,
    logisticsScore: 2,
    mfnDuty: '0.0%',
    indiaPrefDuty: 'None (GSP graduated Jan 2026)',
    indiaEffectiveDuty: '14.3%–42.8% in-quota; 64.3%–92.8% OQ',
    rival1Duty: 'China: 24.4%–25.3% AD (+50% OQ)',
    rival2Duty: 'Korea: 0.0% (EU–Korea FTA TRQ)',
    ntmCount: '~18–24 measures',
    top3Ntms: [
      'EU CBAM Definitive Phase (Jan 2026): Authorised Declarant & ETS certificates',
      'EU Steel Import Surveillance & Cat 9 TRQ Licensing (Reg 2026/1384)',
      'EN 10204 3.1/3.2 Mill Test Certificate with Country of Melt & Pour',
    ],
    tradeRemedies: 'Reg 2021/2012 & 2022/433: 14.3% AD+CVD (JSL) / 42.8% (Others) + Reg 2026/1384 Cat 9 TRQ (50% out-of-quota duty).',
    route: 'JSL Hisar -> Mundra/JNPT -> Cape of Good Hope -> Hamburg/Rotterdam',
    transitDays: '30–45 days',
    freightUsdPerT: 155,
  },
  {
    iso3: 'ITA',
    name: 'Italy',
    imports2024UsdM: 550.35,
    imports2025UsdM: 706.73,
    cagr2020_24Pct: 3.73,
    unitValue2024: 2468,
    indiaShare2024Pct: 0.29,
    indiaShare2025Pct: 0.17,
    supplierHhi: 0.143,
    sizeScore: 5,
    growthScore: 2,
    uvScore: 4,
    accessScore: 2,
    logisticsScore: 3,
    mfnDuty: '0.0%',
    indiaPrefDuty: 'None (GSP graduated Jan 2026)',
    indiaEffectiveDuty: '14.3%–42.8% in-quota; 64.3%–92.8% OQ',
    rival1Duty: 'China: 24.4%–25.3% AD (+50% OQ)',
    rival2Duty: 'Korea: 0.0% (EU–Korea FTA TRQ)',
    ntmCount: '~18–24 measures',
    top3Ntms: [
      'EU CBAM Definitive Phase (Jan 2026): Authorised Declarant & ETS certificates',
      'EU Steel Import Surveillance & ADM Italy port TRQ verification',
      'EN 10204 3.1/3.2 Mill Test Certificate with Country of Melt & Pour',
    ],
    tradeRemedies: 'Same EU AD/CVD (14.3% JSL / 42.8% Others) + Reg 2026/1384 Cat 9 TRQ (50% out-of-quota).',
    route: 'JSL Hisar -> Mundra/JNPT -> Suez / Med -> Genoa / La Spezia',
    transitDays: '25–38 days',
    freightUsdPerT: 135,
  },
  {
    iso3: 'ESP',
    name: 'Spain',
    imports2024UsdM: 163.80,
    imports2025UsdM: 118.54,
    cagr2020_24Pct: 20.66,
    unitValue2024: 2307,
    indiaShare2024Pct: 5.95,
    indiaShare2025Pct: 9.93,
    supplierHhi: 0.158,
    sizeScore: 3,
    growthScore: 5,
    uvScore: 3,
    accessScore: 2,
    logisticsScore: 3,
    mfnDuty: '0.0%',
    indiaPrefDuty: 'None (GSP graduated Jan 2026)',
    indiaEffectiveDuty: '14.3%–42.8% in-quota; 64.3%–92.8% OQ',
    rival1Duty: 'China: 24.4%–25.3% AD (+50% OQ)',
    rival2Duty: 'Korea: 0.0% (EU–Korea FTA TRQ)',
    ntmCount: '~18–24 measures',
    top3Ntms: [
      'EU CBAM Definitive Phase (Jan 2026): Authorised Declarant & ETS certificates',
      'AEAT Single Window TRQ & Steel Import Surveillance',
      'EN 10204 3.1/3.2 Mill Test Certificate with Country of Melt & Pour',
    ],
    tradeRemedies: 'Same EU AD/CVD (14.3% JSL / 42.8% Others) + Reg 2026/1384 Cat 9 TRQ (50% out-of-quota).',
    route: 'JSL Hisar -> Mundra/JNPT -> Suez / Med -> Valencia / Barcelona',
    transitDays: '25–38 days',
    freightUsdPerT: 125,
  },
  {
    iso3: 'USA',
    name: 'USA',
    imports2024UsdM: 240.35,
    imports2025UsdM: 218.33,
    cagr2020_24Pct: 13.38,
    unitValue2024: 2633,
    indiaShare2024Pct: 4.22,
    indiaShare2025Pct: 9.43,
    supplierHhi: 0.128,
    sizeScore: 3,
    growthScore: 4,
    uvScore: 4,
    accessScore: 1,
    logisticsScore: 2,
    mfnDuty: '0.0% (Free)',
    indiaPrefDuty: 'None (US GSP terminated 2019)',
    indiaEffectiveDuty: '50.0% (Section 232)',
    rival1Duty: 'Korea: 50.0% (Sec 232)',
    rival2Duty: 'China: 195.9%–323.8% stacked',
    ntmCount: '~12–16 measures',
    top3Ntms: [
      'SIMA Steel Import License (mandatory prior to CBP Form 7501 with Melt & Pour)',
      'Buy America / Buy American Act domestic melt-and-pour rules',
      'ASTM / ASME / AISI Mill Test Certificates',
    ],
    tradeRemedies: '50.0% Section 232 tariff on India & Korea (no SSSS AD/CVD on India). China hit with 195.86%–323.75% (Sec 232 + Sec 301 + AD/CVD).',
    route: 'JSL Hisar -> Mundra/JNPT -> Newark / Houston',
    transitDays: '28–45 days',
    freightUsdPerT: 160,
  },
];
