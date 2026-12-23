import { forwardRef } from 'react';
import { SNAPSHOT_DATE } from '../domain/markets';
import { getTierLabel, getUnifiedTierTheme } from '../domain/tierTheme';
import type { CalculatorOutput, CardRatio, Locale } from '../domain/types';
import { formatLeverage, formatUsdWhole, getCopy } from '../i18n/copy';

interface ShareCardProps {
  readonly result: CalculatorOutput;
  readonly locale: Locale;
  readonly ratio: CardRatio;
}

export const CARD_DIMENSIONS: Record<CardRatio, { width: number; height: number }> = {
  '16:9': { width: 1200, height: 675 },
  '4:5': { width: 1080, height: 1350 },
};

export const ShareCard = forwardRef<HTMLDivElement, ShareCardProps>(
  function ShareCard({ result, locale, ratio }, ref) {
    const copy = getCopy(locale);
    const theme = getUnifiedTierTheme(result.riskTier);
    const tierLabel = getTierLabel(result.riskTier, locale);
    const dims = CARD_DIMENSIONS[ratio];
    const isPortrait = ratio === '4:5';

    const levStr = formatLeverage(result.input.leverage);
    const safeLevStr = formatLeverage(result.safeLeverage);
    const reduceStr = formatUsdWhole(result.deltaReduceUsd);
    const addStr = formatUsdWhole(result.deltaAddUsd);
    const notionalStr = formatUsdWhole(result.notional);
    const targetNotionalStr = formatUsdWhole(Math.max(0, result.notional - result.deltaReduceUsd));

    const volChip =
      locale === 'ko'
        ? result.input.vol === 'high'
          ? '고변동'
          : '평시 변동'
        : result.input.vol === 'high'
          ? 'High vol'
          : 'Normal vol';
    const venueChip = result.input.venue;

    const headline =
      locale === 'ko'
        ? `${result.input.ticker} ${copy.dirLabels[result.input.direction]} 주말 갭 청산 위험`
        : `${result.input.ticker} ${result.input.direction} weekend gap liquidation risk`;

    const timelineLeftLabel = locale === 'ko' ? '금요일 종가' : 'Fri Close';
    const timelineMidLabel = result.venueSpec.fixedMode
      ? 'Fixed Mode'
      : locale === 'ko'
        ? '야간 증거금'
        : 'Overnight margin';
    const timelineRightLabel = locale === 'ko' ? '월요일 개장' : 'Mon Open';
    const gapSegmentLabel = locale === 'ko' ? '월요일 갭' : 'Mon gap';

    const optionABig = locale === 'ko' ? `-${reduceStr} 규모` : `-${reduceStr} size`;
    const optionASmall =
      locale === 'ko'
        ? `새로 넣는 돈 $0 · 규모 ${notionalStr} → ${targetNotionalStr}`
        : `New money: $0 · Size ${notionalStr} → ${targetNotionalStr}`;
    const optionBBig = `+${addStr}`;
    const optionBSmall =
      locale === 'ko'
        ? `새로 넣는 돈 ${addStr} · 규모 ${notionalStr} 유지`
        : `New money: ${addStr} · Size stays ${notionalStr}`;

    return (
      <div
        ref={ref}
        data-share-card={ratio}
        style={{
          width: `${dims.width}px`,
          height: `${dims.height}px`,
          backgroundColor: '#0F1115',
          color: '#F3F5F9',
          fontFamily:
            '"Pretendard Variable", "Pretendard", -apple-system, BlinkMacSystemFont, sans-serif',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isPortrait ? '64px' : '48px 56px',
        }}
      >
        {/* Top Brand, Verdict & 4 Chips */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: isPortrait ? '24px' : '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontSize: isPortrait ? '22px' : '18px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#A5B4FC',
              }}
            >
              StockPerp Desk
            </span>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '6px 14px',
                borderRadius: '9999px',
                backgroundColor: theme.darkBadgeBgHex,
                color: theme.darkBadgeTextHex,
                fontSize: isPortrait ? '18px' : '15px',
                fontWeight: 600,
              }}
            >
              {tierLabel}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: isPortrait ? '42px' : '32px',
              lineHeight: isPortrait ? '54px' : '42px',
              fontWeight: 700,
              letterSpacing: '-0.02em',
              color: '#F8FAFC',
            }}
          >
            {headline}
          </h1>

          {/* 4 Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {[venueChip, result.input.ticker, levStr, volChip].map((chip) => (
              <span
                key={chip}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: isPortrait ? '8px 18px' : '6px 14px',
                  borderRadius: '9999px',
                  backgroundColor: '#1B202A',
                  border: '1px solid #2A3140',
                  color: '#D4DBE7',
                  fontSize: isPortrait ? '18px' : '15px',
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {chip}
              </span>
            ))}
          </div>
        </div>

        {/* Middle Data Body */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isPortrait ? '1fr' : '1.02fr 0.98fr',
            gap: isPortrait ? '36px' : '32px',
            alignItems: 'stretch',
            margin: isPortrait ? '24px 0' : '12px 0',
          }}
        >
          {/* Left Panel: Compact Weekend Timeline + Big Gap Prob */}
          <div
            style={{
              backgroundColor: '#161A22',
              border: '1px solid #262D3B',
              borderRadius: '20px',
              padding: isPortrait ? '40px' : '28px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: isPortrait ? '36px' : '24px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: isPortrait ? '18px' : '14px',
                  color: '#94A3B8',
                  fontWeight: 500,
                  marginBottom: '10px',
                }}
              >
                {locale === 'ko' ? '월요일 개장 갭 청산 확률' : 'Monday opening gap liquidation chance'}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '16px' }}>
                <span
                  style={{
                    fontSize: isPortrait ? '96px' : '74px',
                    lineHeight: 1.02,
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                    color: theme.darkInkHex,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {result.pGapLiqFormatted}
                </span>
              </div>
            </div>

            {/* Compact Weekend Timeline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily:
                    locale === 'ko'
                      ? '"Pretendard Variable", "Pretendard", sans-serif'
                      : '"JetBrains Mono", monospace',
                  fontSize: isPortrait ? '15px' : '12px',
                  color: '#94A3B8',
                }}
              >
                <span>{timelineLeftLabel}</span>
                <span>{timelineMidLabel}</span>
                <span>{timelineRightLabel}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  height: isPortrait ? '44px' : '38px',
                  borderRadius: '10px',
                  border: '1px solid #2D3546',
                  overflow: 'hidden',
                  backgroundColor: '#11151C',
                }}
              >
                <div
                  style={{
                    width: '14%',
                    borderRight: '1px solid #2D3546',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '9999px',
                      backgroundColor: '#6366F1',
                    }}
                  />
                </div>
                <div
                  className="hatched-span-dark"
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: isPortrait ? '15px' : '12px',
                    color: '#94A3B8',
                  }}
                >
                  {copy.timelineSpanLabel}
                </div>
                <div
                  style={{
                    width: '30%',
                    borderLeft: '1px solid #2D3546',
                    backgroundColor: theme.darkBadgeBgHex,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    padding: '0 8px',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '9999px',
                      backgroundColor: theme.darkInkHex,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontSize: isPortrait ? '14px' : '12px',
                      fontWeight: 600,
                      color: theme.darkBadgeTextHex,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {gapSegmentLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Equal Neutral Option A / Option B Cards (no comparison bars) */}
          <div
            style={{
              backgroundColor: '#161A22',
              border: '1px solid #262D3B',
              borderRadius: '20px',
              padding: isPortrait ? '40px' : '26px 28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: isPortrait ? '24px' : '16px',
            }}
          >
            {result.isAlreadySafe ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  height: '100%',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    fontSize: isPortrait ? '18px' : '15px',
                    color: '#6EE7B7',
                    fontWeight: 600,
                  }}
                >
                  {locale === 'ko' ? '모델 기준 주말 한도 이내' : 'Within model weekend limit'}
                </div>
                <div
                  style={{
                    fontSize: isPortrait ? '32px' : '24px',
                    lineHeight: 1.35,
                    fontWeight: 700,
                    color: '#F8FAFC',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {locale === 'ko'
                    ? `모델 기준 주말 한도(${safeLevStr}) 이하입니다.`
                    : `At or below the ${safeLevStr} model weekend limit.`}
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div
                    style={{
                      fontSize: isPortrait ? '22px' : '17px',
                      fontWeight: 600,
                      color: '#E2E8F0',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {locale === 'ko'
                      ? `${safeLevStr} 이하로 낮추는 두 가지 방법`
                      : `To reach ${safeLevStr} or lower`}
                  </div>
                  <div
                    style={{
                      fontSize: isPortrait ? '15px' : '12px',
                      color: '#94A3B8',
                      fontWeight: 400,
                    }}
                  >
                    {locale === 'ko'
                      ? '모델 기준 주말 한도 · 월요일 갭 청산 1% 미만'
                      : 'Model weekend limit · Monday gap risk under 1%'}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: isPortrait ? '18px' : '14px' }}>
                  {/* Option A */}
                  <div
                    style={{
                      backgroundColor: '#1B202A',
                      border: '1px solid #2A3140',
                      borderRadius: '14px',
                      padding: isPortrait ? '22px 24px' : '16px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: isPortrait ? '17px' : '14px',
                        color: '#CBD5E1',
                        fontWeight: 600,
                      }}
                    >
                      {copy.optionALabel}
                    </div>
                    <div
                      style={{
                        fontSize: isPortrait ? '34px' : '26px',
                        lineHeight: 1.15,
                        fontWeight: 700,
                        color: '#F8FAFC',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {optionABig}
                    </div>
                    <div
                      style={{
                        fontSize: isPortrait ? '16px' : '13px',
                        color: '#94A3B8',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {optionASmall}
                    </div>
                  </div>

                  {/* Option B */}
                  <div
                    style={{
                      backgroundColor: '#1B202A',
                      border: '1px solid #2A3140',
                      borderRadius: '14px',
                      padding: isPortrait ? '22px 24px' : '16px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: isPortrait ? '17px' : '14px',
                        color: '#CBD5E1',
                        fontWeight: 600,
                      }}
                    >
                      {copy.optionBLabel}
                    </div>
                    <div
                      style={{
                        fontSize: isPortrait ? '34px' : '26px',
                        lineHeight: 1.15,
                        fontWeight: 700,
                        color: '#F8FAFC',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {optionBBig}
                    </div>
                    <div
                      style={{
                        fontSize: isPortrait ? '16px' : '13px',
                        color: '#94A3B8',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {optionBSmall}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom Receipt Hash & Disclaimer (localized) */}
        <div
          style={{
            borderTop: '1px dashed #2E3647',
            paddingTop: isPortrait ? '28px' : '18px',
            display: 'flex',
            flexDirection: isPortrait ? 'column' : 'row',
            justifyContent: 'space-between',
            alignItems: isPortrait ? 'flex-start' : 'center',
            gap: '12px',
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: isPortrait ? '17px' : '14px',
              color: '#CBD5E1',
            }}
          >
            {locale === 'ko'
              ? `프리뷰 해시 ${result.proofHashShort}`
              : `Preview hash ${result.proofHashShort}`}
          </span>
          <span
            style={{
              fontSize: isPortrait ? '16px' : '13px',
              color: '#94A3B8',
            }}
          >
            {locale === 'ko'
              ? `${SNAPSHOT_DATE} 스냅샷 · 고정 예시 펀딩 금리 · 휴일 미반영 · 모델 추정치 · 투자 조언 아님`
              : `Snapshot ${SNAPSHOT_DATE} · Fixed example funding rate · Holidays not included · Model estimate · Not financial advice`}
          </span>
        </div>
      </div>
    );
  },
);
