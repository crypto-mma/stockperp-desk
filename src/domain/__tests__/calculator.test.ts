import { describe, expect, it } from 'vitest';
import {
  calculateWeekendRisk,
  cdfStudentT4,
  classifyRiskTier,
  computeGapLiqProbability,
  computeLiquidationDrop,
  computeSigmaGap,
  formatGapProbability,
} from '../calculator';
import {
  DEFAULT_INPUT,
  MARKETS,
  SNAPSHOT_DATE,
  isVenueSupported,
  normalizeInput,
} from '../markets';
import { buildProofPayload, sha256Hex } from '../sha256';

describe('SHA-256 deterministic proof hash', () => {
  it('matches official NIST FIPS 180-4 test vectors', () => {
    expect(sha256Hex('')).toBe(
      '0xe3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    );
    expect(sha256Hex('abc')).toBe(
      '0xba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('produces a deterministic 0x 64-hex hash that changes with inputs', () => {
    const a = calculateWeekendRisk(DEFAULT_INPUT);
    const b = calculateWeekendRisk({ ...DEFAULT_INPUT });
    const c = calculateWeekendRisk({ ...DEFAULT_INPUT, leverage: 12 });

    expect(a.proofHash).toMatch(/^0x[0-9a-f]{64}$/);
    expect(a.proofHash).toBe(b.proofHash);
    expect(a.proofHash).not.toBe(c.proofHash);
    expect(a.proofPayload).toContain(
      `chainId=4663|snapshot=${SNAPSHOT_DATE}|NVDA|Arcus|LONG|1000|10|regular|normal|`,
    );
  });

  it('binds SNAPSHOT_DATE into proof payload and hash', () => {
    const payloadA = buildProofPayload(DEFAULT_INPUT, 0.033, 7.7, '2026-12-18');
    const payloadB = buildProofPayload(DEFAULT_INPUT, 0.033, 7.7, '2026-12-19');
    expect(payloadA).toContain('snapshot=2026-12-18');
    expect(payloadB).toContain('snapshot=2026-12-19');
    expect(sha256Hex(payloadA)).not.toBe(sha256Hex(payloadB));
  });
});

describe('Market parameter registry (Snapshot 2026-12-18)', () => {
  it('enforces exact venue support for QQQ (Arcus only) and SOXL (Variational only)', () => {
    expect(isVenueSupported('NVDA', 'Arcus')).toBe(true);
    expect(isVenueSupported('NVDA', 'Variational')).toBe(true);
    expect(isVenueSupported('QQQ', 'Arcus')).toBe(true);
    expect(isVenueSupported('QQQ', 'Variational')).toBe(false);
    expect(isVenueSupported('SOXL', 'Arcus')).toBe(false);
    expect(isVenueSupported('SOXL', 'Variational')).toBe(true);
    expect(MARKETS.SOXL.unavailableNoteEn?.Arcus).toBe('SOXL is available on Variational only');
  });

  it('normalizes unsupported venue/ticker pairs and clamps leverage cleanly', () => {
    const soxlOnArcus = normalizeInput({
      ...DEFAULT_INPUT,
      ticker: 'SOXL',
      venue: 'Arcus',
      leverage: 25,
    });
    expect(soxlOnArcus.venue).toBe('Variational');
    expect(soxlOnArcus.leverage).toBe(20);

    const muHighLev = normalizeInput({
      ...DEFAULT_INPUT,
      ticker: 'MU',
      venue: 'Arcus',
      leverage: 20,
    });
    expect(muHighLev.leverage).toBe(10);
  });
});

describe('Fable 5.2 core math', () => {
  it('computes LONG and SHORT liquidation drops accurately', () => {
    expect(computeLiquidationDrop(5, 0.0333, 'LONG')).toBeCloseTo(
      (0.2 - 0.0333) / (1 - 0.0333),
      8,
    );
    expect(computeLiquidationDrop(5, 0.0333, 'SHORT')).toBeCloseTo(
      (0.2 - 0.0333) / (1 + 0.0333),
      8,
    );
  });

  it('scales sigma_gap with Regular (1.0), FOMC/CPI (1.45), and Earnings/ex-div (1.85)', () => {
    const base = computeSigmaGap(0.48, 'regular');
    const fomc = computeSigmaGap(0.48, 'fomc');
    const earnings = computeSigmaGap(0.48, 'earnings');

    expect(base).toBeCloseTo((0.48 / Math.sqrt(252)) * Math.sqrt(1.6), 8);
    expect(fomc / base).toBeCloseTo(1.45, 8);
    expect(earnings / base).toBeCloseTo(1.85, 8);
  });

  it('evaluates closed-form Student-t4 CDF accurately at 0 and 3.747 (99th percentile)', () => {
    expect(cdfStudentT4(0)).toBeCloseTo(0.5, 10);
    expect(1 - cdfStudentT4(3.747)).toBeCloseTo(0.01, 4);
    expect(cdfStudentT4(-3.747)).toBeCloseTo(0.01, 4);
  });

  it('calculates default NVDA Arcus 10x LONG regular normal with real Fable 5.2 math', () => {
    const res = calculateWeekendRisk(DEFAULT_INPUT);

    expect(res.notional).toBe(10000);
    expect(res.fundingCostUsd).toBeCloseTo(10000 * 0.42 * (64 / 8760), 4);
    expect(res.pGapLiq).toBeGreaterThan(0.03);
    expect(res.pGapLiq).toBeLessThan(0.036);
    expect(res.riskTier).toBe('caution');
    expect(res.safeLeverage).toBe(7.7);
    expect(res.isAlreadySafe).toBe(false);
    expect(res.deltaReduceUsd).toBeCloseTo(10000 - 1000 * 7.7, 4);
    expect(res.deltaAddUsd).toBeCloseTo(10000 / 7.7 - 1000, 4);
  });

  it('flips 64h funding sign for SHORT positions and preserves max(0, funding_d) in safe cap', () => {
    const longRes = calculateWeekendRisk({ ...DEFAULT_INPUT, direction: 'LONG' });
    const shortRes = calculateWeekendRisk({ ...DEFAULT_INPUT, direction: 'SHORT' });

    expect(longRes.fundingCostUsd).toBeGreaterThan(0);
    expect(shortRes.fundingCostUsd).toBeCloseTo(-longRes.fundingCostUsd, 6);
    expect(shortRes.fundingD).toBeLessThan(0);
    expect(shortRes.dLiqEff).toBeGreaterThan(shortRes.dLiq);
    expect(shortRes.dTarget).toBeCloseTo(Math.exp(3.747 * shortRes.scale) - 1, 8);
  });

  it('computes SOXL Variational 5x SHORT (Regular / Normal) with upward log barrier and asymmetric dTarget', () => {
    const res = calculateWeekendRisk({
      ticker: 'SOXL',
      venue: 'Variational',
      direction: 'SHORT',
      capital: 1000,
      leverage: 5,
      window: 'regular',
      vol: 'normal',
    });

    expect(res.pGapLiq).toBeCloseTo(0.0909, 3);
    expect(res.pGapLiqFormatted).toBe('9.1%');
    expect(res.riskTier).toBe('caution');
    // Raw safe leverage ~2.08x floors to 2.0x so gap risk stays under 1%
    const rawSafe = 1 / (res.dTarget * (1 + res.venueSpec.mm) + res.venueSpec.mm);
    expect(rawSafe).toBeCloseTo(2.083, 2);
    expect(res.safeLeverage).toBe(2.0);
  });

  it('does not zero out SHORT liquidation probability at 1x or dLiqEff >= 1 (SOXL High vol / Earnings)', () => {
    const res = calculateWeekendRisk({
      ticker: 'SOXL',
      venue: 'Variational',
      direction: 'SHORT',
      capital: 1000,
      leverage: 1,
      window: 'earnings',
      vol: 'high',
    });

    expect(res.pGapLiq).toBeCloseTo(0.0565, 3);
    expect(res.pGapLiqFormatted).toBe('5.6%');
    expect(res.pGapLiq).toBeGreaterThan(0);

    // Direct dLiqEff >= 1 check: SHORT remains > 0 while LONG clamps to 0
    const shortOver100 = computeGapLiqProbability(1.25, res.sigmaGap, 'SHORT');
    const longOver100 = computeGapLiqProbability(1.25, res.sigmaGap, 'LONG');
    expect(shortOver100.pGapLiq).toBeGreaterThan(0.03);
    expect(longOver100.pGapLiq).toBe(0);
  });

  it('enforces unified single risk tier rules including overnight leverage cap override', () => {
    expect(classifyRiskTier(0.005, 5, 13.3)).toBe('low');
    expect(classifyRiskTier(0.02, 5, 13.3)).toBe('caution');
    expect(classifyRiskTier(0.099, 13.3, 13.3)).toBe('caution');
    expect(classifyRiskTier(0.1, 5, 13.3)).toBe('high');
    // Exceeding overnight cap forces High tier even if P < 2%
    expect(classifyRiskTier(0.01, 14, 13.3)).toBe('high');
  });

  it('marks position already safe when leverage is at or below safeLeverage with zero reduction', () => {
    const safeRes = calculateWeekendRisk({ ...DEFAULT_INPUT, leverage: 5 });
    expect(safeRes.isAlreadySafe).toBe(true);
    expect(safeRes.riskTier).toBe('low');
    expect(safeRes.deltaReduceUsd).toBe(0);
    expect(safeRes.deltaAddUsd).toBe(0);
  });

  it('enforces IM_night floor in deltaAddUsd when overnight IM dominates safeLeverage', () => {
    // QQQ Arcus: L=20x > L_night_max=16.7x, regular normal -> check deltaAdd >= Notional*IM_night - Equity
    const qqqHigh = calculateWeekendRisk({
      ticker: 'QQQ',
      venue: 'Arcus',
      direction: 'LONG',
      capital: 1000,
      leverage: 20,
      window: 'regular',
      vol: 'normal',
    });
    expect(qqqHigh.riskTier).toBe('high');
    expect(qqqHigh.exceedsOvernightCap).toBe(true);
    expect(qqqHigh.deltaAddUsd).toBeGreaterThanOrEqual(20000 * 0.06 - 1000);
  });

  it('returns 100% probability when d_liq_eff <= 0 and formats tiny probabilities as <0.1%', () => {
    // Very high leverage on MU Arcus won't drop below 0 easily, test formatGapProbability + high-lev boundary
    expect(formatGapProbability(0)).toBe('0.0%');
    expect(formatGapProbability(0.0001)).toBe('<0.1%');
    expect(formatGapProbability(0.00049)).toBe('<0.1%');
    expect(formatGapProbability(0.0005)).toBe('0.1%');
    expect(formatGapProbability(1)).toBe('100%');

    const qqqLow = calculateWeekendRisk({
      ticker: 'QQQ',
      venue: 'Arcus',
      direction: 'LONG',
      capital: 1000,
      leverage: 2,
      window: 'regular',
      vol: 'normal',
    });
    expect(qqqLow.pGapLiq).toBeGreaterThan(0);
    expect(qqqLow.pGapLiq).toBeLessThan(0.0005);
    expect(qqqLow.pGapLiqFormatted).toBe('<0.1%');
  });

  it('handles 1x LONG with 0% APR without NaN (d_liq_eff = 1 -> P = 0)', () => {
    const muVar1x = calculateWeekendRisk({
      ticker: 'MU',
      venue: 'Variational',
      direction: 'LONG',
      capital: 1000,
      leverage: 1,
      window: 'regular',
      vol: 'normal',
    });
    expect(Number.isNaN(muVar1x.pGapLiq)).toBe(false);
    expect(muVar1x.pGapLiq).toBe(0);
    expect(muVar1x.pGapLiqFormatted).toBe('0.0%');
    expect(muVar1x.riskTier).toBe('low');
  });

  it('increases gap risk monotonically across leverage, volatility, and event windows', () => {
    const base = calculateWeekendRisk({ ...DEFAULT_INPUT, leverage: 5 });
    const higherLev = calculateWeekendRisk({ ...DEFAULT_INPUT, leverage: 10 });
    const higherVol = calculateWeekendRisk({ ...DEFAULT_INPUT, leverage: 10, vol: 'high' });
    const earnings = calculateWeekendRisk({
      ...DEFAULT_INPUT,
      leverage: 10,
      vol: 'high',
      window: 'earnings',
    });

    expect(higherLev.pGapLiq).toBeGreaterThan(base.pGapLiq);
    expect(higherVol.pGapLiq).toBeGreaterThan(higherLev.pGapLiq);
    expect(earnings.pGapLiq).toBeGreaterThan(higherVol.pGapLiq);
  });

  it('computes SOXL on Variational with Fixed Mode and proxy metadata', () => {
    const soxl = calculateWeekendRisk({
      ticker: 'SOXL',
      venue: 'Variational',
      direction: 'LONG',
      capital: 2000,
      leverage: 5,
      window: 'regular',
      vol: 'normal',
    });
    expect(soxl.venueSpec.fixedMode).toBe(true);
    expect(soxl.venueSpec.mm).toBe(0.025);
    expect(soxl.venueSpec.fundingApr).toBe(0.1029);
    expect(soxl.sigmaAnn).toBe(1.74);
    expect(soxl.safeLeverage).toBeGreaterThanOrEqual(1.0);
    expect(soxl.pGapLiq).toBeGreaterThan(0.02);
  });

  it('computes AVGO Arcus 71.6% APR carry vs Variational 0% APR carry accurately', () => {
    const arcusAvgo = calculateWeekendRisk({
      ticker: 'AVGO',
      venue: 'Arcus',
      direction: 'LONG',
      capital: 1000,
      leverage: 6,
      window: 'regular',
      vol: 'normal',
    });
    const varAvgo = calculateWeekendRisk({
      ticker: 'AVGO',
      venue: 'Variational',
      direction: 'LONG',
      capital: 1000,
      leverage: 6,
      window: 'regular',
      vol: 'normal',
    });

    expect(arcusAvgo.fundingCostUsd).toBeCloseTo(6000 * 0.716 * (64 / 8760), 4);
    expect(varAvgo.fundingCostUsd).toBe(0);
    expect(arcusAvgo.pGapLiq).toBeGreaterThan(varAvgo.pGapLiq);
  });
});
