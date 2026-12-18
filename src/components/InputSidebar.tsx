import { useEffect, useState } from 'react';
import { MARKETS, TICKERS, VENUES, isVenueSupported } from '../domain/markets';
import type {
  CalculatorInput,
  Direction,
  Locale,
  Ticker,
  VenueId,
  VolRegime,
  WeekendWindow,
} from '../domain/types';
import { formatLeverage, getCopy } from '../i18n/copy';

interface InputSidebarProps {
  readonly input: CalculatorInput;
  readonly locale: Locale;
  readonly onChange: (next: CalculatorInput) => void;
}

const WINDOWS: readonly WeekendWindow[] = ['regular', 'fomc', 'earnings'];
const VOLS: readonly VolRegime[] = ['normal', 'high'];
const DIRECTIONS: readonly Direction[] = ['LONG', 'SHORT'];
const MIN_CAPITAL = 100;
const MAX_CAPITAL = 10_000_000;

function formatCapitalValue(val: number): string {
  return Math.round(val).toLocaleString('en-US');
}

export function InputSidebar({ input, locale, onChange }: InputSidebarProps) {
  const copy = getCopy(locale);
  const [capitalText, setCapitalText] = useState(() => formatCapitalValue(input.capital));
  const [isEditingCapital, setIsEditingCapital] = useState(false);

  useEffect(() => {
    if (!isEditingCapital) {
      setCapitalText(formatCapitalValue(input.capital));
    }
  }, [input.capital, isEditingCapital]);

  const activeMarket = MARKETS[input.ticker];
  const activeVenueSpec = activeMarket.venues[input.venue]!;
  const maxLev = activeVenueSpec.maxLevRegular;
  const midLev = Math.round(maxLev / 2);

  const venueRestrictionNote =
    input.venue === 'Arcus'
      ? locale === 'ko'
        ? MARKETS.SOXL.unavailableNoteKo?.Arcus
        : MARKETS.SOXL.unavailableNoteEn?.Arcus
      : locale === 'ko'
        ? MARKETS.QQQ.unavailableNoteKo?.Variational
        : MARKETS.QQQ.unavailableNoteEn?.Variational;

  const proxyInputNote =
    locale === 'ko' ? activeMarket.proxyInputNoteKo : activeMarket.proxyInputNoteEn;

  function handleTickerSelect(ticker: Ticker) {
    if (!isVenueSupported(ticker, input.venue)) return;
    const spec = MARKETS[ticker].venues[input.venue]!;
    onChange({
      ...input,
      ticker,
      leverage: Math.min(input.leverage, spec.maxLevRegular),
    });
  }

  function handleVenueSelect(venue: VenueId) {
    const nextTicker: Ticker = isVenueSupported(input.ticker, venue) ? input.ticker : 'NVDA';
    const spec = MARKETS[nextTicker].venues[venue]!;
    onChange({
      ...input,
      venue,
      ticker: nextTicker,
      leverage: Math.min(input.leverage, spec.maxLevRegular),
    });
  }

  return (
    <aside className="w-full lg:w-[380px] lg:sticky lg:top-6 bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-5 shrink-0">
      {/* Asset Selector */}
      <div>
        <label className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2">
          {copy.assetLabel}
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label={copy.assetLabel}>
          {TICKERS.map((ticker) => {
            const supported = isVenueSupported(ticker, input.venue);
            const active = input.ticker === ticker;
            return (
              <button
                key={ticker}
                type="button"
                disabled={!supported}
                aria-pressed={active}
                data-asset={ticker}
                onClick={() => handleTickerSelect(ticker)}
                className={
                  active
                    ? 'px-3.5 py-1.5 rounded-full text-[14px] leading-5 font-semibold bg-primary-container text-on-primary transition-colors cursor-pointer'
                    : supported
                      ? 'px-3.5 py-1.5 rounded-full text-[14px] leading-5 font-semibold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer'
                      : 'px-3.5 py-1.5 rounded-full text-[14px] leading-5 font-semibold bg-surface-container/60 text-outline opacity-60 cursor-not-allowed'
                }
              >
                {ticker}
              </button>
            );
          })}
        </div>
        {venueRestrictionNote && (
          <p className="mt-2 text-[12px] leading-4 text-on-surface-variant">
            {venueRestrictionNote}
          </p>
        )}
        {proxyInputNote && (
          <p className="mt-1.5 text-[12px] leading-4 text-outline">
            {proxyInputNote}
          </p>
        )}
      </div>

      {/* Venue & Direction Row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2">
            {copy.venueLabel}
          </label>
          <div
            className="grid grid-cols-2 bg-surface-container p-1 rounded-xl"
            role="group"
            aria-label={copy.venueLabel}
          >
            {VENUES.map((venue) => {
              const active = input.venue === venue;
              return (
                <button
                  key={venue}
                  type="button"
                  aria-pressed={active}
                  data-venue={venue}
                  onClick={() => handleVenueSelect(venue)}
                  className={
                    active
                      ? 'py-1.5 px-1 rounded-lg text-[12px] leading-4 bg-surface-container-lowest text-on-surface font-semibold transition-colors cursor-pointer truncate'
                      : 'py-1.5 px-1 rounded-lg text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer truncate'
                  }
                >
                  {venue}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2">
            {copy.directionLabel}
          </label>
          <div
            className="grid grid-cols-2 bg-surface-container p-1 rounded-xl"
            role="group"
            aria-label={copy.directionLabel}
          >
            {DIRECTIONS.map((dir) => {
              const active = input.direction === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  aria-pressed={active}
                  data-direction={dir}
                  onClick={() => onChange({ ...input, direction: dir })}
                  className={
                    active
                      ? 'py-1.5 px-1 rounded-lg text-[12px] leading-4 bg-surface-container-lowest text-primary font-semibold transition-colors cursor-pointer'
                      : 'py-1.5 px-1 rounded-lg text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer'
                  }
                >
                  {copy.dirLabels[dir]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Position Capital USD */}
      <div>
        <label
          htmlFor="capital-input"
          className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2"
        >
          {copy.capitalLabel}
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-4 text-[18px] leading-6 font-semibold text-on-surface-variant select-none">
            $
          </span>
          <input
            id="capital-input"
            type="text"
            inputMode="numeric"
            value={capitalText}
            onFocus={() => setIsEditingCapital(true)}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^0-9,]/g, '');
              setCapitalText(cleaned);
              const digits = cleaned.replace(/,/g, '');
              if (digits.length === 0) return;
              const parsed = Number(digits);
              if (Number.isFinite(parsed) && parsed >= MIN_CAPITAL && parsed <= MAX_CAPITAL) {
                onChange({ ...input, capital: Math.round(parsed) });
              }
            }}
            onBlur={() => {
              setIsEditingCapital(false);
              const digits = capitalText.replace(/,/g, '');
              const parsed = digits.length > 0 ? Number(digits) : MIN_CAPITAL;
              const clamped = Number.isFinite(parsed)
                ? Math.min(MAX_CAPITAL, Math.max(MIN_CAPITAL, Math.round(parsed)))
                : MIN_CAPITAL;
              setCapitalText(formatCapitalValue(clamped));
              if (clamped !== input.capital) {
                onChange({ ...input, capital: clamped });
              }
            }}
            className="w-full pl-8 pr-4 py-3 bg-surface-container-lowest border border-outline-variant rounded-xl text-[22px] leading-[30px] font-semibold tracking-[-0.01em] text-on-surface tabular-nums focus:outline-none focus:border-primary-container focus:ring-1 focus:ring-primary-container transition-colors"
          />
        </div>
      </div>

      {/* Leverage Slider */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label
            htmlFor="leverage-slider"
            className="text-[12px] leading-4 font-medium text-on-surface-variant"
          >
            {copy.leverageLabel}
          </label>
          <span
            id="leverage-display"
            className="text-[18px] leading-[26px] font-semibold text-primary-container tabular-nums"
          >
            {formatLeverage(input.leverage)}
          </span>
        </div>
        <input
          id="leverage-slider"
          type="range"
          min={1}
          max={maxLev}
          step={0.5}
          value={input.leverage}
          onChange={(e) => onChange({ ...input, leverage: Number(e.target.value) })}
          className="w-full h-2 bg-surface-container rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between mt-1 text-[12px] leading-4 font-medium text-on-surface-variant tabular-nums">
          <span>1x</span>
          <span>{midLev}x</span>
          <span>{maxLev}x</span>
        </div>
      </div>

      {/* Weekend Window Pills */}
      <div>
        <label className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2">
          {copy.windowLabel}
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label={copy.windowLabel}>
          {WINDOWS.map((win) => {
            const active = input.window === win;
            return (
              <button
                key={win}
                type="button"
                aria-pressed={active}
                data-window={win}
                onClick={() => onChange({ ...input, window: win })}
                className={
                  active
                    ? 'px-3 py-1.5 rounded-full text-[12px] leading-4 font-medium bg-primary-container text-on-primary transition-colors cursor-pointer'
                    : 'px-3 py-1.5 rounded-full text-[12px] leading-4 font-medium bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer'
                }
              >
                {copy.windows[win]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Volatility Regime Toggle */}
      <div>
        <label className="block text-[12px] leading-4 font-medium text-on-surface-variant mb-2">
          {copy.volLabel}
        </label>
        <div
          className="grid grid-cols-2 bg-surface-container p-1 rounded-xl"
          role="group"
          aria-label={copy.volLabel}
        >
          {VOLS.map((vol) => {
            const active = input.vol === vol;
            return (
              <button
                key={vol}
                type="button"
                aria-pressed={active}
                data-vol={vol}
                onClick={() => onChange({ ...input, vol })}
                className={
                  active
                    ? 'py-1.5 rounded-lg text-[12px] leading-4 bg-surface-container-lowest text-on-surface font-semibold transition-colors cursor-pointer'
                    : 'py-1.5 rounded-lg text-[12px] leading-4 text-on-surface-variant hover:text-on-surface font-medium transition-colors cursor-pointer'
                }
              >
                {copy.volLabels[vol]}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
