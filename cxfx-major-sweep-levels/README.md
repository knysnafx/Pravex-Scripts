# cxfx Major Sweep Levels

A Pravex Script v1 (`pine = true`) overlay indicator that tracks key liquidity levels — **Previous Day High/Low (`PDH`/`PDL`)** and **Asia, London, and New York session highs/lows** — marks **confirmed or wick-based liquidity sweeps (`SWP`)**, and fires granular per-level and dynamic alerts.

![cxfx Major Sweep Levels](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-major-sweep-levels/pravexMajor_Sweep_Levels.PNG?raw=1)

## Features

- **Multi-Session Key Levels:** Automatically plots and extends `PDH`/`PDL` (solid), **Asia** `AS HI`/`AS LO` (dashed), **London** `LO HI`/`LO LO` (dotted), and **New York** `NY HI`/`NY LO` (solid) intraday levels.
- **Timezone & Session Control:** Supports `SAST (UTC+2)`, `America/New_York`, `UTC`, or any custom timezone string with configurable session windows.
- **Customizable Tag Labels:** Displays level title, optional price (above or below title), and optional triggered time (`HH:mm`), positioned either `Center` or `Right` along each line.
- **Sweep Detection & Markers:** Detects **True Sweeps** (price breaks the level and closes back inside) or immediate **wick breaks**, marking bearish sweeps (`SWP` above bar) and bullish sweeps (`SWP` below bar) once per level per session/day.
- **Granular Alerts:** Provides 10 named alert conditions (individual High/Low levels plus `Any High` / `Any Low`) alongside timestamped dynamic `alert()` messages.

## How to Install

1. Open **Pravex** and load any intraday chart (`timeframeMinutes < 1440` required for session levels and sweep detection).
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`cxfx-major-sweep-levels.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx-major-sweep-levels/cxfx-major-sweep-levels.js) into the editor.
5. Click **Save** and name it `cxfx Major Sweep Levels`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Show PDH / PDL** | `true` | Toggles Previous Day High and Low lines and labels. |
| **Show Asia / London / New York High / Low** | `true` | Individual visibility toggles for each trading session's range. |
| **Show Sweep Markers on Chart** | `true` | Toggles `SWP` chart markers when a liquidity level is swept. |
| **Level Label Position** | `Center` | Aligns level tags to the `Center` or `Right` of each horizontal segment. |
| **Level Label Size** | `Small` | Tag size (`Tiny`, `Small`, `Normal`, `Large`). |
| **Show Price Above/Below Title** | `true` | Displays the level price inside the tag label. |
| **Place Price Above Title** | `true` | Places price on the top line (`true`) or below the title (`false`). |
| **Show Triggered Time in Label** | `true` | Appends the `HH:mm` timestamp (in session timezone) when the high/low formed. |
| **Extend Level Lines Right (bars)** | `2` | Extends active level lines past the current bar (`0`–`50`). |
| **Session Timezone Preset** | `SAST (UTC+2)` | Selects `SAST (UTC+2)`, `America/New_York`, `UTC`, or `Custom`. |
| **Custom Timezone** | `Africa/Johannesburg` | IANA timezone string used when preset is set to `Custom`. |
| **Asia / London / New York Session** | `0000-0800` / `0800-1600` / `1300-2100` | Session windows evaluated in the selected session timezone. |
| **PDH / PDL Color** | `rgb(13, 43, 107)` | Line and label color for Previous Day High/Low (dark navy blue). |
| **Asia / London / New York Colors** | Deep Purple / Royal Blue / Dark Indigo | `rgb(94, 42, 132)`, `rgb(27, 94, 153)`, and `rgb(57, 30, 128)`. |
| **Bearish / Bullish Sweep Marker** | `rgb(112, 26, 117)` / `rgb(15, 76, 129)` | Marker and text colors for High sweeps (bearish) and Low sweeps (bullish). |
| **Level Label Text Color** | `white` | Text color inside level tag labels. |
| **PDH / PDL & Session Line Width** | `2` / `2` | Pixel widths (`1`–`4`) for daily and session level lines. |
| **Alert Timezone** | `""` (blank) | Optional timezone override for dynamic alert timestamps (blank = chart TZ). |
| **Enable Sweep Dynamic alert()** | `true` | Enables timestamped dynamic `alert()` messages on sweeps. |
| **Require Close Back Inside Level** | `true` | `true` = True Sweep (close back inside); `false` = immediate wick break. |

## Alerts Setup

You can configure alerts in Pravex's alert manager in two ways:
1. **Named Alert Conditions:** Select any of the 10 built-in triggers:
   - `PDH Swept (Bearish)` / `PDL Swept (Bullish)`
   - `Asia High Swept (Bearish)` / `Asia Low Swept (Bullish)`
   - `London High Swept (Bearish)` / `London Low Swept (Bullish)`
