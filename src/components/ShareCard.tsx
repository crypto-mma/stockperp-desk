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
    const volChip =
      locale === 'ko'
        ? result.input.vol === 'high'
          ? '고변동'
          : '평시 변동'
        : result.input.vol === 'high'
          ? 'High vol'
          : 'Normal vol';
    const venueChip = result.input.venue === 'Arcus' ? 'Arcus 4663' : 'Variational';

    const maxBar = Math.max(result.deltaReduceUsd, result.deltaAddUsd, 1);
    const barAPct = Math.max(12, Math.round((result.deltaReduceUsd / maxBar) * 100));
    const barBPct = Math.max(12, Math.round((result.deltaAddUsd / maxBar) * 100));

    const headline =
      locale === 'ko'
        ? `${result.input.ticker} ${copy.dirLabels[result.input.direction]} 주말 갭 청산 위험 (${tierLabel})`
        : `${result.input.ticker} ${result.input.direction} weekend gap liquidation risk (${tierLabel})`;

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
            gridTemplateColumns: isPortrait ? '1fr' : '1.05fr 0.95fr',
            gap: isPortrait ? '36px' : '36px',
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
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: isPortrait ? '15px' : '12px',
                  color: '#94A3B8',
                }}
              >
                <span>Fri Close</span>
                <span>Overnight margin</span>
                <span>Mon Open</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  height: isPortrait ? '44px' : '36px',
                  borderRadius: '10px',
                  border: '1px solid #2D3546',
                  overflow: 'hidden',
                  backgroundColor: '#11151C',
                }}
              >
                <div
                  style={{
                    width: '16%',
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
                    fontSize: isPortrait ? '15px' : '12px',
                    color: '#94A3B8',
                  }}
                >
                  {locale === 'ko' ? '주말 휴장 구간' : 'Weekend market close'}
                </div>
                <div
                  style={{
                    width: '22%',
                    borderLeft: '1px solid #2D3546',
                    backgroundColor: theme.darkBadgeBgHex,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '9999px',
                      backgroundColor: theme.darkInkHex,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Reduce vs Add Margin Labeled Bars */}
          <div
            style={{
              backgroundColor: '#161A22',
              border: '1px solid #262D3B',
              borderRadius: '20px',
              padding: isPortrait ? '40px' : '28px 32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: isPortrait ? '32px' : '22px',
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
                  {locale === 'ko' ? '안전 주말 상한 이내' : 'Within weekend cap'}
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
                    ? `${safeLevStr} 상한 이하로 별도 축소가 필요 없습니다.`
                    : `At or below the ${safeLevStr} weekend cap. No trim needed.`}
                </div>
              </div>
            ) : (
              <>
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

                <div style={{ display: 'flex', flexDirection: 'column', gap: isPortrait ? '28px' : '22px' }}>
                  {/* Bar 1: Reduce */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                      }}
                    >
                      <span
                        style={{
                          fontSize: isPortrait ? '20px' : '16px',
                          color: '#CBD5E1',
                          fontWeight: 500,
                        }}
                      >
                        {locale === 'ko' ? '포지션 축소' : 'Reduce'}
                      </span>
                      <span
                        style={{
                          fontSize: isPortrait ? '36px' : '28px',
                          fontWeight: 700,
                          color: '#F8FAFC',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {reduceStr}
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: isPortrait ? '16px' : '12px',
                        borderRadius: '9999px',
                        backgroundColor: '#232936',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${barAPct}%`,
                          height: '100%',
                          borderRadius: '9999px',
                          backgroundColor: '#6366F1',
                        }}
                      />
                    </div>
                  </div>

                  {/* Bar 2: Add margin */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                      }}
                    >
                      <span
                        style={{
                          fontSize: isPortrait ? '20px' : '16px',
                          color: '#CBD5E1',
                          fontWeight: 500,
                        }}
                      >
                        {locale === 'ko' ? '증거금 추가' : 'Add margin'}
                      </span>
                      <span
                        style={{
                          fontSize: isPortrait ? '36px' : '28px',
                          fontWeight: 700,
                          color: '#F8FAFC',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {addStr}
                      </span>
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: isPortrait ? '16px' : '12px',
                        borderRadius: '9999px',
                        backgroundColor: '#232936',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${barBPct}%`,
                          height: '100%',
                          borderRadius: '9999px',
                          backgroundColor: '#94A3B8',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bottom Receipt Hash & Disclaimer */}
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
            Preview hash {result.proofHashShort}
          </span>
          <span
            style={{
              fontSize: isPortrait ? '16px' : '13px',
              color: '#94A3B8',
            }}
          >
            Snapshot {SNAPSHOT_DATE} · Model estimate · Not financial advice
          </span>
        </div>
      </div>
    );
  },
);
