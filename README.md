# 23 & 55 EMA Crossover Indicator (Pravex Script v1)

A Pravex indicator script that plots 23-period and 55-period Exponential Moving Averages (EMAs) on the chart and emits confirmed **BUY** / **SELL** crossover signals backed by close-price confirmation and alert triggers.

## Folder Structure

```text
pravex-23-55-ema-close-signals/
├── README.md
└── ema_23_55_close_signals.pravex.js
```

## Indicator Overview

- **Indicator Title:** `23 & 55 EMA Close Signals`
- **Overlay:** `true` (plotted directly on the price chart)
- **Compatibility Mode:** `pine = true` (Pravex script v1)

### Inputs

| Input | Default | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `fastLen` | `23` | `min=1` | Fast EMA lookback period (`Fast EMA Length`). |
| `slowLen` | `55` | `min=1` | Slow EMA lookback period (`Slow EMA Length`). |
| `requireCloseConfirm` | `true` | boolean | When enabled, requires `close` to be beyond both EMAs on signal confirmation. |

### Signal Logic

1. Computes `ema23` and `ema55` from `close`.
2. Evaluates `emaCrossUp = crossUp(ema23, ema55)` and `emaCrossDown = crossDown(ema23, ema55)` at global scope.
3. Applies optional close confirmation:
   - **Buy:** `close > ema23 and close > ema55`
   - **Sell:** `close < ema23 and close < ema55`
4. Triggers `buySignal` / `sellSignal` when `isClosed`, the corresponding cross occurs, and the close condition passes.

### Visuals & Alerts

- **EMA Lines:** `23 EMA` (`#00b0ff`, width `2`) and `55 EMA` (`#ff9800`, width `2`).
- **Markers:** `BUY` upward marker below bar (`#00c853`) and `SELL` downward marker above bar (`#ff1744`).
- **Alerts:** Named alert definitions for Buy and Sell close crossovers, plus conditional `if` alert messages containing ticker, timeframe, and close price.

## Installation / Upload to Pravex

1. Open the Pravex script editor.
2. Upload or paste the contents of `ema_23_55_close_signals.pravex.js`.
3. Verify `overlay=true` and adjust `fastLen`, `slowLen`, or `requireCloseConfirm` in the indicator settings as needed.
4. Save and enable alerts in the Pravex alert manager.

## Notes & Verification Checklist

- Confirm your Pravex runtime supports `isClosed`, `timeframe`, `text(close)`, and both `alert(...)` call signatures in the same script.
- If your editor flags duplicate alert triggers from having both named `alert(...)` calls and `if ... alert(...)` blocks, keep whichever alerting style your Pravex version expects.
