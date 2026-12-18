# StockPerp Desk (Stage 0)

Weekend gap liquidation risk calculator, RWA corporate-action proof receipt preview, and dark PNG share card exporter for stock perpetuals targeting Robinhood Chain (Chain ID 4663), Arcus, and Variational.

- Live app: https://crypto-mma.github.io/stockperp-desk/
- Repository: https://github.com/crypto-mma/stockperp-desk
- No wallet connection required.
- Zero external CDN assets (bundled Pretendard Variable + JetBrains Mono + inline SVG icons).
- Bilingual UI (EN default + 1-click KO with KST sub-labels) and URL query sync.
- Deterministic off-chain SHA-256 preview hash (`0x` + 64 hex) over canonical Chain 4663 receipt fields.

## Market Parameter Source Table (Snapshot 2026-12-18 KST)

All venue parameters come from public venue documentation and daily volatility models snapshotted on 2026-12-18 KST.

| Ticker | Arcus IM (Regular / Night) | Arcus MM | Arcus Max Lev (Regular / Night) | Arcus Funding APR | Variational MM | Variational Max Lev | Variational Funding APR | Annualized Vol (Normal / High) | Notes |
|---|---|---|---|---|---|---|---|---|---|
| `NVDA` | 5.0% / 7.5% | 3.33% | 20x / 13.3x | 35% to 49% (mid 42%) | 2.50% | 20x Fixed Mode | 20.2% | 48% / 115% | Supported on Arcus & Variational |
| `MU` | 10.0% / 15.0% | 6.67% | 10x / 6.67x | ~30% | 2.50% | 20x Fixed Mode | 0% | 83% / 121% | Supported on Arcus & Variational |
| `AVGO` | 10.0% / 15.0% | 6.67% | 10x / 6.67x | 71.6% | 2.50% | 20x Fixed Mode | 0% | 55% / 95% | Supported on Arcus & Variational |
| `QQQ` | 4.0% / 6.0% | 2.67% | 25x / 16.7x | 33.6% | N/A | N/A | N/A | 22% / 40% | Available on Arcus only |
| `SOXL` | N/A | N/A | N/A | N/A | 2.50% | 20x Fixed Mode | 10.29% | 174% / 317% | Available on Variational only; 3-stock 3x upper-bound vol proxy |

## Model Summary (Fable 5.2)

- **Liquidation price move (`d_liq`)**:
  - LONG: `(1 / L - MM) / (1 - MM)`
  - SHORT: `(1 / L - MM) / (1 + MM)`
- **64h Weekend Funding Carry** (distinguished from the 65.5h Friday 16:00 ET to Monday 09:30 ET market-close span):
  - `signed = LONG ? apr : -apr`
  - `cost = Notional * signed * (64 / 8760)`
  - `funding_d = (signed * (64 / 8760)) / (LONG ? (1 - MM) : (1 + MM))`
  - `d_liq_eff = max(0, d_liq - funding_d)`
- **Weekend Gap Volatility (`sigma_gap`)**:
  - `sigma_gap = (sigma_ann / sqrt(252)) * sqrt(1.6) * k_event`
  - `k_event`: Regular weekend `1.0`, FOMC/CPI week `1.45`, Earnings or ex-dividend week `1.85`
- **Student-t (`df = 4`) Gap Liquidation Probability**:
  - `scale = sigma_gap * sqrt(0.5)`
  - LONG: `t = -ln(1 - d_liq_eff) / scale` (returns 100% when `d_liq_eff` is zero or negative, 0% when `d_liq_eff` is at least 1)
  - SHORT: `t = ln(1 + d_liq_eff) / scale` (returns 100% when `d_liq_eff` is zero or negative; no upper cap since rallies can exceed 100%)
  - `CDF_t4(t) = 0.5 + (t / (2 * sqrt(4 + t^2))) * (1 + 2 / (4 + t^2))`
  - `P_gap_liq = clamp(1 - CDF_t4(t), 0, 1)` (values strictly between 0 and 0.05% display as `<0.1%`)
- **Unified Risk Tier**:
  - **High**: `P_gap_liq` at least 10% OR `L` above overnight max leverage
  - **Caution**: `P_gap_liq` from 2% up to 10% (within overnight max leverage)
  - **Low**: `P_gap_liq` below 2% and within overnight max leverage
- **Model Weekend Limit (`t4(0.99) = 3.747`)**:
  - LONG: `d_target = 1 - exp(-3.747 * scale) + max(0, funding_d)`
  - SHORT: `d_target = exp(3.747 * scale) - 1 + max(0, funding_d)`
  - `L_safe = max(1.0, min(L_night_max, floor_0.1(1 / (d_target * (LONG ? (1 - MM) : (1 + MM)) + MM))))`
  - `delta_Reduce = max(0, Notional - Equity * L_safe)`
  - `delta_Add = max(max(0, Notional / L_safe - Equity), max(0, Notional * IM_night - Equity))`
- **Preview Proof Receipt Hash**:
  - Deterministic SHA-256 (`0x` + 64 hex) over `chainId=4663|snapshot=2026-12-18|ticker|venue|direction|capital|leverage|window|vol|pGapLiq|safeLev`.
  - Off-chain SHA-256 preview hash only. Robinhood Chain 4663 attestation is planned for Stage 1.

## Local Development

```bash
npm install
npm test
npm run dev
npm run build
```

## Disclaimer

Snapshot 2026-12-18 KST. Public venue docs. Model estimate only. Not financial advice.

## License

MIT. See [LICENSE](./LICENSE).
