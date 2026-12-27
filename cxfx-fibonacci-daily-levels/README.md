# cxfx Fibonacci & Daily Levels

A Pravex Script v1 (`pine = true`) overlay indicator that combines **session-aware daily levels** (`PDH`, `PDL`, `DH`, `50% DH-DL`, `DL`), **Fibonacci / OTE swing boxes** (`0.62`, `0.705`, `0.785`), and **Fair Value Gap (FVG) / opposite-polarity overlap significance zones** on the chart.

![cxfx Fibonacci & Daily Levels](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-fibonacci-daily-levels/Pravex_cxfx%20Fibonacci%20%26%20Daily%20Levels.PNG?raw=1)

## Features

- **Session Timezone Switching:** Calculates daily session highs/lows and previous-day levels in either **SAST** (`Africa/Johannesburg`) or **NY** (`America/New_York`).
- **Fibonacci & OTE Box Engine:** Supports **Auto Swing** highs/lows or **Manual Anchors**, with optional range box, dashed diagonal, and shaded `0.62–0.785` OTE zone plus key retracement labels.
- **Daily Levels Overlay:** Draws right-to-left segments and right-aligned price labels for `PDH`, `PDL`, `DH`, `50% DH-DL`, and `DL`.
- **FVG & Overlap Significance Zones:** Tracks historical bars on confirmed closes (`isClosed`), renders bullish/bearish FVG boxes with optional `H:` / `L:` tags on unmitigated gaps, and highlights opposite-polarity overlap zones with padding.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`cxfx-fibonacci-daily-levels.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-fibonacci-daily-levels/cxfx-fibonacci-daily-levels.js) into the editor.
5. Click **Save** and name it `cxfx Fibonacci & Daily Levels`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Active Timezone** | `SAST` | Session timezone used for daily boundaries (`SAST` or `NY`). |
| **Show Fib / OTE Box & Levels** | `true` | Toggles the Fibonacci swing box, retracement lines, and labels. |
| **Fib Anchor Mode** | `Auto Swing` | Switches between `Auto Swing` detection and `Manual Anchors`. |
| **Auto Swing Lookback Bars** | `25` | Lookback window (`2`–`200`) for automatic swing high/low anchors. |
| **Manual Low / High / Span Bars** | `3570.54` / `3778.13` / `40` | Manual anchor prices (`1.0` low, `0.0` high) and left bar span. |
| **Show Dashed Diagonal Line** | `true` | Draws the swing anchor diagonal inside the Fib setup. |
| **Show Shaded Range Box** | `true` | Shades the full swing range between `fibHigh` and `fibLow`. |
| **Show OTE Zone Fill (0.62 - 0.785)** | `true` | Highlights the `0.62`–`0.785` Optimal Trade Entry band. |
| **Show PDH / PDL / DH / 50% / DL** | `true` | Individual toggles for prior-day and current-day session levels. |
| **Daily Line Length / Offsets** | `45` / `2` / `2` | Right-to-left segment length, right-edge offset, and label offset in bars. |
| **Enable FVG & Overlap Zones** | `true` | Enables FVG detection, mitigation tracking, and overlap boxes. |
| **FVG Lookback Days** | `14` | Historical lookback window (`1`–`365` days) for FVG scanning. |
| **Show High & Bottom on Unmitigated FVGs** | `true` | Displays `H:` and `L:` tag labels on active FVGs. |
| **Bullish / Bearish FVG Colors** | `#2196F3` / `red` | Border and faded fill colors for bullish and bearish FVGs. |
| **Overlap Significance Box** | `yellow` / `2` / `20` | Color, border width (`1`–`5`), and tick padding (`0`–`5000`) for overlap zones. |
| **Daily Line / Text Styling** | `yellow` / `2` / `#363A45` | Color, pixel width, and label color for daily level lines. |

## Alerts Setup

This script focuses on visual chart structure and does not declare `alert()` triggers. If you want notifications in Pravex, configure price-level or proximity alerts manually in Pravex's alert manager on your key `PDH`/`PDL`, `DH`/`DL`, or OTE levels.

## Notes

- Converted for **Pravex Script v1** (`pine = true`, `© shamleytitus`) inside `cxfx-fibonacci-daily-levels/`.
- Historical FVG buffers accumulate on confirmed bar closes (`isClosed`), so newly added charts may need a few closed bars before full lookback overlap boxes populate.

## License

Feel free to use, modify, and share with attribution.
