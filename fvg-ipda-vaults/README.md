# cxfx FVG & IPDA 20/40/60 Vaults

A Pravex Script v1 (`pine = true`, short name `FVG & IPDA 20/40/60 Vaults`) overlay indicator that combines **dynamic Fair Value Gap (FVG) scanning and overlap zones**, **IPDA 20/40/60-day institutional data ranges**, and an explicit **00:00 SAST / NY Daily Opening Price** anchor.

![cxfx FVG & IPDA 20/40/60 Vaults](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<IMAGE_NAME>.PNG?raw=1)

## Features

- **Fair Value Gap Scanner & Partial Shrinking:** Detects bullish (`low > high[2]`) and bearish (`high < low[2]`) FVGs on confirmed closed bars (`isClosed`) within a configurable lookback window (`1`–`60` days). Partially filled gaps shrink dynamically in real time until fully mitigated (`close` through the far boundary or gap reduced to `<= tick`), at which point their fill and labels clear cleanly.
- **FVG 50% Midline & Directional Labels:** Optional dotted midline plus configurable `H:`, `M:`, and `L:` labels (defaults to `H:` on bullish FVGs and `L:` on bearish FVGs, with force-override toggles).
- **FVG Overlap Zones:** Highlights intersecting unmitigated FVGs with customizable border color, width, optional fill, and a same-direction-only filter.
- **IPDA 20 / 40 / 60 Data Ranges:** Pulls closed daily highs, lows, and midpoints (`EQ`) using `tf('1D', ..., forming = true)` indexed at `[1]` to avoid intraday repainting, plotting extended horizontal levels with collision-avoiding labels lifted above each line.
- **Daily Opening Price Anchor:** Tracks the `00:00 SAST (UTC+2)` or `00:00 New York` opening price (`SAST DO:` / `NY DO:`) with a customizable solid line and right-side label extended past the current bar.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`<SCRIPT_NAME>.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<SCRIPT_NAME>.js) into the editor.
5. Click **Save** and name it `cxfx FVG & IPDA 20/40/60 Vaults`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Timezone Focus** | `SAST (UTC+2)` | Timezone used for IPDA timestamps (`SAST (UTC+2)`, `New York (America/New_York)`, `Exchange / Chart`). |
| **Label Text Size** | `Normal` | Global label size (`Tiny`, `Small`, `Normal`, `Large`). |
| **Enable Fair Value Gaps** | `true` | Toggles FVG scanning, boxes, midlines, labels, and overlap checks. |
| **FVG Scan History Days** | `14` | Lookback window (`1`–`60` days) for active and historical FVGs. |
| **Bullish / Bearish FVG Border** | `#2196F3` / `red` | Border, midline, and label colors for bullish and bearish FVGs. |
| **Bullish / Bearish FVG Fill** | `fade(#2196F3, 15)` / `fade(red, 15)` | Unmitigated fill colors for bullish and bearish gaps. |
| **Show FVG 50% Midline** | `true` | Draws a dotted midpoint line across each FVG. |
| **Force Show FVG High / Mid / Low Label** | `false` / `false` / `false` | Overrides directional defaults to force-display `H:`, `M:`, or `L:` labels. |
| **Enable FVG Overlap Zones** | `true` | Draws boxes around overlapping unmitigated FVGs. |
| **Overlap Same-Direction FVGs Only** | `false` | `true` restricts overlaps to matching bullish/bearish polarity. |
| **Overlap Zone Border / Width / Fill** | `yellow` / `2` / `false` | Styling for overlap boxes (`width` `1`–`5`, optional `opacity(..., 18)` fill). |
| **Enable IPDA 20/40/60 Ranges** | `true` | Toggles the 20-day (custom), 40-day, and 60-day vault levels (`H`, `L`, `EQ`). |
| **IPDA Vault 1 Period (Days)** | `20` | Lookback period (`5`–`100` days) for the first IPDA vault. |
| **IPDA Vault Line & Label Color** | `rgb(165, 42, 42)` | Brown color used for IPDA lines and lifted timestamped labels. |
| **Enable Daily Opening Price** | `true` | Toggles the daily open line and label (`SAST DO:` / `NY DO:`). |
| **Daily Open Reset** | `00:00 SAST (UTC+2)` | Reset midnight reference (`00:00 SAST (UTC+2)` or `00:00 New York`). |
| **Daily Open Line Color / Width / Ext** | `#9C27B0` / `2` / `2` | Line/label color, pixel width (`1`–`5`), and bars extended past the current candle (`0`–`20`). |

## Alerts Setup

This script focuses on visual institutional structure and does not declare `alert()` triggers. If you want notifications in Pravex, configure price-level alerts manually in Pravex's alert manager on your active `DO`, `20/40/60` vault, or unmitigated FVG boundaries.

## Notes

- Converted for **Pravex Script v1** (`pine = true`).
- Replace `<FOLDER_NAME>`, `<SCRIPT_NAME>.js`, and `<IMAGE_NAME>.PNG` with your exact GitHub repository paths once uploaded.
- IPDA vaults pull closed daily values (`[1]`) to prevent intraday repainting; labels automatically stack vertically when prices cluster closely together.

## License

Feel free to use, modify, and share with attribution.
