import type { Locale, RiskTier } from './types';

export interface UnifiedTierTheme {
  readonly tier: RiskTier;
  readonly labelEn: string;
  readonly labelKo: string;
  readonly inkClass: string;
  readonly badgeBgClass: string;
  readonly badgeTextClass: string;
  readonly dotBgClass: string;
  readonly notchBgClass: string;
  readonly darkInkHex: string;
  readonly darkBadgeBgHex: string;
  readonly darkBadgeTextHex: string;
  readonly darkBarHex: string;
}

const TIER_THEMES: Record<RiskTier, UnifiedTierTheme> = {
  high: {
    tier: 'high',
    labelEn: 'High',
    labelKo: '높음',
    inkClass: 'text-high-ink',
    badgeBgClass: 'bg-high-bg',
    badgeTextClass: 'text-high-badge-ink',
    dotBgClass: 'bg-high-ink',
    notchBgClass: 'bg-high-bg',
    darkInkHex: '#ff7b7b',
    darkBadgeBgHex: 'rgba(239, 68, 68, 0.18)',
    darkBadgeTextHex: '#fca5a5',
    darkBarHex: '#ef4444',
  },
  caution: {
    tier: 'caution',
    labelEn: 'Caution',
    labelKo: '주의',
    inkClass: 'text-caution-ink',
    badgeBgClass: 'bg-caution-bg',
    badgeTextClass: 'text-caution-badge-ink',
    dotBgClass: 'bg-caution-ink',
    notchBgClass: 'bg-caution-bg',
    darkInkHex: '#fbbf24',
    darkBadgeBgHex: 'rgba(245, 158, 11, 0.18)',
    darkBadgeTextHex: '#fcd34d',
    darkBarHex: '#f59e0b',
  },
  low: {
    tier: 'low',
    labelEn: 'Low',
    labelKo: '낮음',
    inkClass: 'text-low-ink',
    badgeBgClass: 'bg-low-bg',
    badgeTextClass: 'text-low-badge-ink',
    dotBgClass: 'bg-low-ink',
    notchBgClass: 'bg-low-bg',
    darkInkHex: '#34d399',
    darkBadgeBgHex: 'rgba(16, 185, 129, 0.18)',
    darkBadgeTextHex: '#6ee7b7',
    darkBarHex: '#10b981',
  },
};

export function getUnifiedTierTheme(tier: RiskTier): UnifiedTierTheme {
  return TIER_THEMES[tier];
}

export function getTierLabel(tier: RiskTier, locale: Locale): string {
  const theme = TIER_THEMES[tier];
  return locale === 'ko' ? theme.labelKo : theme.labelEn;
}
