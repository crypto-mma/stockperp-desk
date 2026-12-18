import { useState } from 'react';
import { T4_QUANTILE_99, WEEKEND_FUNDING_HOURS } from '../domain/markets';
import type { CalculatorOutput, Locale } from '../domain/types';
import {
  formatLeverage,
  formatUsdWhole,
  getCopy,
} from '../i18n/copy';
import { ChevronDownIcon, ShieldOutlineIcon } from './Icons';

interface DeriskCardProps {
  readonly result: CalculatorOutput;
  readonly locale: Locale;
}

export function DeriskCard({ result, locale }: DeriskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const copy = getCopy(locale);

  const levStr = formatLeverage(result.input.leverage);
  const safeLevStr = formatLeverage(result.safeLeverage);
  const reduceStr = formatUsdWhole(result.deltaReduceUsd);
  const addStr = formatUsdWhole(result.deltaAddUsd);
  const reducePctStr = `${Math.round(result.deltaReducePct)}%`;
  const notionalStr = formatUsdWhole(result.notional);

  const maxBar = Math.max(result.deltaReduceUsd, result.deltaAddUsd, 1);
  const barAPct = Math.max(8, Math.round((result.deltaReduceUsd / maxBar) * 100));
  const barBPct = Math.max(8, Math.round((result.deltaAddUsd / maxBar) * 100));

  const imRegularPct = `${(result.venueSpec.imRegular * 100).toFixed(1)}%`;
  const imNightPct = `${(result.venueSpec.imNight * 100).toFixed(1)}%`;
  const mmPct = `${(result.venueSpec.mm * 100).toFixed(2)}%`;
  const sigmaAnnPct = `${(result.sigmaAnn * 100).toFixed(0)}%`;
  const sigmaGapPct = `${(result.sigmaGap * 100).toFixed(2)}%`;
  const dLiqPct = `${(result.dLiq * 100).toFixed(2)}%`;
  const dLiqEffPct = `${(result.dLiqEff * 100).toFixed(2)}%`;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-5">
      {result.isAlreadySafe ? (
        <div
          data-testid="already-safe-banner"
          className="flex items-center gap-2.5 rounded-xl bg-low-bg px-4 py-3 text-low-badge-ink"
        >
          <ShieldOutlineIcon className="w-5 h-5 shrink-0 text-low-ink" />
          <p className="text-[14px] sm:text-[15px] leading-5 font-semibold">
            {locale === 'ko'
              ? `현재 ${levStr} 포지션은 이미 안전 주말 레버리지 상한(${safeLevStr}) 이하입니다.`
              : `Your ${levStr} position is already at or below the ${safeLevStr} weekend cap.`}
          </p>
        </div>
      ) : (
        <>
          <h2 className="text-[17px] sm:text-[18px] leading-[25px] sm:leading-[26px] font-semibold text-on-surface">
            {locale === 'ko'
              ? `금요일 15:45 ET (토 05:45 KST) 전 ${safeLevStr} 이하로 낮추는 두 가지 방법`
              : `Two ways to reach ${safeLevStr} or lower before Friday 15:45 ET`}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Option A */}
            <div className="border border-outline-variant rounded-xl p-4 bg-surface-container-lowest space-y-2">
              <div className="text-[14px] leading-5 font-semibold text-primary-container">
                {copy.optionALabel}
              </div>
              <div
                id="option-a-val"
                className="text-[28px] leading-9 font-bold tracking-[-0.015em] text-on-surface tabular-nums"
              >
                {reduceStr}
              </div>
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[12px] leading-4 font-medium tabular-nums">
                  {locale === 'ko'
                    ? `명목 규모 ${reducePctStr} 축소`
                    : `Trim notional by ${reducePctStr}`}
                </span>
              </div>
            </div>

            {/* Option B */}
            <div className="border border-outline-variant rounded-xl p-4 bg-surface-container-lowest space-y-2">
              <div className="text-[14px] leading-5 font-semibold text-on-surface-variant">
                {copy.optionBLabel}
              </div>
              <div
                id="option-b-val"
                className="text-[28px] leading-9 font-bold tracking-[-0.015em] text-on-surface tabular-nums"
              >
                {addStr}
              </div>
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[12px] leading-4 font-medium tabular-nums">
                  {locale === 'ko'
                    ? `명목 ${notionalStr} 유지`
                    : `Keep full ${notionalStr} size`}
                </span>
              </div>
            </div>
          </div>

          {/* Two-bar horizontal length comparison chart */}
          <div className="space-y-2.5 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[12px] leading-4 font-medium text-on-surface-variant">
                <span>{copy.optionABarLabel}</span>
                <span id="bar-a-label" className="tabular-nums text-on-surface font-semibold">
                  {reduceStr}
                </span>
              </div>
              <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full transition-all duration-200"
                  style={{ width: `${barAPct}%` }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[12px] leading-4 font-medium text-on-surface-variant">
                <span>{copy.optionBBarLabel}</span>
                <span id="bar-b-label" className="tabular-nums text-on-surface font-semibold">
                  {addStr}
                </span>
              </div>
              <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                <div
                  className="h-full bg-outline rounded-full transition-all duration-200"
                  style={{ width: `${barBPct}%` }}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Collapsed Disclosure Row */}
      <div className="pt-2 border-t border-outline-variant">
        <button
          id="calc-toggle"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full flex items-center justify-between py-1 text-left text-[14px] leading-5 font-semibold text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
        >
          <span>{copy.howCalculated}</span>
          <ChevronDownIcon
            className={`w-5 h-5 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        {expanded && (
          <div
            id="calc-details"
            className="pt-3 text-[13px] leading-5 text-on-surface-variant space-y-2"
          >
            {locale === 'ko' ? (
              <>
                <p>
                  주말 갭 분포는 꼬리가 두꺼운 Student-t(자유도 4, 99% 분위수 {T4_QUANTILE_99})를
                  사용합니다. 연환산 변동성 {sigmaAnnPct}에 이벤트 승수(일반 1.0x, FOMC/CPI 1.45x,
                  실적·배당락 1.85x 중 현재 {result.kEvent}x)를 곱해 유효 갭 표준편차 {sigmaGapPct}
                  를 산출합니다.
                </p>
                <p>
                  {result.venueSpec.fixedMode
                    ? `Variational Fixed Mode 기준 IM ${imRegularPct}, MM ${mmPct} 및 ${WEEKEND_FUNDING_HOURS}h 펀딩(${result.venueSpec.fundingAprDisplay})을 반영해 청산 거리 ${dLiqPct}에서 유효 거리 ${dLiqEffPct}를 계산합니다.`
                    : `Arcus 야간 증거금 점프(IM ${imRegularPct} → ${imNightPct}, MM ${mmPct})와 ${WEEKEND_FUNDING_HOURS}h 펀딩(${result.venueSpec.fundingAprDisplay})을 반영해 청산 거리 ${dLiqPct}에서 유효 거리 ${dLiqEffPct}를 계산합니다.`}
                </p>
                <p>
                  안전 주말 레버리지 상한({safeLevStr})은 갭 청산확률 1.0% 미만과 야간 최대
                  레버리지 상한을 동시에 충족하는 최대 배수입니다.
                </p>
              </>
            ) : (
              <>
                <p>
                  Weekend gaps are modeled with a fat-tailed Student-t distribution (df 4, 99th
                  quantile {T4_QUANTILE_99}). Annualized volatility ({sigmaAnnPct}) scales by event
                  multipliers (Regular 1.0x, FOMC/CPI 1.45x, Earnings or ex-dividend 1.85x; active{' '}
                  {result.kEvent}x) to yield a weekend gap sigma of {sigmaGapPct}.
                </p>
                <p>
                  {result.venueSpec.fixedMode
                    ? `Variational Fixed Mode applies IM ${imRegularPct} and MM ${mmPct} with ${WEEKEND_FUNDING_HOURS}h funding (${result.venueSpec.fundingAprDisplay}), adjusting liquidation distance from ${dLiqPct} to ${dLiqEffPct}.`
                    : `Arcus overnight margin shifts IM ${imRegularPct} to ${imNightPct} (MM ${mmPct}) with ${WEEKEND_FUNDING_HOURS}h funding (${result.venueSpec.fundingAprDisplay}), adjusting liquidation distance from ${dLiqPct} to ${dLiqEffPct}.`}
                </p>
                <p>
                  The safe weekend cap ({safeLevStr}) is the highest leverage that keeps gap
                  liquidation probability under 1.0% while staying within the overnight margin cap.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
