import { describe, expect, it } from 'vitest';
import { getTierLabel, getUnifiedTierTheme } from '../tierTheme';
import { parseUrlState, serializeUrlState } from '../../state/urlState';

describe('URL state roundtrip & normalization', () => {
  it('parses defaults cleanly from empty query string', () => {
    const state = parseUrlState('');
    expect(state.input.ticker).toBe('NVDA');
    expect(state.input.venue).toBe('Arcus');
    expect(state.input.direction).toBe('LONG');
    expect(state.input.leverage).toBe(10);
    expect(state.locale).toBe('en');
    expect(state.ratio).toBe('16:9');
  });

  it('roundtrips query parameters including KO locale and 4:5 ratio', () => {
    const serialized = serializeUrlState({
      input: {
        ticker: 'SOXL',
        venue: 'Variational',
        direction: 'SHORT',
        capital: 2500,
        leverage: 4,
        window: 'earnings',
        vol: 'high',
      },
      locale: 'ko',
      ratio: '4:5',
    });
    const parsed = parseUrlState(serialized);
    expect(parsed.input.ticker).toBe('SOXL');
    expect(parsed.input.venue).toBe('Variational');
    expect(parsed.input.direction).toBe('SHORT');
    expect(parsed.input.capital).toBe(2500);
    expect(parsed.input.leverage).toBe(4);
    expect(parsed.input.window).toBe('earnings');
    expect(parsed.input.vol).toBe('high');
    expect(parsed.locale).toBe('ko');
    expect(parsed.ratio).toBe('4:5');
  });

  it('normalizes invalid URL query params without throwing', () => {
    const parsed = parseUrlState('?asset=SOXL&venue=Arcus&cap=-50&lev=999&lang=xx');
    expect(parsed.input.ticker).toBe('SOXL');
    expect(parsed.input.venue).toBe('Variational');
    expect(parsed.input.capital).toBe(1000);
    expect(parsed.input.leverage).toBe(20);
    expect(parsed.locale).toBe('en');
  });
});

describe('Unified risk tier theme', () => {
  it('maps each risk tier to distinct consistent ink, badge, and KO/EN labels', () => {
    const high = getUnifiedTierTheme('high');
    const caution = getUnifiedTierTheme('caution');
    const low = getUnifiedTierTheme('low');

    expect(new Set([high.inkClass, caution.inkClass, low.inkClass]).size).toBe(3);
    expect(getTierLabel('high', 'en')).toBe('High');
    expect(getTierLabel('high', 'ko')).toBe('높음');
    expect(getTierLabel('caution', 'en')).toBe('Caution');
    expect(getTierLabel('caution', 'ko')).toBe('주의');
    expect(getTierLabel('low', 'en')).toBe('Low');
    expect(getTierLabel('low', 'ko')).toBe('낮음');
  });
});
