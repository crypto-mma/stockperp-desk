import { getTierLabel, getUnifiedTierTheme } from '../domain/tierTheme';
import type { CalculatorOutput, Locale } from '../domain/types';
import {
  formatLeverage,
  formatUsdCents,
  getCopy,
} from '../i18n/copy';
import { AlertTriangleIcon, ShieldOutlineIcon } from './Icons';

interface VerdictTimelineCardProps {
  readonly result: CalculatorOutput;
  readonly locale: Locale;
}

export function VerdictTimelineCard({ result, locale }: VerdictTimelineCardProps) {
  const copy = getCopy(locale);
  const theme = getUnifiedTierTheme(result.riskTier);
  const tierLabel = getTierLabel(result.riskTier, locale);
  const levStr = formatLeverage(result.input.leverage);
  const dirStr = copy.dirLabels[result.input.direction];

  const fundingAbs = formatUsdCents(result.fundingCostUsd);
  const carryPctAbs = `${(Math.abs(result.carryPctOfMargin) * 100).toFixed(1)}%`;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-5">
      {/* Unified Verdict Headline */}
      <div className="space-y-3">
        <div className="flex items-start gap-2.5">
          {result.riskTier === 'low' ? (
            <ShieldOutlineIcon className={`w-5 h-5 shrink-0 mt-0.5 ${theme.inkClass}`} />
          ) : (
            <AlertTriangleIcon className={`w-5 h-5 shrink-0 mt-0.5 ${theme.inkClass}`} />
          )}
          <p
            id="verdict-line"
            className="text-[17px] sm:text-[18px] leading-[25px] sm:leading-[26px] font-semibold text-on-surface"
          >
            {locale === 'ko' ? (
              <>
                주말 {result.input.ticker} {dirStr} {levStr}: 월요일 개장 갭 청산 확률{' '}
                <span className={`${theme.inkClass} font-bold tabular-nums`}>
                  {result.pGapLiqFormatted}
                </span>{' '}
                <span className={theme.inkClass}>({tierLabel})</span>
              </>
            ) : (
              <>
                {levStr} {result.input.ticker} {dirStr} over the weekend:{' '}
                <span className={`${theme.inkClass} font-bold tabular-nums`}>
                  {result.pGapLiqFormatted}
                </span>{' '}
                chance a Monday gap liquidates you{' '}
                <span className={theme.inkClass}>({tierLabel})</span>
              </>
            )}
          </p>
        </div>

        {/* Variational Fixed Mode Amber Warning Line */}
        {result.venueSpec.fixedMode && (
          <div
            data-testid="variational-fixed-warning"
            className="rounded-xl bg-caution-bg/70 border border-caution-ink/25 px-3.5 py-2.5 text-[13px] leading-[18px] font-medium text-caution-badge-ink"
          >
            {copy.variationalFixedWarning}
          </div>
        )}
      </div>

      {/* Signature Horizontal Weekend Timeline Bar */}
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-1 font-mono text-[10px] sm:text-[11px] leading-4 text-on-surface-variant">
          <div className="text-left">
            <div className="whitespace-nowrap">Fri 15:45 ET</div>
            <div className="font-sans text-[10px] text-outline">
              {locale === 'ko' ? `마감 · ${copy.timelineLastCallKst}` : 'Last call'}
            </div>
          </div>
          <div className="text-center">
            <div className="whitespace-nowrap">Fri 16:00 ET</div>
            <div className="font-sans text-[10px] text-outline">
              {locale === 'ko' ? `종가 · ${copy.timelineCloseKst}` : 'Close'}
            </div>
          </div>
          <div className="text-right">
            <div className="whitespace-nowrap">Mon 09:30 ET</div>
            <div className="font-sans text-[10px] text-outline">
              {locale === 'ko' ? `개장 · ${copy.timelineOpenKst}` : 'Open'}
            </div>
          </div>
        </div>

        <div className="relative flex items-center h-11 rounded-xl border border-outline-variant overflow-hidden bg-surface-container-low">
          <div className="w-7 sm:w-[14%] shrink-0 h-full bg-surface-container-lowest border-r border-outline-variant flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
          </div>
          <div className="flex-1 min-w-0 h-full hatched-span flex items-center justify-center px-1.5 sm:px-2 text-center">
            <span className="hidden sm:inline text-[12px] leading-4 font-medium text-on-surface-variant truncate">
              {copy.timelineSpanLabel}
            </span>
            <span className="sm:hidden text-[11px] leading-4 font-medium text-on-surface-variant whitespace-nowrap">
              {locale === 'ko' ? '65.5h 휴장 · 64h 펀딩' : '65.5h close · 64h funding'}
            </span>
          </div>
          <div
            className={`shrink-0 h-full ${theme.notchBgClass} border-l border-outline-variant flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5`}
          >
            <span className={`w-2 h-2 rounded-full ${theme.dotBgClass}`} />
            <span
              id="timeline-risk"
              className={`font-mono text-[11px] leading-4 font-semibold tabular-nums whitespace-nowrap ${theme.badgeTextClass}`}
            >
              {result.pGapLiqFormatted} {copy.timelineGapSuffix}
            </span>
          </div>
        </div>
      </div>

      {/* Large Tabular Percentage & Venue Cap / Funding Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-outline-variant">
        <div className="flex items-center gap-3">
          <span
            id="risk-pct-large"
            className={`text-[32px] sm:text-[40px] leading-[40px] sm:leading-[48px] font-bold tracking-[-0.02em] tabular-nums ${theme.inkClass}`}
          >
            {result.pGapLiqFormatted}
          </span>
          <span
            id="risk-badge"
            className={`inline-flex items-center px-3 py-1 rounded-full text-[14px] leading-5 font-semibold ${theme.badgeBgClass} ${theme.badgeTextClass}`}
          >
            {tierLabel}
          </span>
        </div>

        <div className="space-y-1 text-left sm:text-right">
          {/* Overnight Max Leverage Line */}
          <p id="max-lev-line" className="text-[14px] leading-5 text-on-surface">
            {result.venueSpec.fixedMode ? (
              locale === 'ko' ? (
                <>
                  최대 레버리지:{' '}
                  <span className="font-semibold tabular-nums">
                    {formatLeverage(result.venueSpec.maxLevRegular)} Fixed Mode
                  </span>{' '}
                  (야간 축소 없음)
                </>
              ) : (
                <>
                  Max leverage:{' '}
                  <span className="font-semibold tabular-nums">
                    {formatLeverage(result.venueSpec.maxLevRegular)} Fixed Mode
                  </span>{' '}
                  (no overnight cap change)
                </>
              )
            ) : locale === 'ko' ? (
              <>
                야간 최대 레버리지:{' '}
                <span className="font-semibold tabular-nums">
                  {formatLeverage(result.venueSpec.maxLevRegular)} →{' '}
                  {formatLeverage(result.venueSpec.maxLevNight)}
                </span>
                .{' '}
                {result.exceedsOvernightCap ? (
                  <span className="text-high-ink font-semibold">
                    현재 {levStr}가 야간 상한을 초과합니다.
                  </span>
                ) : (
                  <>현재 {levStr}는 상한 이내입니다.</>
                )}
              </>
            ) : (
              <>
                Overnight max leverage:{' '}
                <span className="font-semibold tabular-nums">
                  {formatLeverage(result.venueSpec.maxLevRegular)} to{' '}
                  {formatLeverage(result.venueSpec.maxLevNight)}
                </span>
                .{' '}
                {result.exceedsOvernightCap ? (
                  <span className="text-high-ink font-semibold">
                    Your {levStr} exceeds the overnight cap.
                  </span>
                ) : (
                  <>Your {levStr} stays within it.</>
                )}
              </>
            )}
          </p>

          {/* 64h Weekend Funding Line */}
          <p id="funding-line" className="text-[14px] leading-5 text-on-surface-variant">
            {result.fundingCostUsd === 0 ? (
              locale === 'ko' ? (
                <>
                  주말 펀딩 비용 (64h):{' '}
                  <span className="text-on-surface font-semibold tabular-nums">$0.00</span> (스냅샷
                  0% APR)
                </>
              ) : (
                <>
                  Weekend funding cost (64h):{' '}
                  <span className="text-on-surface font-semibold tabular-nums">$0.00</span> (0% APR
                  snapshot)
                </>
              )
            ) : result.fundingCostUsd < 0 ? (
              locale === 'ko' ? (
                <>
                  주말 펀딩 수취 (64h): 약{' '}
                  <span className="text-on-surface font-semibold tabular-nums">+{fundingAbs}</span>{' '}
                  (증거금 대비 <span className="tabular-nums">{carryPctAbs}</span>)
                </>
              ) : (
                <>
                  Weekend funding credit (64h): about{' '}
                  <span className="text-on-surface font-semibold tabular-nums">+{fundingAbs}</span>{' '}
                  (<span className="tabular-nums">{carryPctAbs}</span> of margin)
                </>
              )
            ) : locale === 'ko' ? (
              <>
                주말 펀딩 비용 (64h): 약{' '}
                <span className="text-on-surface font-semibold tabular-nums">{fundingAbs}</span>{' '}
                (증거금 대비 <span className="tabular-nums">{carryPctAbs}</span>)
              </>
            ) : (
              <>
                Weekend funding cost (64h): about{' '}
                <span className="text-on-surface font-semibold tabular-nums">{fundingAbs}</span> (
                <span className="tabular-nums">{carryPctAbs}</span> of margin)
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
