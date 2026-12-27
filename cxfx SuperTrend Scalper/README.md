# cxfx Supertrend Scalper

A Pravex Script v1 (`pine = true`) overlay indicator that combines a 6-level **Tillson T3** ribbon with **Heikin-Ashi / Heikin-Ashi Better (HAB)** source options and **AMA / Kaufman / T3** smoothing, plotting trend fills, optional bar coloring, and `Buy` / `Sell` crossover signals.

![cxfx Supertrend Scalper](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx%20SuperTrend%20Scalper/pravex_SuperTrend_Scalper.PNG?raw=1)

## Features

- **Multi-Level T3 Ribbon:** Computes six T3 levels (`lev0`–`lev5`) with gradient fills between adjacent bands and customizable uptrend (`#16b6e7` default) / downtrend (`#bc2ed8` default) colors and transparencies.
- **Flexible Source & HAB Engine:** Supports standard OHLC/derived sources, Heikin-Ashi (`HA *`), and smoothed Heikin-Ashi Better (`HAB *`) series.
- **Adaptive Smoothing Options:** Includes `kama_smooth` and `t3_smooth` helpers for `AMA`, `Kaufman`, and `T3` calculation modes.
- **Signals & Bar Coloring:** Optional bar coloring (`paint(...)`), `Buy` / `Sell` chart markers on `crossUp(lev0, lev5)` and `crossDown(lev0, lev5)`, and alert triggers.

## How to Install

1. Open **Pravex** and load any chart.
2. Open the **Script Editor** panel.
3. Click **New** / **Create indicator**.
4. Copy or upload [`cxfx Supertrend Scalper.js`](https://github.com/knysnafx/Pravex-Scripts/blob/main/cxfx%20SuperTrend%20Scalper/cxfx%20Supertrend%20Scalper.js) into the editor.
5. Click **Save** and name it `cxfx Supertrend Scalper`.
6. Click **Add to chart**.

## Configuration Options

| Setting | Default | Description |
| :--- | :--- | :--- |
| **Heikin-Ashi Better Calculation Type** | `Kaufman` | Smoothing engine used for HAB series (`AMA`, `T3`, `Kaufman`). |
| **Source** | `Close` | Price, Heikin-Ashi, or HAB source fed into the T3 calculation. |
| **AMA Fast / Slow Length** | `2` / `30` | Fast and slow lookbacks for AMA mode (and T3 period derivation). |
| **Kaufman Fast / Slow Length** | `10` / `30` | Fast and slow lookbacks for Kaufman smoothing. |
| **Period** | `5` | Main T3 lookback period (`min = 1`). |
| **Hot** | `0.7` | T3 volume/hot factor (`0`–`1`, step `0.01`). |
| **T3 Calculation Type** | `T3 New` | Selects `T3 Original` or `T3 New` alpha formula. |
| **Show T3 Trend** | `true` | Toggles visibility of the 6-level ribbon, fills, and signals. |
| **Color Bars?** | `false` | Colors chart candles using the active T3 trend state. |
| **Show Signals?** | `true` | Toggles `Buy` and `Sell` markers on `lev0` / `lev5` crosses. |
| **Uptrend / Downtrend Ribbon Color** | `#16b6e7` / `#bc2ed8` | Base colors for bullish and bearish ribbon states. |
| **Ribbon Base / Line Transparency** | `50` / `50` | Controls fill and line opacity (`0` = opaque, `100` = invisible). |

## Alerts Setup

Configure alerts in Pravex's alert manager using the script's signal conditions:
1. **Long Alert:** Fires on `goLong` (`crossUp(lev0, lev5)`) with `T3 Striped [Loxx]: Long`.
2. **Short Alert:** Fires on `goShort` (`crossDown(lev0, lev5)`) with `T3 Striped [Loxx]: Short`.

## Notes

- Converted for **Pravex Script v1** (`pine = true`) and placed in `cxfx SuperTrend Scalper/`.
- Verify `heikin()`, `opacity()`, `paint()`, and `alert()` behavior in your Pravex build after saving.

## License

Feel free to use, modify, and share with attribution.
