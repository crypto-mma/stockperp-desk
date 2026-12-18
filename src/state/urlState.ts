import {
  DEFAULT_INPUT,
  TICKERS,
  normalizeInput,
} from '../domain/markets';
import type {
  CalculatorInput,
  CardRatio,
  Direction,
  Locale,
  Ticker,
  VenueId,
  VolRegime,
  WeekendWindow,
} from '../domain/types';

export interface AppUrlState {
  readonly input: CalculatorInput;
  readonly locale: Locale;
  readonly ratio: CardRatio;
}

export function parseUrlState(search: string): AppUrlState {
  const params = new URLSearchParams(search);

  const rawTicker = (params.get('asset') || DEFAULT_INPUT.ticker).toUpperCase() as Ticker;
  const ticker: Ticker = TICKERS.includes(rawTicker) ? rawTicker : DEFAULT_INPUT.ticker;

  const rawVenue = params.get('venue');
  const venue: VenueId =
    rawVenue === 'Variational' || rawVenue === 'Arcus' ? rawVenue : DEFAULT_INPUT.venue;

  const rawDir = (params.get('dir') || DEFAULT_INPUT.direction).toUpperCase();
  const direction: Direction = rawDir === 'SHORT' ? 'SHORT' : 'LONG';

  const rawCap = Number(params.get('cap'));
  const capital =
    Number.isFinite(rawCap) && rawCap >= 100
      ? Math.min(10_000_000, Math.round(rawCap))
      : DEFAULT_INPUT.capital;

  const rawLev = Number(params.get('lev'));
  const leverage = Number.isFinite(rawLev) && rawLev >= 1 ? rawLev : DEFAULT_INPUT.leverage;

  const rawWin = params.get('win');
  const window: WeekendWindow =
    rawWin === 'fomc' || rawWin === 'earnings' || rawWin === 'regular'
      ? rawWin
      : DEFAULT_INPUT.window;

  const rawVol = params.get('vol');
  const vol: VolRegime = rawVol === 'high' ? 'high' : 'normal';

  const rawLang = params.get('lang');
  const locale: Locale = rawLang === 'ko' ? 'ko' : 'en';

  const rawRatio = params.get('ratio');
  const ratio: CardRatio = rawRatio === '4:5' ? '4:5' : '16:9';

  return {
    input: normalizeInput({ ticker, venue, direction, capital, leverage, window, vol }),
    locale,
    ratio,
  };
}

export function serializeUrlState(state: AppUrlState): string {
  const params = new URLSearchParams();
  params.set('asset', state.input.ticker);
  params.set('venue', state.input.venue);
  params.set('dir', state.input.direction);
  params.set('cap', String(Math.round(state.input.capital)));
  params.set('lev', String(state.input.leverage));
  params.set('win', state.input.window);
  params.set('vol', state.input.vol);
  if (state.locale === 'ko') {
    params.set('lang', 'ko');
  }
  if (state.ratio === '4:5') {
    params.set('ratio', '4:5');
  }
  return `?${params.toString()}`;
}
