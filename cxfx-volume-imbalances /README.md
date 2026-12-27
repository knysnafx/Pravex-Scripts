# cxfx Volume Imbalances

A Pravex Script v1 (`pine = true`) overlay indicator that automatically detects and tracks **Bullish** (`open > close[1]`) and **Bearish** (`open < close[1]`) Volume Imbalances (VIs), extends unmitigated zones forward in real time, and optionally retains mitigated zones with faded styling.

![cxfx Volume Imbalances](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<IMAGE_NAME>.PNG?raw=1)

## Features

- **Volume Imbalance Detection:** Identifies opening price gaps between consecutive candles (`open > close[1]` for Bullish VI, `open < close[1]` for Bearish VI) and plots highlighted zone boxes from `index - 1`.
- **Live Mitigation Tracking:** Continuously extends active zones (`index + 2`) until filled (`low <= bot` for Bullish VI, `high >= top` for Bearish VI).
- **Mitigated Zone Handling:** Either removes filled zones automatically (`showMitigated = false`) or locks their right edge at the fill bar with reduced opacity (`25` fill / `65` border) and removes their label.
- **Customizable Tag Labels:** Optional `Bull VI` / `Bear VI` tags positioned with configurable vertical tick clearance (`labelTicks`) and size (`Tiny`, `Small`, `Normal`).
- **Memory Management:** Caps the active tracked list at `400` zones, automatically pruning the oldest box and label to keep charts fast.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`<SCRIPT_NAME>.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/<FOLDER_NAME>/<SCRIPT_NAME>.js) into the editor.
5. Click **Save** and name it `cxfx Volume Imbalances`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Show Rebalanced / Mitigated VIs** | `false` | `true` keeps filled VIs on the chart faded; `false` removes them when mitigated. |
| **Show Labels** | `true` | Toggles `Bull VI` / `Bear VI` tag labels on active zones. |
| **Vertical Clearance (Ticks)** | `15` | Vertical offset (`0`–`500` ticks) separating the label from the zone edge. |
| **Bullish VI Fill / Border** | `#15ff00` / `#15ff00` | Fill and border colors for bullish volume imbalances. |
| **Bearish VI Fill / Border** | `#ff00cc` / `#ff00cc` | Fill and border colors for bearish volume imbalances. |
| **Label Size** | `Small` | Tag size (`Tiny`, `Small`, `Normal`). |

## Alerts Setup

This script focuses on visual chart structure and does not declare `alert()` triggers. If you want notifications in Pravex, configure price-level alerts manually in Pravex's alert manager at active `Bull VI` / `Bear VI` boundaries.

## Notes

- Converted for **Pravex Script v1** (`pine = true`).
- Replace `<FOLDER_NAME>`, `<SCRIPT_NAME>.js`, and `<IMAGE_NAME>.PNG` with your exact GitHub repository paths once uploaded.
- Original Pine Script® code is subject to the terms of the [Mozilla Public License 2.0](https://mozilla.org/MPL/2.0/).

## License

Subject to the **Mozilla Public License 2.0**. Feel free to use, modify, and share with attribution.
