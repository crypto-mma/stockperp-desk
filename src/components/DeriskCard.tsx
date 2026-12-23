import { useState } from 'react';
import { T4_QUANTILE_99, WEEKEND_FUNDING_HOURS } from '../domain/markets';
import type { CalculatorOutput, Locale } from '../domain/types';
import {
  formatLeverage,
  formatUsdWhole,
  getCopy,
} from '../i18n/copy';
import { CheckCircleIcon, ChevronDownIcon } from './Icons';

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
  const notionalStr = formatUsdWhole(result.notional);
  const targetNotionalStr = formatUsdWhole(Math.max(0, result.notional - result.deltaReduceUsd));

  const imRegularPct = `${(result.venueSpec.imRegular * 100).toFixed(1)}%`;
  const imNightPct = `${(result.venueSpec.imNight * 100).toFixed(1)}%`;
  const mmPct = `${(result.venueSpec.mm * 100).toFixed(2)}%`;
  const sigmaAnnPct = `${(result.sigmaAnn * 100).toFixed(0)}%`;
  const sigmaGapPct = `${(result.sigmaGap * 100).toFixed(2)}%`;
  const dLiqPct = `${(result.dLiq * 100).toFixed(2)}%`;
  const dLiqEffPct = `${(result.dLiqEff * 100).toFixed(2)}%`;
  const proxyDetail =
    locale === 'ko' ? result.market.proxyNoteKo : result.market.proxyNoteEn;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-[20px] p-5 sm:p-6 space-y-5">
      {result.isAlreadySafe ? (
        <div
          data-testid="already-safe-banner"
          className="flex items-center gap-2.5 rounded-xl bg-low-bg px-4 py-3 text-low-badge-ink"
        >
          <CheckCircleIcon className="w-5 h-5 shrink-0 text-low-ink" />
          <p className="text-[14px] sm:text-[15px] leading-5 font-semibold">
            {locale === 'ko'
              ? `현재 ${levStr} 포지션은 모델 기준 주말 한도(${safeLevStr}) 이하입니다.`
              : `Your ${levStr} position is already at or below the ${safeLevStr} model weekend limit.`}
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-1.5">
            <h2 className="text-[17px] sm:text-[18px] leading-[25px] sm:leading-[26px] font-semibold text-on-surface">
              {locale === 'ko'
                ? `일반 주말 전에 ${safeLevStr} 이하로 낮추는 두 가지 방법`
                : `Two ways to reach ${safeLevStr} or lower before a normal weekend`}
            </h2>
            <p className="text-[13px] leading-5 text-on-surface-variant">
              {copy.modelLimitExplain}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Option A (neutral styling, identical to Option B) */}
            <div className="border border-outline-variant rounded-xl p-4 bg-surface-container-lowest space-y-1.5">
              <div className="text-[14px] leading-5 font-semibold text-on-surface-variant">
                {copy.optionALabel}
              </div>
              <div
                id="option-a-val"
                className="text-[26px] leading-8 font-bold tracking-[-0.015em] text-on-surface tabular-nums"
              >
                {locale === 'ko' ? `-${reduceStr} 규모` : `-${reduceStr} size`}
              </div>
              <p className="text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                {locale === 'ko'
                  ? `새로 넣는 돈 $0 · 규모 ${notionalStr} → ${targetNotionalStr}`
                  : `New money: $0 · Size ${notionalStr} → ${targetNotionalStr}`}
              </p>
            </div>

            {/* Option B (neutral styling, identical to Option A) */}
            <div className="border border-outline-variant rounded-xl p-4 bg-surface-container-lowest space-y-1.5">
              <div className="text-[14px] leading-5 font-semibold text-on-surface-variant">
                {copy.optionBLabel}
              </div>
              <div
                id="option-b-val"
                className="text-[26px] leading-8 font-bold tracking-[-0.015em] text-on-surface tabular-nums"
              >
                +{addStr}
              </div>
              <p className="text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                {locale === 'ko'
                  ? `새로 넣는 돈 ${addStr} · 규모 ${notionalStr} 유지`
                  : `New money: ${addStr} · Size stays ${notionalStr}`}
              </p>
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
                {proxyDetail && <p>변동성 추정 근거: {proxyDetail}.</p>}
                <p>
                  {result.venueSpec.fixedMode
                    ? `Variational Fixed Mode 기준 IM ${imRegularPct}, MM ${mmPct} 및 ${WEEKEND_FUNDING_HOURS}h 펀딩(고정 예시 금리 연 ${result.venueSpec.fundingAprDisplay})을 반영해 청산 거리 ${dLiqPct}에서 유효 거리 ${dLiqEffPct}를 계산합니다.`
                    : `Arcus 야간 증거금 점프(IM ${imRegularPct} → ${imNightPct}, MM ${mmPct})와 ${WEEKEND_FUNDING_HOURS}h 펀딩(고정 예시 금리 연 ${result.venueSpec.fundingAprDisplay})을 반영해 청산 거리 ${dLiqPct}에서 유효 거리 ${dLiqEffPct}를 계산합니다.`}
                </p>
                <p>
                  모델 기준 주말 한도({safeLevStr})는 갭 청산확률 1.0% 미만과 거래소 레버리지
                  한도를 동시에 충족하는 최대 배수입니다.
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
                {proxyDetail && <p>Volatility estimate basis: {proxyDetail}.</p>}
                <p>
                  {result.venueSpec.fixedMode
                    ? `Variational Fixed Mode applies IM ${imRegularPct} and MM ${mmPct} with ${WEEKEND_FUNDING_HOURS}h funding (fixed example rate, ${result.venueSpec.fundingAprDisplay} a year), adjusting liquidation distance from ${dLiqPct} to ${dLiqEffPct}.`
                    : `Arcus overnight margin shifts IM ${imRegularPct} to ${imNightPct} (MM ${mmPct}) with ${WEEKEND_FUNDING_HOURS}h funding (fixed example rate, ${result.venueSpec.fundingAprDisplay} a year), adjusting liquidation distance from ${dLiqPct} to ${dLiqEffPct}.`}
                </p>
                <p>
                  The model weekend limit ({safeLevStr}) is the highest leverage that keeps gap
                  liquidation probability under 1.0% while staying within the venue leverage limit.
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
