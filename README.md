# StockPerp Desk

Weekend gap liquidation risk calculator and dark PNG share card exporter for 24/7 stock perpetuals on **Arcus** and **Variational**.

**What it does not do:**

- It covers normal weekends only (Friday 16:00 ET to Monday 09:30 ET). Market holidays and early closes are not included. For example, NYSE closes at 13:00 ET on Thursday 2026-12-24 and reopens on Monday 2026-12-28 at 09:30 ET, which is 92.5 hours, and Friday 2027-01-01 is also a holiday. Results do not cover those weekends. See the [NYSE calendar](https://www.nyse.com/markets/hours-calendars).
- It does not check dividends or stock splits. Look up the dates yourself.
- Funding rates are fixed example numbers saved on 2026-12-18, not live rates. Live rates can be very different: on 2026-12-23 the Arcus rate for `NVDA` and `AVGO` was about 4.73% a year, against the 42% and 71.6% used here.

- **Live App:** https://crypto-mma.github.io/stockperp-desk/
- **Repository:** https://github.com/crypto-mma/stockperp-desk
- **License:** MIT ([LICENSE](./LICENSE))
- **Unit Tests:** `vitest` 24/24 PASS (0 skipped)

## Grant Judge Evidence Summary

| Dimension | Current Stage 0 Status | Evidence / Reference |
|---|---|---|
| Live Deployment | Static SPA on GitHub Pages (zero backend) | https://crypto-mma.github.io/stockperp-desk/ |
| Target Ecosystem | Robinhood Chain (4663, planned) / Arbitrum Open House | Canonical Chain 4663 receipt payload + Stage 1 Stylus roadmap |
| Covered Venues & Assets | Arcus (`NVDA`, `MU`, `AVGO`, `QQQ`) & Variational (`NVDA`, `MU`, `AVGO`, `SOXL`) | Public venue docs snapshot (`2026-12-18 KST`) in `src/domain/markets.ts` |
| Risk Engine | Fable 5.2 Student-t (`nu=4`) fat-tailed gap model + 64h carry | Closed-form math in `src/domain/calculator.ts` |
| Preview Hash | Deterministic SHA-256 preview hash (`0x` + 64 hex) | Pure TypeScript implementation in `src/domain/sha256.ts` |
| Privacy & Security | Zero wallet connection, zero external CDN requests | Bundled Pretendard Variable + JetBrains Mono + inline SVGs |
| UX & Accessibility | Bilingual EN/KO with KST sub-labels, URL query sync, 16:9 & 4:5 PNG cards | `src/i18n/copy.ts`, `src/state/urlState.ts`, `src/components/ShareCard.tsx` |
| Automated Tests | `vitest run`: 24/24 PASS (0 skipped), TypeScript strict build 0 errors | `src/domain/__tests__/calculator.test.ts`, `urlAndTheme.test.ts` |

---

## Problem Statement: Normal 65.5h Weekend Closure vs. 24/7 Stock Perpetuals

In a week with no market holiday, US equity exchanges close from **Friday 16:00 ET to Monday 09:30 ET (65.5 hours)**, while tokenized equity perpetuals remain open around the clock. Traders holding leveraged single-stock perpetuals over the weekend face two distinct structural liquidation traps:

1. **Arcus Overnight Initial Margin Jump:** Before US market close (Friday 15:30 to 20:05 ET reduce-only window), Arcus steps up initial margin requirements by 50%, compressing maximum leverage overnight:
   - `NVDA`: `20x -> 13.3x` (IM `5.0% -> 7.5%`, MM `3.33%`)
   - `MU` & `AVGO`: `10x -> 6.67x` (IM `10.0% -> 15.0%`, MM `6.67%`)
   - `QQQ`: `25x -> 16.7x` (IM `4.0% -> 6.0%`, MM `2.67%`)
2. **Variational 24/7 Fixed Mode Opening Gap Risk:** Variational keeps leverage constant at `20x Fixed Mode` (IM `5.0%`, MM `2.50%`) with no overnight leverage reduction. However, stop orders cannot fill inside a weekend gap; a sudden Monday 09:30 ET equity print can jump straight past liquidation thresholds, especially on high-volatility assets such as `SOXL`.

Standard DeFi liquidation calculators assume Gaussian 24/7 crypto volatility and ignore equity closure gaps, overnight IM jumps, and weekend funding carry. StockPerp Desk turns those rules into a 3-second risk estimate for a normal weekend with neutral de-risking math and a reproducible snapshot hash.

---

## Mathematical Model (Fable 5.2)

All calculations run deterministically client-side in `src/domain/calculator.ts` with zero external API calls.

### 1. Asymmetric Liquidation Barrier (`d_liq`) & 64h Weekend Carry

The 64-hour weekend funding carry window is modeled separately from the 65.5-hour Friday 16:00 ET to Monday 09:30 ET equity closure span:

- **Base liquidation price move (`d_liq`):**
  - `LONG`: `d_liq = (1 / L - MM) / (1 - MM)`
  - `SHORT`: `d_liq = (1 / L - MM) / (1 + MM)`
- **64h weekend carry deduction:**
  - `signed_apr = LONG ? funding_apr : -funding_apr`
  - `funding_cost_usd = Notional * signed_apr * (64 / 8760)`
  - `funding_d = (signed_apr * (64 / 8760)) / (LONG ? (1 - MM) : (1 + MM))`
  - `d_liq_eff = max(0, d_liq - funding_d)`

### 2. Fat-Tailed Student-t (`nu=4`) Gap Tail Probability

Equity opening gaps exhibit heavy tails that Normal distributions severely underestimate. StockPerp Desk uses a closed-form Student-t distribution with `nu = 4` degrees of freedom and asymmetric log-return barriers:

- **Weekend gap volatility (`sigma_gap`):**
  - `sigma_gap = (sigma_ann / sqrt(252)) * sqrt(1.6) * k_event`
  - Event multipliers (`k_event`):
    - Regular weekend: `1.0x`
    - FOMC / CPI week: `1.45x`
    - Earnings or ex-dividend week: `1.85x`
- **Asymmetric LONG/SHORT log barriers:**
  - `scale = sigma_gap * sqrt(0.5)` (variance normalization for `nu = 4`, where `Var(t_4) = 2`)
  - `LONG`: `t = -ln(1 - d_liq_eff) / scale` (`100%` if `d_liq_eff <= 0`, `0%` if `d_liq_eff >= 1`)
  - `SHORT`: `t = ln(1 + d_liq_eff) / scale` (`100%` if `d_liq_eff <= 0`; unbounded upside)
- **Closed-form CDF (`nu=4`):**
  - `CDF_t4(t) = 0.5 + (t / (2 * sqrt(4 + t^2))) * (1 + 2 / (4 + t^2))`
  - `P_gap_liq = clamp(1 - CDF_t4(t), 0, 1)` (strictly positive values below `0.05%` display as `<0.1%`)

### 3. Unified Risk Tier & Model Weekend Limit (`<1%` Gap Liq)

- **Risk Tiers:**
  - **High:** `P_gap_liq >= 10%` OR `L > L_night_max`
  - **Caution:** `2% <= P_gap_liq < 10%` (within overnight cap)
  - **Low:** `P_gap_liq < 2%` (within overnight cap)
- **Model Weekend Limit (`L_safe`, using `t4(0.99) = 3.747` for `<1%` gap liquidation probability):**
  - `LONG`: `d_target = 1 - exp(-3.747 * scale) + max(0, funding_d)`
  - `SHORT`: `d_target = exp(3.747 * scale) - 1 + max(0, funding_d)`
  - `L_safe = max(1.0, min(L_night_max, floor_0.1(1 / (d_target * denom + MM))))`
- **Two Equal, Neutral De-Risking Options:**
  - **Option A (Reduce position):** `delta_Reduce = max(0, Notional - Equity * L_safe)` (New money: `$0`)
  - **Option B (Add margin):** `delta_Add = max(max(0, Notional / L_safe - Equity), max(0, Notional * IM_night - Equity))` (Position size unchanged)

### 4. Deterministic Snapshot-Bound Off-Chain Preview Hash

Every calculation produces a reproducible SHA-256 preview receipt (`0x` + 64 lowercase hex characters) bound to Chain ID `4663` and the parameter snapshot date (`2026-12-18`):

```text
chainId=4663|snapshot=2026-12-18|ticker|venue|direction|capital|leverage|window|vol|pGapLiq|safeLev
```

Because formatting is canonicalized in `src/domain/sha256.ts`, any independent verifier with the same inputs and snapshot reproduces the identical hash byte-for-byte.

---

## Market Parameter Source Table (Snapshot 2026-12-18 KST)

Margin and leverage limits come from public venue documentation, and volatility figures are estimates, both saved on `2026-12-18 KST`. Funding rates are fixed examples saved on the same date. They are not updated and can be far from the live rate.

| Ticker | Arcus IM (Regular / Night) | Arcus MM | Arcus Max Lev (Regular / Night) | Arcus Funding APR (fixed example) | Variational MM | Variational Max Lev | Variational Funding APR (fixed example) | Annualized Vol (Normal / High) | Notes |
|---|---|---|---|---|---|---|---|---|---|
| `NVDA` | 5.0% / 7.5% | 3.33% | 20x / 13.3x | 35% to 49% (mid 42%) | 2.50% | 20x Fixed Mode | 20.2% | 48% / 115% | Supported on Arcus & Variational |
| `MU` | 10.0% / 15.0% | 6.67% | 10x / 6.67x | ~30% | 2.50% | 20x Fixed Mode | 0% | 83% / 121% | Supported on Arcus & Variational |
| `AVGO` | 10.0% / 15.0% | 6.67% | 10x / 6.67x | 71.6% | 2.50% | 20x Fixed Mode | 0% | 55% / 95% | Supported on Arcus & Variational |
| `QQQ` | 4.0% / 6.0% | 2.67% | 25x / 16.7x | 33.6% | N/A | N/A | N/A | 22% / 40% | Available on Arcus only |
| `SOXL` | N/A | N/A | N/A | N/A | 2.50% | 20x Fixed Mode | 10.29% | 174% / 317% | Available on Variational only; 3-stock 3x upper-bound vol proxy |

---

## Stage 1 Roadmap (Robinhood Chain 4663 + Arbitrum Stylus)

Stage 0 ships the deterministic client-side risk model, venue parameter matrix, and shareable PNG cards with zero external runtime dependencies. Stage 1 would extend the exact canonical receipt schema onto Arbitrum Orbit / Robinhood Chain infrastructure:

1. **Robinhood Chain (4663) Lightweight Attestation Contract:**
   - Minimal Solidity registry contract accepting canonical `bytes32` risk-check receipt hashes, parameter snapshot version, and timestamp so vaults, frontends, or risk keepers can anchor pre-weekend risk disclosures on Chain 4663 with minimal calldata.
   - Backward-compatible with Stage 0 canonical payload formatting (`chainId=4663|snapshot=...|...`).
2. **Arbitrum Stylus (Rust) Corporate-Action & Gap Risk Oracle Verifier:**
   - Port the closed-form Student-t (`nu=4`) tail check and log-barrier math from `src/domain/calculator.ts` into fixed-point Rust compiled to WASM via Arbitrum Stylus for cheap, deterministic execution.
   - Add signed corporate-action feed verification (dividend ex-dates, stock splits, symbol halts, and reduce-only windows) so RWA perpetual protocols and risk managers can enforce pre-weekend guardrails directly against live calendar events.
3. **Live Venue & Volatility Feed Adapters:**
   - Replace static snapshot JSON with signed, timestamped parameter feeds for funding APR, margin tiers, and realized/implied volatility regimes while keeping deterministic replayability.

---

## Honest Scope & Limitations (Stage 0)

To give grant judges an accurate picture of what exists today versus what is planned:

- **Off-chain preview hash only:** Stage 0 computes deterministic SHA-256 hashes locally in the browser. No smart contracts are deployed yet, and no transactions are broadcast to Robinhood Chain 4663 or Arbitrum.
- **Public documentation snapshot (`2026-12-18 KST`):** Margin schedules and funding rates are static numbers, not live venue APIs or oracle feeds.
- **No corporate-action check:** Dividends and stock splits are not checked.
- **Normal weekends only:** Market holidays and early closes are not included.
- **SOXL volatility proxy:** `SOXL` volatility (`174%` normal / `317%` high) uses an explicit 3-stock 3x upper-bound proxy and is labeled as an estimate in the UI.
- **No wallet connection or trade execution:** StockPerp Desk is strictly a read-only risk calculation and disclosure tool. It never requests private keys, signatures, or wallet connections.
- **Model assumptions:** Student-t (`nu=4`) captures fat tails better than Normal models, but actual equity gaps around unexpected geopolitical shocks or unscheduled halts can still exceed parametric tail estimates.

---

## Local Development & Verification

```bash
npm install
npm test        # Runs vitest suite (24/24 PASS)
npm run dev     # Starts local Vite dev server
npm run build   # Strict tsc -b + Vite production bundle
npm run preview # Serves production build locally
```

## Disclaimer

Snapshot 2026-12-18 KST. Fixed example funding rates. Normal weekends only. Model estimate only. Not financial advice.

## License

MIT. See [LICENSE](./LICENSE).
