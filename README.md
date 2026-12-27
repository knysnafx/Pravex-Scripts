# Pravex Scripts

A curated collection of TradingView Pine Script™ v6 indicators ported and organized for **Pravex** (`pravex.app`), a browser-based charting platform with built-in custom scripting, intraday replay, and multi-chart workflows.

## About Pravex

Pravex is a lightweight web charting workspace built for traders who want core charting, replay, and custom indicators without heavy paywall friction. Highlights of the platform include:

- **Markets & Chart Types:** Spot metals (such as gold and silver), oil, major indices, forex/crypto pairs, custom timeframes, and second, tick, range, footprint, volume profile, and TPO views.
- **Custom Scripting:** Write and run custom indicators in Pravex Script (JavaScript-style syntax, with Pine-compatibility options in your ported scripts).
- **Workflow & Replay:** Intraday bar replay, multi-chart layouts (up to 16 synced charts), price/indicator alerts, trade journaling, and position-size calculation.
- **Saved Layouts:** Persistent chart setups and indicators across sessions.

> Note: Feature availability, limits, and exact script-editor APIs can evolve—always verify syntax and alert behavior inside your Pravex build.

## Why This Repository Exists

TradingView Pine Script™ v6 indicators do not always paste cleanly into Pravex without adjusting declarations, inputs, cross helpers, plot/marker calls, or alert signatures. This repository maintains:

1. **Pravex-ready ports** of your existing indicators (starting with an 8-script conversion batch).
2. **Side-by-side visual proof** using Pravex chart screenshots so you can spot rendering or signal differences immediately.
3. **Consistent documentation** per indicator so each folder is self-contained.
    ├── README.md
    ├── 23 & 55 EMA Crossover.js
    └── Pravex - 23 & 55 EMA.PNG
