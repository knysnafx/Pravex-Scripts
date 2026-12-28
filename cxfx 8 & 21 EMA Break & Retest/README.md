# cxfx 8/21 EMA Break & Retest

A **Pravex Script v1** (`pine = true`) trend-continuation and session-level indicator that combines an **8/21 EMA cloud** with **non-repainting daily, premarket, and session key levels** (Asia, London, NY, PDH/PDL, Daily S/R), a **Break → Retest → Resume** state machine with dynamic SL/TP targets, a live status table, and alerts.

![cxfx 8/21 EMA Break & Retest](./8%2621%20EMA_TV.PRAV.PNG)

## Features

- **8/21 EMA Cloud & Cross Signals:** Plots Fast (8) and Slow (21) EMAs with cloud shading, persistent cross-state tracking, and timestamped `Buy` / `Sell` labels on confirmed cloud flips (`isClosed`).
- **Daily, Premarket & Session Levels:** Tracks non-repainting prior-day High/Low (`PDH`/`PDL`), daily pivot support/resistance, premarket High/Low, and **Asia** (with box, midline/EQ, and centered label), **London**, and **NY** session ranges in `SAST (UTC+2)` or `New York (America/New_York)`.
- **Break → Retest → Resume State Machine:** Arms long/short setups when price breaks a key level aligned with the 8/21 EMA, validates a retest within an ATR tolerance band, and triggers entries on resumption (with optional trade-window gating).
- **Dynamic SL / TP & Toggleable Arrows:** Plots latest Stop Loss and Take Profit lines/labels (targeting the next key level with a `2R` fallback), plus optional Break & Retest entry arrows (off by default).
- **Live Status Table & Alerts:** Top-right 2×3 table showing `EMA Bias`, `Cloud State`, and `Setup`, paired with 4 named `alert()` hooks and confirmed-bar alert messages.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the script editor and create a new indicator.
3. Copy the contents of [`cxfx 8 & 21 EMA Break & Retest.js`](./cxfx%208%20%26%2021%20EMA%20Break%20%26%20Retest.js) and paste it into the editor, replacing any existing code.
4. Save it as `cxfx 8/21 EMA Break & Retest` and add it to the chart.

## Configuration Options

| Group | Setting | Default | Description |
| :--- | :--- | :--- | :--- |
| **8 / 21 EMA** | Fast / Slow EMA | `8` / `21` | EMA lengths (`1–200` and `1–500`). |
| | Show 8/21 EMA Lines / Cloud | `true` / `true` | Toggle EMA lines and directional cloud fill. |
| | Show BUY/SELL Signals | `true` | Display confirmed cloud-flip labels with timestamp. |
| | Show Break & Retest Arrows | `false` | Toggle B&R entry arrows. |
| **Key Levels** | Yesterday High / Low | `true` | Plot prior-day `PDH` and `PDL` via `tf('1D', ..., live = true)`. |
| | Show Level Price Labels | `true` | Display right-side labels for key levels. |
| | Premarket High / Low | `true` | Track premarket range highs and lows. |
| | Daily S/R Pivots | `true` | Track daily pivot highs/lows (lookback `1–20`, default `3`). |
| | Plot Levels Only For Current Trading Day | `true` | Reset intraday segments and handles at each new day boundary. |
| **Session Clock & Ranges (SAST / NY)** | Clock Reference | `SAST` | `SAST` (`UTC+2`) or `NY` (`America/New_York`). |
| | Premarket Window | `1100-1525` | Session window in `HHMM-HHMM`. |
| | Asia / London / NY High & Low | `true` | Toggle session ranges (`0100-0900`, `0900-1500`, `1500-2200`). |
| | Active Trade Window / Gate | `0500-2300` / `false` | Restrict B&R triggers to the active session window when enabled. |
| **Break & Retest Rules** | ATR Length | `14` | ATR lookback for tolerance and stop buffer. |
| | Retest Zone Tolerance (x ATR) | `0.35` | Allowed retest band around the broken level (`0.05–2.0`). |
| | Stop Buffer Beyond Retest (x ATR) | `0.25` | Extra stop distance past the retest extreme (`0.0–2.0`). |
| | Show Latest SL / TP Lines | `true` | Draw SL/TP segments and price labels on new B&R signals. |

## Alerts Setup

Four named `alert()` conditions are built in:
- **8/21 Cloud Cross BUY**
- **8/21 Cloud Cross SELL**
- **8/21 Break & Retest Long**
- **8/21 Break & Retest Short**

## Notes

- Built for **Pravex Script v1** (`overlay = true`, `short = "8 & 21 EMA"`, `pine = true`).
- If you embed the image or script from outside this folder (e.g., in the root `README.md`), use the full URLs:
  - Image: `https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx%208%20%26%2021%20EMA%20Break%20%26%20Retest/8%2621%20EMA_TV.PRAV.PNG?raw=true`
  - Script: `https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx%208%20%26%2021%20EMA%20Break%20%26%20Retest/cxfx%208%20%26%2021%20EMA%20Break%20%26%20Retest.js`

## License

Add your preferred license note here (or match the repository's license policy).
