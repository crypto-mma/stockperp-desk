import { SNAPSHOT_DATE } from '../domain/markets';
import { getTierLabel, getUnifiedTierTheme } from '../domain/tierTheme';
import type { CalculatorOutput, Locale } from '../domain/types';
import {
  formatLeverage,
  formatUsdCents,
  getCopy,
} from '../i18n/copy';
import { AlertTriangleIcon, CheckCircleIcon } from './Icons';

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

  const exampleApr = `${Number((result.venueSpec.fundingApr * 100).toFixed(2))}%`;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-5">
      {/* Unified Verdict Headline */}
      <div className="space-y-3">
        <div className="flex items-start gap-2.5">
          {result.riskTier === 'low' ? (
            <CheckCircleIcon className={`w-5 h-5 shrink-0 mt-0.5 ${theme.inkClass}`} />
          ) : (
            <AlertTriangleIcon className={`w-5 h-5 shrink-0 mt-0.5 ${theme.inkClass}`} />
          )}
          <p
            id="verdict-line"
            className="text-[17px] sm:text-[18px] leading-[25px] sm:leading-[26px] font-semibold text-on-surface"
          >
            {locale === 'ko' ? (
              <>
                일반 주말(65.5h) {result.input.ticker} {dirStr} {levStr}: 월요일 개장 갭 청산 확률{' '}
                <span className="text-[#191F28] font-bold tabular-nums">
                  {result.pGapLiqFormatted}
                </span>{' '}
                <span className={theme.inkClass}>({tierLabel})</span>
              </>
            ) : (
              <>
                {levStr} {result.input.ticker} {dirStr} over a normal 65.5h weekend:{' '}
                <span className="text-[#191F28] font-bold tabular-nums">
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

      {/* Signature Horizontal Weekend Timeline Bar (boundary-aligned labels) */}
      <div className="space-y-1.5">
        <div className="flex items-end justify-between gap-2">
          {/* Left boundary: Fri 15:45 Last call + Fri 16:00 Close stacked over white/hatched boundary */}
          <div className="pl-[20px] sm:pl-[56px] min-w-0">
            <div className="pl-2 border-l border-outline-variant space-y-0.5">
              <div className="font-mono text-[10px] sm:text-[11px] leading-[14px] text-on-surface-variant whitespace-nowrap">
                {locale === 'ko' ? (
                  <>
                    Fri 15:45 마감 <span className="font-sans text-outline">· 토 05:45 KST</span>
                  </>
                ) : (
                  <>
                    Fri 15:45 <span className="font-sans text-outline">Last call</span>
                  </>
                )}
              </div>
              <div className="font-mono text-[10px] sm:text-[11px] leading-[14px] text-on-surface-variant whitespace-nowrap">
                {locale === 'ko' ? (
                  <>
                    Fri 16:00 종가 <span className="font-sans text-outline">· 토 06:00 KST</span>
                  </>
                ) : (
                  <>
                    Fri 16:00 <span className="font-sans text-outline">Close</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right boundary: Mon 09:30 Open aligned to the start boundary of the right gap segment */}
          <div className="w-[110px] sm:w-[132px] shrink-0">
            <div className="pl-2 border-l border-outline-variant space-y-0.5">
              <div className="font-mono text-[10px] sm:text-[11px] leading-[14px] text-on-surface-variant whitespace-nowrap">
                {locale === 'ko' ? 'Mon 09:30 개장' : 'Mon 09:30 Open'}
              </div>
              {locale === 'ko' && (
                <div className="font-sans text-[10px] leading-[14px] text-outline whitespace-nowrap">
                  월 23:30 KST
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="relative flex items-center h-11 rounded-xl border border-outline-variant overflow-hidden bg-surface-container-low">
          <div className="w-[20px] sm:w-[56px] shrink-0 h-full bg-surface-container-lowest border-r border-outline-variant flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-primary-container" />
          </div>
          <div className="flex-1 min-w-0 h-full hatched-span flex items-center justify-center px-2 text-center">
            <span className="text-[11px] sm:text-[12px] leading-4 font-medium text-on-surface-variant whitespace-nowrap">
              {copy.timelineSpanLabel}
            </span>
          </div>
          <div
            className={`w-[110px] sm:w-[132px] shrink-0 h-full ${theme.notchBgClass} border-l border-outline-variant flex items-center justify-center gap-1.5 px-2`}
          >
            <span className={`w-2 h-2 rounded-full shrink-0 ${theme.dotBgClass}`} />
            <span
              id="timeline-risk"
              className={`font-mono text-[11px] leading-4 font-semibold tabular-nums whitespace-nowrap ${theme.badgeTextClass}`}
            >
              {result.pGapLiqFormatted} {copy.timelineGapSuffix}
            </span>
          </div>
        </div>

        <p
          data-testid="holiday-note"
          className="pt-1 text-[13px] leading-[18px] text-on-surface-variant"
        >
          {copy.timelineHolidayNote}
        </p>
      </div>

      {/* Large Tabular Percentage & Left-Aligned Venue Cap / Funding Summary Below */}
      <div className="flex flex-col gap-3 pt-3 border-t border-outline-variant">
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

        <div className="space-y-1 text-left">
          {/* Exchange Limit Line */}
          <p id="max-lev-line" className="text-[14px] leading-5 text-on-surface">
            {result.venueSpec.fixedMode ? (
              locale === 'ko' ? (
                <>
                  Variational 한도:{' '}
                  <span className="font-semibold tabular-nums">
                    {formatLeverage(result.venueSpec.maxLevRegular)} Fixed Mode
                  </span>{' '}
                  (야간 축소 없음)
                </>
              ) : (
                <>
                  Variational limit:{' '}
                  <span className="font-semibold tabular-nums">
                    {formatLeverage(result.venueSpec.maxLevRegular)} Fixed Mode
                  </span>{' '}
                  (no overnight reduction)
                </>
              )
            ) : locale === 'ko' ? (
              <>
                Arcus 야간 한도:{' '}
                <span className="font-semibold tabular-nums">
                  {formatLeverage(result.venueSpec.maxLevRegular)} →{' '}
                  {formatLeverage(result.venueSpec.maxLevNight)}
                </span>
                .{' '}
                {result.exceedsOvernightCap ? (
                  <span className="text-high-ink font-semibold">
                    현재 {levStr}가 야간 한도를 초과합니다.
                  </span>
                ) : (
                  <>현재 {levStr}는 한도 이내입니다.</>
                )}
              </>
            ) : (
              <>
                Arcus overnight limit:{' '}
                <span className="font-semibold tabular-nums">
                  {formatLeverage(result.venueSpec.maxLevRegular)} to{' '}
                  {formatLeverage(result.venueSpec.maxLevNight)}
                </span>
                .{' '}
                {result.exceedsOvernightCap ? (
                  <span className="text-high-ink font-semibold">
                    Your {levStr} exceeds the overnight limit.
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
                  펀딩 비용 예시 (64h):{' '}
                  <span className="text-on-surface font-semibold tabular-nums">$0.00</span>
                </>
              ) : (
                <>
                  Example funding cost (64h):{' '}
                  <span className="text-on-surface font-semibold tabular-nums">$0.00</span>
                </>
              )
            ) : result.fundingCostUsd < 0 ? (
              locale === 'ko' ? (
                <>
                  펀딩 수취 예시 (64h): 약{' '}
                  <span className="text-on-surface font-semibold tabular-nums">+{fundingAbs}</span>{' '}
                  (증거금 대비 <span className="tabular-nums">{carryPctAbs}</span>)
                </>
              ) : (
                <>
                  Example funding credit (64h): about{' '}
                  <span className="text-on-surface font-semibold tabular-nums">+{fundingAbs}</span>{' '}
                  (<span className="tabular-nums">{carryPctAbs}</span> of margin)
                </>
              )
            ) : locale === 'ko' ? (
              <>
                펀딩 비용 예시 (64h): 약{' '}
                <span className="text-on-surface font-semibold tabular-nums">{fundingAbs}</span>{' '}
                (증거금 대비 <span className="tabular-nums">{carryPctAbs}</span>)
              </>
            ) : (
              <>
                Example funding cost (64h): about{' '}
                <span className="text-on-surface font-semibold tabular-nums">{fundingAbs}</span> (
                <span className="tabular-nums">{carryPctAbs}</span> of margin)
              </>
            )}
          </p>
          <p
            data-testid="funding-example-note"
            className="text-[13px] leading-[18px] text-on-surface-variant"
          >
            {locale === 'ko'
              ? `${SNAPSHOT_DATE}에 저장한 고정 예시 금리 연 ${exampleApr}로 계산하며, 위 위험 결과에도 같은 금리를 씁니다. 실시간 금리는 크게 다를 수 있으니 ${result.input.venue}에서 확인하세요.`
              : `Uses a fixed example rate of ${exampleApr} a year, saved on ${SNAPSHOT_DATE}. The risk result above uses it too. The live rate can be very different, so check it on ${result.input.venue}.`}
          </p>
        </div>
      </div>
    </div>
  );
}
