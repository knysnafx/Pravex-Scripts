# cxfx Neural RCDS v0.9

A Pravex Script v1 (`pine = true`, `© shamleytitus`) overlay indicator combining an **RCDS (RSI-centered Bollinger) oscillator engine**, a **hybrid neural network** driven by macro correlations (`DXY`, `VIX`, `US10Y`, `1H` RCDS, NY open deviation, and range proximity), a **5-layer Fibonacci-smoothed directional cloud**, **dual-tier alternating signals**, and a **multi-timeframe dashboard**.

![cxfx Neural RCDS v0.9](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-neural-rcds-v0-9/pravexNeural_RCDS.PNG?raw=1)

## Features

- **RCDS Oscillator Engine:** Combines RSI (`len_rsi`), RSI SMA (`len_ma`), and RSI Bollinger Bands (`len_bb`, `mult_bb`) with dynamic risk-profile thresholds (`5.0`, `8.5`, `10.0`, `12.5`).
- **Hybrid Neural Network & Macro Drivers:** Normalizes 7 features (`RCDS`, `DXY` ROC, `VIX`, `US10Y` ROC, NY midnight open deviation, 20-bar midpoint proximity, and `1H` RCDS) via Z-scores, weights them with 30-bar Pearson correlations, and propagates through a `tanh` hidden layer to output a `-1.0` to `+1.0` score.
- **NN Directional Cloud & Anchor:** Plots a cascaded Fibonacci EMA ribbon (`3`, `5`, `8`, `13`, `21`) shifted by `atr(14) * nn_output * 1.5`, plus an optional NY Midnight Open anchor line.
- **Dual-Tier Alternating Signals:** Enforces a strict alternating state machine (`master_gate`) so entries flip direction cleanly, upgrading crossovers to `NN BUY` / `NN SELL` when `nn_output` confirms (`> 0.10` / `< -0.10`), or firing standalone `RCDS BUY` / `RCDS SELL` markers.
- **Multi-Timeframe Dashboard:** Displays a **top-right floating action widget** (`BUY NOW` / `SELL NOW` / `WAIT` based on `1m–30m` alignment) and a **bottom-right matrix** covering `1m`, `5m`, `15m`, `30m`, `1h`, `4h`, and `1D` with RCDS score, RSI level, status, and OB/OS bias.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`cxfx-neural-rcds-v0-9.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-neural-rcds-v0-9/cxfx-neural-rcds-v0-9.js) into the editor.
5. Click **Save** and name it `cxfx Neural RCDS v0.9`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Risk Profile** | `Medium Risk (8.5)` | Sets threshold: `High Risk (5)`, `Medium Risk (8.5)`, `Low Risk (10)`, or `Perfect (12.5)`. |
| **RSI Length** | `14` | Lookback period for the core RSI calculation. |
| **SMA Length (of RSI)** | `5` | Signal smoothing length applied to RSI. |
| **BB Length (of RSI)** | `20` | Bollinger Band lookback applied to RSI. |
| **BB StdDev Multiplier** | `2.0` | Standard deviation multiplier for RSI bands. |
| **Show NN Directional Ribbon & Cloud** | `true` | Toggles the 5-line Fibonacci-smoothed NN ribbon and fill. |
| **Show NY Midnight Open Anchor** | `true` | Plots the daily open anchor line in yellow. |
| **Session Timezone** | `SAST (UTC+2)` | Timezone selection (`SAST (UTC+2)` or `NY (UTC-5)`). |
| **US Dollar Index Symbol** | `TVC:DXY` | External symbol feed for DXY correlation feature. |
| **Volatility Index Symbol** | `CBOE:VIX` | External symbol feed for VIX correlation feature. |
| **US 10Y Yield Symbol** | `TVC:US10Y` | External symbol feed for US10Y correlation feature. |
| **Higher Timeframe (HTF)** | `D` | Configured higher timeframe input for RSI bias settings. |
| **Overbought / Oversold Threshold (%)** | `80.0` / `20.0` | Thresholds for `🔴 OB` and `🟢 OS` bias badges in the dashboard. |
| **Show Multi-Timeframe Dashboard** | `true` | Toggles both the top-right action widget and bottom-right matrix. |
| **Dashboard Text Size** | `Small` | Text scale for dashboard tables (`Tiny`, `Small`, `Normal`). |

## Alerts Setup

Configure alerts in Pravex's alert manager using the four built-in signal alerts:
1. **NN Buy Signal:** `[cxfx109] Upgraded NN Buy Signal Triggered!` (`valid_nn_buy`)
2. **NN Sell Signal:** `[cxfx109] Upgraded NN Sell Signal Triggered!` (`valid_nn_sell`)
3. **RCDS Buy Signal:** `[cxfx109] Standalone RCDS Buy Signal Triggered!` (`valid_std_buy`)
4. **RCDS Sell Signal:** `[cxfx109] Standalone RCDS Sell Signal Triggered!` (`valid_std_sell`)

## Notes

- Converted for **Pravex Script v1** (`pine = true`, short name `NNRCDS_0.9`) and placed in `cxfx-neural-rcds-v0-9/`.
- Relies on external `symbol()` requests (`TVC:DXY`, `CBOE:VIX`, `TVC:US10Y`) and live `tf()` requests (`1m`–`1D`); verify that your Pravex data feed maps these tickers cleanly.
- Original Pine Script® code is subject to the terms of the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/).

## License

Subject to the **Mozilla Public License 2.0** (`© shamleytitus`). Feel free to use, modify, and share with attribution.
