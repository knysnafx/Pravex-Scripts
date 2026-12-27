# 23 & 55 EMA Crossover Signals

A clean, non-repainting Pravex Script v1 indicator (`pine = true`) converted from Pine Script™ v6 that plots the **23 EMA** and **55 EMA**, marks **confirmed closed-bar** crossovers with `BUY` / `SELL` signals, and optionally requires the candle to close beyond both moving averages for added confirmation.

![23 & 55 EMA Close Signals](https://github.com/knysnafx/Pravex-Scripts/blob/main/23%20%26%2055%20EMA/Pravex%20-%2023%20%26%2055%20EMA.PNG?raw=1)

## Features

- **Dual EMA Crossover Engine:** Plots the customizable fast (`23 EMA`, cyan `#00b0ff`) and slow (`55 EMA`, orange `#ff9800`) exponential moving averages.
- **Close Confirmation Filter:** Optional toggle requiring price to close strictly above both EMAs for a `BUY` signal and strictly below both EMAs for a `SELL` signal.
- **Non-Repainting Closed-Bar Logic:** Evaluates crossovers at global scope (avoiding lazy-evaluation issues) and fires signals strictly on confirmed closed bars (`isClosed`).
- **Chart Markers:** Plots green upward markers (`BUY`) below the bar and red downward markers (`SELL`) above the bar.
- **Alerts:** Includes named alert definitions for Buy and Sell crossovers plus dynamic `alert()` messages on confirmed signals.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Upload or paste the contents of [`23 & 55 EMA Crossover.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/23%20%26%2055%20EMA/23%20%26%2055%20EMA%20Crossover.js) into the editor.
5. Click **Save** and name it `23 & 55 EMA Close Signals`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Fast EMA Length** | `23` | Lookback period for the fast exponential moving average (min `1`). |
| **Slow EMA Length** | `55` | Lookback period for the slow exponential moving average (min `1`). |
| **Require Close Beyond Both EMAs** | `true` | `true` requires the candle close to be above both EMAs (Buy) or below both (Sell). |

## Alerts Setup

You can configure alerts in two ways on **closed bars only**:
1. **Named Alert Conditions:** Select `23/55 EMA Buy (Close)` or `23/55 EMA Sell (Close)` in Pravex's alert manager.
2. **Dynamic Alerts:** Enable conditional alert triggers to receive messages like:
   ```text
   BUY EURUSD (15) at close 1.08450
