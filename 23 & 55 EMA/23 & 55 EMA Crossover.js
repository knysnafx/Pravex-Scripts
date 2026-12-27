// Pravex script v1
indicator("23 & 55 EMA Close Signals", overlay=true, pine = true)

// --- Inputs ---
fastLen = input.int(23, name="Fast EMA Length", min=1)
slowLen = input.int(55, name="Slow EMA Length", min=1)
requireCloseConfirm = input.bool(true, name="Require Close Beyond Both EMAs")

// --- Calculate EMAs ---
ema23 = ema(close, fastLen)
ema55 = ema(close, slowLen)

// Compute crosses at global scope (avoids v6 lazy-evaluation issues)
emaCrossUp   = crossUp(ema23, ema55)
emaCrossDown = crossDown(ema23, ema55)

// Close confirmation on confirmed (closed) bars
buyCloseOk  = not requireCloseConfirm or (close > ema23 and close > ema55)
sellCloseOk = not requireCloseConfirm or (close < ema23 and close < ema55)

buySignal  = isClosed and emaCrossUp and buyCloseOk
sellSignal = isClosed and emaCrossDown and sellCloseOk

// --- Plot EMAs ---
line(ema23, name="23 EMA", color=#00b0ff, width=2)
line(ema55, name="55 EMA", color=#ff9800, width=2)

// --- Plot Buy & Sell Markers on Chart ---
mark(buySignal, "BUY", #00c853, shape = 'up', place = 'below', textColor = #00c853, size = 'm', name = "Buy Signal")

mark(sellSignal, "SELL", #ff1744, shape = 'down', place = 'above', textColor = #ff1744, size = 'm', name = "Sell Signal")

// --- Alerts ---
alert(buySignal, "BUY signal on {{ticker}} ({{interval}}) at close {{close}} — 23 EMA crossed above 55 EMA.", name = "23/55 EMA Buy (Close)")
alert(sellSignal, "SELL signal on {{ticker}} ({{interval}}) at close {{close}} — 23 EMA crossed below 55 EMA.", name = "23/55 EMA Sell (Close)")

if buySignal
    alert("BUY {{ticker}} (" + timeframe + ") at close " + text(close))

if sellSignal
    alert("SELL {{ticker}} (" + timeframe + ") at close " + text(close))
