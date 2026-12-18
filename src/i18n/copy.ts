import type { Direction, Locale, VolRegime, WeekendWindow } from '../domain/types';

export interface CopyBundle {
  readonly noWalletPill: string;
  readonly openSourcePill: string;
  readonly subtitle: string;
  readonly assetLabel: string;
  readonly venueLabel: string;
  readonly directionLabel: string;
  readonly capitalLabel: string;
  readonly leverageLabel: string;
  readonly windowLabel: string;
  readonly volLabel: string;
  readonly windows: Record<WeekendWindow, string>;
  readonly volLabels: Record<VolRegime, string>;
  readonly dirLabels: Record<Direction, string>;
  readonly variationalFixedWarning: string;
  readonly timelineSpanLabel: string;
  readonly timelineGapSuffix: string;
  readonly modelLimitExplain: string;
  readonly optionALabel: string;
  readonly optionBLabel: string;
  readonly howCalculated: string;
  readonly rwaHeaderPrefix: string;
  readonly dividendRow: string;
  readonly splitRow: string;
  readonly reduceOnlyRow: string;
  readonly reduceOnlyNoneFixedMode: string;
  readonly clearInSnapshot: string;
  readonly previewPill: string;
  readonly copyLabel: string;
  readonly copiedLabel: string;
  readonly rwaFootnote: string;
  readonly downloadCard: string;
  readonly downloadingCard: string;
  readonly copyShareLink: string;
  readonly linkCopied: string;
  readonly disclaimer: string;
  readonly footerTag: string;
  readonly footerLive: string;
  readonly footerGithub: string;
}

const EN_COPY: CopyBundle = {
  noWalletPill: 'No wallet needed',
  openSourcePill: 'Open source',
  subtitle:
    'Check weekend gap liquidation risk and corporate-action checks for stock perpetuals in 3 seconds',
  assetLabel: 'Asset',
  venueLabel: 'Venue',
  directionLabel: 'Direction',
  capitalLabel: 'Position Capital (USD)',
  leverageLabel: 'Leverage',
  windowLabel: 'Weekend window',
  volLabel: 'Volatility regime',
  windows: {
    regular: 'Regular weekend',
    fomc: 'FOMC/CPI week',
    earnings: 'Earnings or ex-dividend week',
  },
  volLabels: {
    normal: 'Normal',
    high: 'High vol',
  },
  dirLabels: {
    LONG: 'LONG',
    SHORT: 'SHORT',
  },
  variationalFixedWarning:
    'Fixed Mode: a stop order cannot protect you from a Monday opening gap.',
  timelineSpanLabel: 'Weekend · 65.5h',
  timelineGapSuffix: 'gap',
  modelLimitExplain:
    'Model weekend limit: the leverage where Monday gap risk drops to Low (under 1%).',
  optionALabel: 'Option A · Reduce position',
  optionBLabel: 'Option B · Add margin',
  howCalculated: "How it's calculated",
  rwaHeaderPrefix: 'Corporate action check',
  dividendRow: 'Dividend ex-date',
  splitRow: 'Stock split',
  reduceOnlyRow: 'Reduce-only window',
  reduceOnlyNoneFixedMode: 'No reduce-only shift (24/7 Fixed Mode)',
  clearInSnapshot: 'Clear in snapshot',
  previewPill: 'Preview',
  copyLabel: 'Copy',
  copiedLabel: 'Copied',
  rwaFootnote: 'Off-chain SHA-256 preview hash. Robinhood Chain 4663 attestation is planned.',
  downloadCard: 'Download result card (PNG)',
  downloadingCard: 'Generating PNG...',
  copyShareLink: 'Copy share link',
  linkCopied: 'Link copied',
  disclaimer:
    'Snapshot 2026-12-18 KST · Public venue docs · Model estimate · Not financial advice',
  footerTag: 'StockPerp Desk · Robinhood Chain 4663 (planned)',
  footerLive: 'Live App',
  footerGithub: 'GitHub (MIT)',
};

const KO_COPY: CopyBundle = {
  noWalletPill: '지갑 연결 불필요',
  openSourcePill: '오픈소스',
  subtitle: '주식 퍼프 주말 갭 청산 위험과 기업행위 체크를 3초 만에 확인하세요',
  assetLabel: '종목',
  venueLabel: '거래소',
  directionLabel: '포지션 방향',
  capitalLabel: '포지션 증거금 (USD)',
  leverageLabel: '레버리지',
  windowLabel: '주말 이벤트 구간',
  volLabel: '변동성 국면',
  windows: {
    regular: '일반 주말',
    fomc: 'FOMC/CPI 주간',
    earnings: '실적·배당락 주간',
  },
  volLabels: {
    normal: '평시',
    high: '고변동',
  },
  dirLabels: {
    LONG: '롱',
    SHORT: '숏',
  },
  variationalFixedWarning:
    'Fixed Mode: 손절 주문은 월요일 개장 갭에서 포지션을 보호할 수 없습니다.',
  timelineSpanLabel: '주말 휴장 · 65.5h',
  timelineGapSuffix: '갭',
  modelLimitExplain:
    '모델 기준 주말 한도: 월요일 개장 갭 청산 확률이 낮음(1% 미만)으로 떨어지는 레버리지',
  optionALabel: '방법 A · 포지션 줄이기',
  optionBLabel: '방법 B · 증거금 추가',
  howCalculated: '계산 방법',
  rwaHeaderPrefix: '기업행위 체크',
  dividendRow: '배당락일',
  splitRow: '주식 분할',
  reduceOnlyRow: '축소 주문만 가능한 구간',
  reduceOnlyNoneFixedMode: '축소 전용 구간 없음 (24/7 Fixed Mode)',
  clearInSnapshot: '스냅샷 기준 없음',
  previewPill: 'Preview',
  copyLabel: '복사',
  copiedLabel: '복사됨',
  rwaFootnote: '오프체인 SHA-256 프리뷰 해시입니다. Robinhood Chain 4663 증명은 추후 예정입니다.',
  downloadCard: '결과 카드 다운로드 (PNG)',
  downloadingCard: 'PNG 생성 중...',
  copyShareLink: '공유 링크 복사',
  linkCopied: '링크 복사됨',
  disclaimer:
    '2026-12-18 KST 스냅샷 · 공개 거래소 문서 기준 · 모델 추정치 · 투자 조언 아님',
  footerTag: 'StockPerp Desk · Robinhood Chain 4663 (예정)',
  footerLive: '라이브 앱',
  footerGithub: 'GitHub (MIT)',
};

export function getCopy(locale: Locale): CopyBundle {
  return locale === 'ko' ? KO_COPY : EN_COPY;
}

export function formatLeverage(lev: number): string {
  return Number.isInteger(lev) ? `${lev}x` : `${lev.toFixed(1)}x`;
}

export function formatUsdWhole(amount: number): string {
  return `$${Math.round(Math.abs(amount)).toLocaleString('en-US')}`;
}

export function formatUsdCents(amount: number): string {
  return `$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
