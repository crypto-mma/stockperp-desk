export type Ticker = 'NVDA' | 'MU' | 'AVGO' | 'QQQ' | 'SOXL';
export type VenueId = 'Arcus' | 'Variational';
export type Direction = 'LONG' | 'SHORT';
export type WeekendWindow = 'regular' | 'fomc' | 'earnings';
export type VolRegime = 'normal' | 'high';
export type RiskTier = 'high' | 'caution' | 'low';
export type Locale = 'en' | 'ko';
export type CardRatio = '16:9' | '4:5';

export interface VenueMarketSpec {
  readonly imRegular: number;
  readonly imNight: number;
  readonly mm: number;
  readonly maxLevRegular: number;
  readonly maxLevNight: number;
  readonly fundingApr: number;
  readonly fundingAprDisplay: string;
  readonly fixedMode: boolean;
}

export interface CorporateActionSnapshot {
  readonly dividendExDateClear: boolean;
  readonly stockSplitClear: boolean;
  readonly reduceOnlyWindowEt: string;
  readonly reduceOnlyWindowKst: string;
}

export interface MarketSpec {
  readonly ticker: Ticker;
  readonly name: string;
  readonly volNormal: number;
  readonly volHigh: number;
  readonly proxyInputNoteEn?: string;
  readonly proxyInputNoteKo?: string;
  readonly proxyNoteEn?: string;
  readonly proxyNoteKo?: string;
  readonly corporateAction: CorporateActionSnapshot;
  readonly venues: Partial<Record<VenueId, VenueMarketSpec>>;
  readonly unavailableNoteEn?: Partial<Record<VenueId, string>>;
  readonly unavailableNoteKo?: Partial<Record<VenueId, string>>;
}

export interface CalculatorInput {
  readonly ticker: Ticker;
  readonly venue: VenueId;
  readonly direction: Direction;
  readonly capital: number;
  readonly leverage: number;
  readonly window: WeekendWindow;
  readonly vol: VolRegime;
}

export interface CalculatorOutput {
  readonly input: CalculatorInput;
  readonly market: MarketSpec;
  readonly venueSpec: VenueMarketSpec;
  readonly notional: number;
  readonly dLiq: number;
  readonly signedApr: number;
  readonly fundingCostUsd: number;
  readonly carryPctOfMargin: number;
  readonly fundingD: number;
  readonly dLiqEff: number;
  readonly sigmaAnn: number;
  readonly kEvent: number;
  readonly sigmaGap: number;
  readonly scale: number;
  readonly tStat: number;
  readonly pGapLiq: number;
  readonly pGapLiqFormatted: string;
  readonly riskTier: RiskTier;
  readonly exceedsOvernightCap: boolean;
  readonly dTarget: number;
  readonly safeLeverage: number;
  readonly isAlreadySafe: boolean;
  readonly deltaReduceUsd: number;
  readonly deltaReducePct: number;
  readonly deltaAddUsd: number;
  readonly proofPayload: string;
  readonly proofHash: string;
  readonly proofHashShort: string;
}
