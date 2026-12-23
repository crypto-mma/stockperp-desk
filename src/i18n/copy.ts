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
  readonly timelineHolidayNote: string;
  readonly timelineGapSuffix: string;
  readonly modelLimitExplain: string;
  readonly optionALabel: string;
  readonly optionBLabel: string;
  readonly howCalculated: string;
  readonly rwaHeaderPrefix: string;
  readonly corporateActionNotice: string;
  readonly reduceOnlyRow: string;
  readonly reduceOnlyNoneFixedMode: string;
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
    'Estimate weekend gap liquidation risk for stock perpetuals in 3 seconds',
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
  timelineSpanLabel: 'Normal weekend · 65.5h',
  timelineHolidayNote:
    'Normal weekends only. Market holidays and early closes are not included, so these results do not cover the Christmas weekend (Dec 24 to 28, 2026, closed 92.5h) or the New Year weekend (Jan 1, 2027 is a holiday).',
  timelineGapSuffix: 'gap',
  modelLimitExplain:
    'Model weekend limit: the leverage where Monday gap risk drops to Low (under 1%).',
  optionALabel: 'Option A · Reduce position',
  optionBLabel: 'Option B · Add margin',
  howCalculated: "How it's calculated",
  rwaHeaderPrefix: 'Venue rules',
  corporateActionNotice:
    'Dividends and stock splits are not checked here. Look up the dates yourself before you hold over a weekend.',
  reduceOnlyRow: 'Reduce-only window',
  reduceOnlyNoneFixedMode: 'No reduce-only shift (24/7 Fixed Mode)',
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
  subtitle: '주식 퍼프 주말 갭 청산 위험을 3초 만에 추정해 보세요',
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
  timelineSpanLabel: '일반 주말 · 65.5h',
  timelineHolidayNote:
    '일반 주말만 계산합니다. 미국 증시 휴일과 조기 폐장은 반영하지 않으므로, 이 결과는 크리스마스 연휴(2026년 12월 24~28일, 92.5시간 휴장)와 새해 연휴(2027년 1월 1일 휴장)에는 맞지 않습니다.',
  timelineGapSuffix: '갭',
  modelLimitExplain:
    '모델 기준 주말 한도: 월요일 개장 갭 청산 확률이 낮음(1% 미만)으로 떨어지는 레버리지',
  optionALabel: '방법 A · 포지션 줄이기',
  optionBLabel: '방법 B · 증거금 추가',
  howCalculated: '계산 방법',
  rwaHeaderPrefix: '거래소 규칙',
  corporateActionNotice:
    '배당과 주식 분할은 여기서 확인하지 않습니다. 주말 동안 보유하기 전에 일정을 직접 확인하세요.',
  reduceOnlyRow: '축소 주문만 가능한 구간',
  reduceOnlyNoneFixedMode: '축소 전용 구간 없음 (24/7 Fixed Mode)',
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
