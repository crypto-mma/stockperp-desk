import type {
  CalculatorInput,
  MarketSpec,
  Ticker,
  VenueId,
  VenueMarketSpec,
  WeekendWindow,
} from './types';

export const SNAPSHOT_DATE = '2026-12-18';
export const SNAPSHOT_LABEL_EN = 'Snapshot 2026-12-18 KST';
export const SNAPSHOT_LABEL_KO = '2026-12-18 KST 스냅샷';
export const CHAIN_ID = 4663;
export const WEEKEND_SPAN_HOURS = 65.5;
export const WEEKEND_FUNDING_HOURS = 64;
export const HOURS_PER_YEAR = 8760;
export const T4_QUANTILE_99 = 3.747;

export const TICKERS: readonly Ticker[] = ['NVDA', 'MU', 'AVGO', 'QQQ', 'SOXL'];
export const VENUES: readonly VenueId[] = ['Arcus', 'Variational'];

export const EVENT_MULTIPLIERS: Record<WeekendWindow, number> = {
  regular: 1.0,
  fomc: 1.45,
  earnings: 1.85,
};

const DEFAULT_CORPORATE_ACTION = {
  dividendExDateClear: true,
  stockSplitClear: true,
  reduceOnlyWindowEt: '15:30 to 20:05 ET',
  reduceOnlyWindowKst: '익일 05:30~10:05 KST',
} as const;

export const MARKETS: Record<Ticker, MarketSpec> = {
  NVDA: {
    ticker: 'NVDA',
    name: 'NVIDIA',
    volNormal: 0.48,
    volHigh: 1.15,
    corporateAction: DEFAULT_CORPORATE_ACTION,
    venues: {
      Arcus: {
        imRegular: 0.05,
        imNight: 0.075,
        mm: 0.0333,
        maxLevRegular: 20,
        maxLevNight: 13.3,
        fundingApr: 0.42,
        fundingAprDisplay: '35% to 49% (mid 42%)',
        fixedMode: false,
      },
      Variational: {
        imRegular: 0.05,
        imNight: 0.05,
        mm: 0.025,
        maxLevRegular: 20,
        maxLevNight: 20,
        fundingApr: 0.202,
        fundingAprDisplay: '20.2%',
        fixedMode: true,
      },
    },
  },
  MU: {
    ticker: 'MU',
    name: 'Micron',
    volNormal: 0.83,
    volHigh: 1.21,
    corporateAction: DEFAULT_CORPORATE_ACTION,
    venues: {
      Arcus: {
        imRegular: 0.1,
        imNight: 0.15,
        mm: 0.0667,
        maxLevRegular: 10,
        maxLevNight: 6.67,
        fundingApr: 0.3,
        fundingAprDisplay: '~30%',
        fixedMode: false,
      },
      Variational: {
        imRegular: 0.05,
        imNight: 0.05,
        mm: 0.025,
        maxLevRegular: 20,
        maxLevNight: 20,
        fundingApr: 0.0,
        fundingAprDisplay: '0%',
        fixedMode: true,
      },
    },
  },
  AVGO: {
    ticker: 'AVGO',
    name: 'Broadcom',
    volNormal: 0.55,
    volHigh: 0.95,
    corporateAction: DEFAULT_CORPORATE_ACTION,
    venues: {
      Arcus: {
        imRegular: 0.1,
        imNight: 0.15,
        mm: 0.0667,
        maxLevRegular: 10,
        maxLevNight: 6.67,
        fundingApr: 0.716,
        fundingAprDisplay: '71.6%',
        fixedMode: false,
      },
      Variational: {
        imRegular: 0.05,
        imNight: 0.05,
        mm: 0.025,
        maxLevRegular: 20,
        maxLevNight: 20,
        fundingApr: 0.0,
        fundingAprDisplay: '0%',
        fixedMode: true,
      },
    },
  },
  QQQ: {
    ticker: 'QQQ',
    name: 'Invesco QQQ',
    volNormal: 0.22,
    volHigh: 0.4,
    corporateAction: DEFAULT_CORPORATE_ACTION,
    venues: {
      Arcus: {
        imRegular: 0.04,
        imNight: 0.06,
        mm: 0.0267,
        maxLevRegular: 25,
        maxLevNight: 16.7,
        fundingApr: 0.336,
        fundingAprDisplay: '33.6%',
        fixedMode: false,
      },
    },
    unavailableNoteEn: {
      Variational: 'QQQ is available on Arcus only',
    },
    unavailableNoteKo: {
      Variational: 'QQQ는 Arcus에서만 지원됩니다',
    },
  },
  SOXL: {
    ticker: 'SOXL',
    name: 'Direxion Semi 3x',
    volNormal: 1.74,
    volHigh: 3.17,
    proxyInputNoteEn: 'SOXL risk uses an estimate',
    proxyInputNoteKo: 'SOXL 위험도는 추정 변동성을 사용합니다',
    proxyNoteEn: '3-stock 3x upper-bound vol proxy (174% / 317%)',
    proxyNoteKo: '3종목 3배 상한 변동성 프록시 (174% / 317%)',
    corporateAction: DEFAULT_CORPORATE_ACTION,
    venues: {
      Variational: {
        imRegular: 0.05,
        imNight: 0.05,
        mm: 0.025,
        maxLevRegular: 20,
        maxLevNight: 20,
        fundingApr: 0.1029,
        fundingAprDisplay: '10.29%',
        fixedMode: true,
      },
    },
    unavailableNoteEn: {
      Arcus: 'SOXL is available on Variational only',
    },
    unavailableNoteKo: {
      Arcus: 'SOXL은 Variational에서만 지원됩니다',
    },
  },
};

export const DEFAULT_INPUT: CalculatorInput = {
  ticker: 'NVDA',
  venue: 'Arcus',
  direction: 'LONG',
  capital: 1000,
  leverage: 10,
  window: 'regular',
  vol: 'normal',
};

export function isVenueSupported(ticker: Ticker, venue: VenueId): boolean {
  return MARKETS[ticker].venues[venue] !== undefined;
}

export function getVenueSpec(ticker: Ticker, venue: VenueId): VenueMarketSpec {
  const spec = MARKETS[ticker].venues[venue];
  if (!spec) {
    throw new Error(`Market ${ticker} is not available on ${venue}`);
  }
  return spec;
}

export function getFallbackVenueForTicker(ticker: Ticker): VenueId {
  return MARKETS[ticker].venues.Arcus ? 'Arcus' : 'Variational';
}

export function normalizeInput(raw: CalculatorInput): CalculatorInput {
  const ticker: Ticker = TICKERS.includes(raw.ticker) ? raw.ticker : DEFAULT_INPUT.ticker;
  const venue: VenueId = isVenueSupported(ticker, raw.venue)
    ? raw.venue
    : getFallbackVenueForTicker(ticker);
  const spec = getVenueSpec(ticker, venue);
  const capital = Number.isFinite(raw.capital) && raw.capital >= 1 ? raw.capital : DEFAULT_INPUT.capital;
  const leverage = Number.isFinite(raw.leverage)
    ? Math.min(spec.maxLevRegular, Math.max(1, raw.leverage))
    : Math.min(spec.maxLevRegular, DEFAULT_INPUT.leverage);
  const direction = raw.direction === 'SHORT' ? 'SHORT' : 'LONG';
  const window: WeekendWindow =
    raw.window === 'fomc' || raw.window === 'earnings' ? raw.window : 'regular';
  const vol = raw.vol === 'high' ? 'high' : 'normal';

  return { ticker, venue, direction, capital, leverage, window, vol };
}
