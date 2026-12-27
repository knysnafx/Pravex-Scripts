# RCDS v4

A Pravex Script v1 (`pine = true`, short name `RCDS v4`) overlay indicator that combines an **RSI-centered Bollinger (`RCDS`) oscillator**, **multi-timeframe confluence alignment** (`Pro`, `New`, `Beginner`, and `Manual` trigger modes), **closed-bar `BUY` / `SELL` chart labels**, dual alert triggers, and an optimized **bottom-right multi-timeframe dashboard**.

![RCDS v4](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<IMAGE_NAME>.PNG?raw=1)

## Features

- **Core RCDS Engine:** Computes `RCDS` from RSI (`len_rsi`), RSI SMA (`len_ma`), and RSI Bollinger Bands (`len_bb`, `mult_bb`), applying a `±10.0` band adjustment when RSI moves outside the upper or lower band.
- **Tiered Trigger Modes & Automatic TF Scope:**
  - `Pro`: `±3.5` threshold across **2 TFs (`5m, 15m`)**
  - `New`: `±5.5` threshold across **3 TFs (`5m, 15m, 30m`)**
  - `Beginner`: `±8.5` threshold across **4 TFs (`1m, 5m, 15m, 30m`)**
  - `Manual`: Custom symmetric `±manual_thresh` across **2 TFs (`5m, 15m`)**
- **Confirmed Closed-Bar Signals:** Fires `BUY [<mode>]` (blue tag below bar) and `SELL [<mode>]` (red tag above bar) strictly on fresh alignment transitions at confirmed bar close (`isClosed`).
- **Dual Alerts:** Includes named closed-bar alert hooks (`RCDS MTF Buy (Closed Bar)` / `RCDS MTF Sell (Closed Bar)`) and optional dynamic `alert()` messages with level, TF scope, price, and timestamp.
- **Optimized MTF Dashboard:** Fetches `1m`, `5m`, `15m`, `30m`, `1h`, `4h`, and `1D` values once per timeframe, displaying RCDS score, directional arrow (`▲` / `▼`), status (`🔵 Bull` / `🔴 Bear` / `⚪ Wait`), and a footer summarizing the active trigger level and TF scope.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`<SCRIPT_NAME>.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<SCRIPT_NAME>.js) into the editor.
5. Click **Save** and name it `RCDS v4`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Trigger Mode** | `Pro` | Selects `Pro` (`±3.5`), `New` (`±5.5`), `Beginner` (`±8.5`), or `Manual`. |
| **Manual Threshold (+/-)** | `3.5` | Symmetric threshold (`+` for BUY, `-` for SELL) used in `Manual` mode. |
| **RSI Length** | `14` | Lookback period for the core RSI calculation. |
| **SMA Length (of RSI)** | `5` | Smoothing length applied to RSI. |
| **BB Length (of RSI)** | `20` | Bollinger Band lookback applied to RSI. |
| **BB StdDev Multiplier** | `2.0` | Standard deviation multiplier for the RSI Bollinger Bands. |
| **Enable Dynamic Alerts** | `true` | Sends detailed `alert()` messages including trigger level and TF scope. |
| **Show Multi-Timeframe Dashboard** | `true` | Toggles the bottom-right multi-timeframe dashboard table. |
| **Dashboard Text Size** | `Small` | Text size for dashboard cells (`Tiny`, `Small`, `Normal`). |

## Alerts Setup

You can configure alerts on **closed bars only** in two ways:
1. **Named Alert Conditions:** Select `RCDS MTF Buy (Closed Bar)` or `RCDS MTF Sell (Closed Bar)` in Pravex's alert manager.
2. **Dynamic Alerts:** When `enable_dynamic_alerts` is enabled, fires messages formatted as:
   ```text
   RCDS BUY SIGNAL | EURUSD (15)
   Level: Pro (±3.5)
   Aligned TFs: 2 TFs (5m, 15m) (All Bull > +3.5)
   Price: 1.08450 | Time: 2026-12-27 10:15
