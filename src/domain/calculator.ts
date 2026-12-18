import {
  EVENT_MULTIPLIERS,
  HOURS_PER_YEAR,
  MARKETS,
  T4_QUANTILE_99,
  WEEKEND_FUNDING_HOURS,
  getVenueSpec,
  normalizeInput,
} from './markets';
import { buildProofPayload, sha256Hex, shortenHash } from './sha256';
import type {
  CalculatorInput,
  CalculatorOutput,
  Direction,
  RiskTier,
  WeekendWindow,
} from './types';

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function floorTenth(val: number): number {
  return Math.floor(val * 10 + 1e-12) / 10;
}

export function computeLiquidationDrop(
  leverage: number,
  mm: number,
  direction: Direction,
): number {
  const denom = direction === 'LONG' ? 1 - mm : 1 + mm;
  return (1 / leverage - mm) / denom;
}

export function computeSigmaGap(sigmaAnn: number, window: WeekendWindow): number {
  const kEvent = EVENT_MULTIPLIERS[window];
  return (sigmaAnn / Math.sqrt(252)) * Math.sqrt(1.6) * kEvent;
}

export function cdfStudentT4(t: number): number {
  if (!Number.isFinite(t)) {
    return t > 0 ? 1 : 0;
  }
  const denom = 4 + t * t;
  return 0.5 + (t / (2 * Math.sqrt(denom))) * (1 + 2 / denom);
}

export function computeGapLiqProbability(
  dLiqEff: number,
  sigmaGap: number,
  direction: Direction = 'LONG',
): { scale: number; tStat: number; pGapLiq: number } {
  const scale = sigmaGap * Math.sqrt(0.5);
  if (dLiqEff <= 0) {
    return { scale, tStat: 0, pGapLiq: 1 };
  }
  if (direction === 'LONG' && dLiqEff >= 1) {
    return { scale, tStat: Number.POSITIVE_INFINITY, pGapLiq: 0 };
  }
  const tStat =
    direction === 'LONG'
      ? -Math.log(1 - dLiqEff) / scale
      : Math.log(1 + dLiqEff) / scale;
  const pGapLiq = clamp(1 - cdfStudentT4(tStat), 0, 1);
  return { scale, tStat, pGapLiq };
}

export function classifyRiskTier(
  pGapLiq: number,
  leverage: number,
  maxLevNight: number,
): RiskTier {
  if (pGapLiq >= 0.1 || leverage > maxLevNight) {
    return 'high';
  }
  if (pGapLiq >= 0.02) {
    return 'caution';
  }
  return 'low';
}

export function formatGapProbability(pGapLiq: number): string {
  if (pGapLiq <= 0) {
    return '0.0%';
  }
  if (pGapLiq < 0.0005) {
    return '<0.1%';
  }
  if (pGapLiq >= 0.9995) {
    return '100%';
  }
  return `${(pGapLiq * 100).toFixed(1)}%`;
}

export function calculateWeekendRisk(rawInput: CalculatorInput): CalculatorOutput {
  const input = normalizeInput(rawInput);
  const market = MARKETS[input.ticker];
  const venueSpec = getVenueSpec(input.ticker, input.venue);

  const equity = input.capital;
  const leverage = input.leverage;
  const notional = equity * leverage;
  const mm = venueSpec.mm;
  const denom = input.direction === 'LONG' ? 1 - mm : 1 + mm;

  const dLiq = computeLiquidationDrop(leverage, mm, input.direction);
  const signedApr = input.direction === 'LONG' ? venueSpec.fundingApr : -venueSpec.fundingApr;
  const weekendFraction = WEEKEND_FUNDING_HOURS / HOURS_PER_YEAR;
  const fundingCostUsd = notional * signedApr * weekendFraction;
  const carryPctOfMargin = signedApr * leverage * weekendFraction;
  const fundingD = (signedApr * weekendFraction) / denom;
  const dLiqEff = Math.max(0, dLiq - fundingD);

  const sigmaAnn = input.vol === 'high' ? market.volHigh : market.volNormal;
  const kEvent = EVENT_MULTIPLIERS[input.window];
  const sigmaGap = computeSigmaGap(sigmaAnn, input.window);

  const { scale, tStat, pGapLiq } = computeGapLiqProbability(dLiqEff, sigmaGap, input.direction);
  const pGapLiqFormatted = formatGapProbability(pGapLiq);

  const riskTier = classifyRiskTier(pGapLiq, leverage, venueSpec.maxLevNight);
  const exceedsOvernightCap = leverage > venueSpec.maxLevNight;

  const dTarget =
    input.direction === 'LONG'
      ? 1 - Math.exp(-T4_QUANTILE_99 * scale) + Math.max(0, fundingD)
      : Math.exp(T4_QUANTILE_99 * scale) - 1 + Math.max(0, fundingD);
  const rawSafeLev = 1 / (dTarget * denom + mm);
  const safeLeverage = Math.max(1.0, Math.min(venueSpec.maxLevNight, floorTenth(rawSafeLev)));

  const isAlreadySafe = leverage <= safeLeverage;
  const deltaReduceUsd = Math.max(0, notional - equity * safeLeverage);
  const deltaReducePct = notional > 0 ? (deltaReduceUsd / notional) * 100 : 0;
  const deltaAddUsd = Math.max(
    Math.max(0, notional / safeLeverage - equity),
    Math.max(0, notional * venueSpec.imNight - equity),
  );

  const proofPayload = buildProofPayload(input, pGapLiq, safeLeverage);
  const proofHash = sha256Hex(proofPayload);
  const proofHashShort = shortenHash(proofHash);

  return {
    input,
    market,
    venueSpec,
    notional,
    dLiq,
    signedApr,
    fundingCostUsd,
    carryPctOfMargin,
    fundingD,
    dLiqEff,
    sigmaAnn,
    kEvent,
    sigmaGap,
    scale,
    tStat,
    pGapLiq,
    pGapLiqFormatted,
    riskTier,
    exceedsOvernightCap,
    dTarget,
    safeLeverage,
    isAlreadySafe,
    deltaReduceUsd,
    deltaReducePct,
    deltaAddUsd,
    proofPayload,
    proofHash,
    proofHashShort,
  };
}
