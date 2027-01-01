// Pravex script v1
// Portions adapted from "Kalman Velocity Trend Channel [QuantAlgo]"
// Licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
// https://creativecommons.org/licenses/by-nc-sa/4.0/
// © QuantAlgo

indicator("cxfx 9 & 21 EMA + Kalman Velocity Channel + Liquidity", overlay = true, pine = true)

// ============================================================================
// 1. EMA, LEVEL, SESSION, LIQUIDITY & B&R INPUTS
// ============================================================================
grp_ema = "EMAs (9 / 21 / 33 / 50 / 200)"
fastLen      = input.int(9,    "9 EMA (Fast)",             min = 1, max = 200,  group = grp_ema)
showEma9     = input.bool(true, "Show 9 EMA (Purple)",     group = grp_ema)

slowLen      = input.int(21,   "21 EMA (Slow)",            min = 1, max = 500,  group = grp_ema)
showEma21    = input.bool(true, "Show 21 EMA (Yellow)",    group = grp_ema)

instLen      = input.int(33,   "33 EMA (Institution)",     min = 1, max = 500,  group = grp_ema)
showEma33    = input.bool(true, "Show 33 EMA (Blue)",      group = grp_ema)

midLen       = input.int(50,   "50 EMA",                   min = 1, max = 500,  group = grp_ema)
showEma50    = input.bool(true, "Show 50 EMA (White)",     group = grp_ema)

longLen      = input.int(200,  "200 EMA",                  min = 1, max = 1000, group = grp_ema)
showEma200   = input.bool(true, "Show 200 EMA (Red)",      group = grp_ema)

showEmaFill  = input.bool(true,  "Shade 9/21 EMA Cloud",       group = grp_ema)
showCrossSig = input.bool(true,  "Show BUY/SELL Signals",      group = grp_ema)
showBrArrows = input.bool(false, "Show Break & Retest Arrows", group = grp_ema)

grp_lvl = "Key Levels"
showYdHL      = input.bool(true, "Yesterday High / Low", group = grp_lvl)
showLvlLabels = input.bool(true, "Show Level Price Labels", group = grp_lvl)
showPmHL      = input.bool(true, "Premarket High / Low", group = grp_lvl)
showDailySR   = input.bool(true, "Daily S/R Pivots", group = grp_lvl)
srPivLen      = input.int(3, "Daily Pivot Lookback", min = 1, max = 20, group = grp_lvl)
dayLines      = input.bool(true, "Plot Levels Only For Current Trading Day", group = grp_lvl)

grp_liq = "Liquidity (BSL / SSL — 4H & Daily)"
showLiq        = input.bool(true,  "Show BSL / SSL Liquidity", group = grp_liq)
show4hLiq      = input.bool(true,  "4H Liquidity (Lighter Shade)", group = grp_liq)
showDailyLiq   = input.bool(true,  "Daily Liquidity (Deeper Shade)", group = grp_liq)
liqPivLen      = input.int(3,      "Pivot Strength (Bars)", min = 1, max = 15, group = grp_liq)
liqMaxKeep     = input.int(5,      "Max Levels Kept Per Side/TF", min = 2, max = 15, group = grp_liq)
eqTolAtr       = input.float(0.35, "Equal H/L Tolerance (x ATR)", min = 0.05, max = 2.0, step = 0.05, group = grp_liq)
showEqZones    = input.bool(true,  "Shade Equal H/L Zones", group = grp_liq)
showLiqLabels  = input.bool(true,  "Show BSL/SSL Labels", group = grp_liq)
liqExtendBars  = input.int(25,     "Extend Lines Forward (Bars)", min = 1, max = 200, group = grp_liq)
includeLiqInTP = input.bool(true,  "Include BSL/SSL in TP Targets", group = grp_liq)

grp_sess = "Session Clock & Ranges (SAST / NY)"
tzMode      = input("SAST", "Clock Reference", options = ["SAST", "NY"], group = grp_sess)
pmSession   = input.session("1100-1525", "Premarket Window (HHMM-HHMM)", group = grp_sess)
showAsiaHL  = input.bool(true, "Asia High / Low / EQ", group = grp_sess)
asiaSess    = input.session("0100-0900", "Asia Session (HHMM-HHMM)", group = grp_sess)
showLonHL   = input.bool(true, "London High / Low / EQ", group = grp_sess)
lonSess     = input.session("0900-1500", "London Session (HHMM-HHMM)", group = grp_sess)
showNyHL    = input.bool(true, "NY High / Low / EQ", group = grp_sess)
nySess      = input.session("1500-2200", "NY Session (HHMM-HHMM)", group = grp_sess)
tradeSess   = input.session("0500-2300", "Active Trade Window", group = grp_sess)
useSessGate = input.bool(false, "Only Trigger Inside Trade Window", group = grp_sess)

grp_br = "Break & Retest Rules"
atrLen      = input.int(14, "ATR Length", min = 1, max = 200, group = grp_br)
retestTol   = input.float(0.35, "Retest Zone Tolerance (x ATR)", min = 0.05, max = 2.0, step = 0.05, group = grp_br)
slBufferAtr = input.float(0.25, "Stop Buffer Beyond Retest (x ATR)", min = 0.0, max = 2.0, step = 0.05, group = grp_br)
crossSwing  = input.int(5, "Cross SL Swing Lookback (Bars)", min = 1, max = 50, group = grp_br)
showTargets = input.bool(true, "Show Latest Entry / SL / TP Lines", group = grp_br)

// ============================================================================
// 2. KALMAN VELOCITY TREND CHANNEL INPUTS
// ============================================================================
core_settings    = "════════ Kalman Core Settings ════════"
kalman_settings  = "════════ Kalman Filter Settings ════════"
channel_settings = "════════ Kalman Channel Settings ════════"
visual_settings  = "════════ Kalman Visual Settings ════════"

showKalman       = input.bool(true, "Show Kalman Velocity Trend Channel", group = core_settings)
presetInput      = input("Default", "Preset", options = ["Default", "Fast Response", "Smooth Trend"], group = core_settings)
srcInput         = input.source(hlc3, "Source", group = core_settings)

processInput     = input.float(0.015, "Process Noise (Q)", group = kalman_settings, min = 0.0001, step = 0.005)
measureInput     = input.float(0.8, "Measurement Noise (R)", group = kalman_settings, min = 0.0, step = 0.1)

multInput        = input.float(2.0, "Channel Multiplier", group = channel_settings, min = 0.0, step = 0.1)
lookbackInput    = input.int(34, "Innovation Lookback", group = channel_settings, min = 1, max = 5000)
triggerInput     = input("Close", "Reversal Trigger", options = ["Close", "Wick"], group = channel_settings)

colorPreset      = input("Custom", "Color Preset", options = ["Custom", "Classic", "Aqua", "Cosmic", "Cyber", "Neon"], group = visual_settings)
bullCustomInput  = input.color(#00ffaa, "Bullish Color", group = visual_settings)
bearCustomInput  = input.color(#ff0000, "Bearish Color", group = visual_settings)
fillInput        = input.bool(true, "Show Channel Fill", group = visual_settings)
labelsInput      = input.bool(true, "Show Trend Change Labels", group = visual_settings)
barsInput        = input.bool(true, "Color Bars", group = visual_settings)
barTranspInput   = input.int(0, "Bar Transparency", group = visual_settings, min = 0, max = 100)
bgInput          = input.bool(false, "Color Background", group = visual_settings)
bgTranspInput    = input.int(85, "Background Transparency", group = visual_settings, min = 0, max = 100)

// ============================================================================
// 3. NON-REPAINTING DAILY, SESSION & PREMARKET LEVELS
// ============================================================================
tzStr = tzMode == "SAST" ? "UTC+2" : "America/New_York"

f_daily_hl() =>
    yHigh = tf('1D', high[1], live = true)
    yLow  = tf('1D', low[1], live = true)
    [yHigh, yLow]

f_daily_pivots(plen) =>
    pHigh = tf('1D', pivotHigh(high, plen, plen), live = true)
    pLow  = tf('1D', pivotLow(low, plen, plen), live = true)
    [pHigh, pLow]

[ydHigh, ydLow]     = f_daily_hl()
[dPivHigh, dPivLow] = f_daily_pivots(srPivLen)

drawRecent = isLast or (lastIndex - index <= 500)

dayKey = year(tzStr) * 10000 + month(tzStr) * 100 + day(tzStr)
newDay = na(dayKey[1]) or dayKey != dayKey[1]

keep dayStartBar = index
keep dayYdHigh   = na
keep dayYdLow    = na
keep lastRes     = na
keep lastSup     = na

keep lYdHigh = na
keep lYdLow  = na
keep lPmHigh = na
keep lPmLow  = na
keep lRes    = na
keep lSup    = na

keep lblYdHigh = na
keep lblYdLow  = na

inPm     = session(pmSession, tzStr)
newPmDay = inPm and not inPm[1]

keep pmCurrHigh = na
keep pmCurrLow  = na
keep pmHigh     = na
keep pmLow      = na
keep pmStartBar = index

if newPmDay
    pmCurrHigh = high
    pmCurrLow  = low
    pmStartBar = index
else if inPm
    pmCurrHigh = na(pmCurrHigh) ? high : max(pmCurrHigh, high)
    pmCurrLow  = na(pmCurrLow)  ? low  : min(pmCurrLow, low)
    pmHigh     = pmCurrHigh
    pmLow      = pmCurrLow

inAsia = session(asiaSess, tzStr)
keep asiaHigh     = na
keep asiaLow      = na
keep asiaMid      = na
keep asiaStartBar = na
keep asiaEndBar   = na
keep boxAsia      = na
keep lAsiaHigh    = na
keep lAsiaLow     = na
keep lAsiaMid     = na
keep lblAsiaHigh  = na
keep lblAsiaLow   = na
keep lblAsiaEq    = na
keep lblAsiaMid   = na

inLon = session(lonSess, tzStr)
keep lonHigh     = na
keep lonLow      = na
keep lonMid      = na
keep lonStartBar = na
keep lonEndBar   = na
keep boxLon      = na
keep lLonHigh    = na
keep lLonLow     = na
keep lLonMid     = na
keep lblLonHigh  = na
keep lblLonLow   = na
keep lblLonEq    = na
keep lblLonMid   = na

inNy = session(nySess, tzStr)
keep nyHigh     = na
keep nyLow      = na
keep nyMid      = na
keep nyStartBar = na
keep nyEndBar   = na
keep boxNy      = na
keep lNyHigh    = na
keep lNyLow     = na
keep lNyMid     = na
keep lblNyHigh  = na
keep lblNyLow   = na
keep lblNyEq    = na
keep lblNyMid   = na

if newDay
    dayStartBar  = index
    dayYdHigh    = ydHigh
    dayYdLow     = ydLow
    asiaHigh     = na
    asiaLow      = na
    asiaMid      = na
    asiaStartBar = na
    asiaEndBar   = na
    lonHigh      = na
    lonLow       = na
    lonMid       = na
    lonStartBar  = na
    lonEndBar    = na
    nyHigh       = na
    nyLow        = na
    nyMid        = na
    nyStartBar   = na
    nyEndBar     = na
    if dayLines
        lYdHigh     = na
        lYdLow      = na
        lPmHigh     = na
        lPmLow      = na
        lRes        = na
        lSup        = na
        boxAsia     = na
        lAsiaHigh   = na
        lAsiaLow    = na
        lAsiaMid    = na
        lblAsiaMid  = na
        boxLon      = na
        lLonHigh    = na
        lLonLow     = na
        lLonMid     = na
        lblLonMid   = na
        boxNy       = na
        lNyHigh     = na
        lNyLow      = na
        lNyMid      = na
        lblNyMid    = na

if inAsia
    if na(asiaHigh)
        asiaHigh     = high
        asiaLow      = low
        asiaStartBar = index
    else
        asiaHigh = max(asiaHigh, high)
        asiaLow  = min(asiaLow, low)
    asiaMid    = (asiaHigh + asiaLow) / 2.0
    asiaEndBar = index
asiaStarted = not na(asiaHigh) and not na(asiaStartBar) and not na(asiaEndBar)

if inLon
    if na(lonHigh)
        lonHigh     = high
        lonLow      = low
        lonStartBar = index
    else
        lonHigh = max(lonHigh, high)
        lonLow  = min(lonLow, low)
    lonMid    = (lonHigh + lonLow) / 2.0
    lonEndBar = index
lonStarted = not na(lonHigh) and not na(lonStartBar) and not na(lonEndBar)

if inNy
    if na(nyHigh)
        nyHigh     = high
        nyLow      = low
        nyStartBar = index
    else
        nyHigh = max(nyHigh, high)
        nyLow  = min(nyLow, low)
    nyMid    = (nyHigh + nyLow) / 2.0
    nyEndBar = index
nyStarted = not na(nyHigh) and not na(nyStartBar) and not na(nyEndBar)

if not na(dPivHigh)
    lastRes = dPivHigh
    if dayLines
        lRes = na
if not na(dPivLow)
    lastSup = dPivLow
    if dayLines
        lSup = na

f_sync_day_line(ln, enabled, price, startBar, col, styleMode) =>
    out = ln
    if enabled and not na(price) and not na(startBar)
        if na(out)
            lstyle = styleMode == "dashed" ? 'dashed' : (styleMode == "dotted" ? 'dotted' : 'solid')
            out = segment(startBar, price, index, price, 1, color = col, style = lstyle)
        else
            out.x1 = startBar; out.y1 = price
            out.x2 = index; out.y2 = price
    out

f_sync_lvl_label(lbl, enabled, price, barIdx, col, tag) =>
    out = lbl
    if enabled and not na(price)
        txt = tag + " " + price(price)
        if na(out)
            out = label(txt, price, x = barIdx, color = col, place = 'right', shape = 'tag', textColor = white, size = 'm')
        else
            out.x = barIdx; out.price = price
            out.text = txt
    else if not na(out)
        out.remove()
        out = na
    out

f_sync_session_box(b, enabled, startBar, endBar, topPrice, botPrice, bgCol, borderCol) =>
    out = b
    if enabled
        if na(out)
            out = box(startBar, topPrice, endBar, botPrice, color = bgCol, border = borderCol, width = 1)
        else
            out.left = startBar; out.top = topPrice
            out.right = endBar; out.bottom = botPrice
    else if not na(out)
        out.remove()
        out = na
    out

f_sync_session_mid_label(lbl, enabled, startBar, endBar, midPrice, txt, txtCol) =>
    out = lbl
    if enabled
        midBar = trunc(round((startBar + endBar) / 2.0))
        if na(out)
            out = label(txt, midPrice, x = midBar, shape = 'none', textColor = txtCol, size = 'm')
        else
            out.x = midBar; out.price = midPrice
    else if not na(out)
        out.remove()
        out = na
    out

ydCol   = #000000
asiaCol = #8e24aa
lonCol  = #fb8c00
nyCol   = #00897b
pmCol   = #29b6f6
srCol   = #795548

if drawRecent
    segStart     = dayLines ? dayStartBar : 0
    pmSegStart   = dayLines ? max(dayStartBar, pmStartBar) : 0
    asiaSegStart = dayLines ? max(dayStartBar, nz(asiaStartBar, dayStartBar)) : nz(asiaStartBar, 0)
    lonSegStart  = dayLines ? max(dayStartBar, nz(lonStartBar, dayStartBar))  : nz(lonStartBar, 0)
    nySegStart   = dayLines ? max(dayStartBar, nz(nyStartBar, dayStartBar))   : nz(nyStartBar, 0)

    lYdHigh = f_sync_day_line(lYdHigh, showYdHL,    dayYdHigh, segStart,   ydCol, "solid")
    lYdLow  = f_sync_day_line(lYdLow,  showYdHL,    dayYdLow,  segStart,   ydCol, "solid")
    lPmHigh = f_sync_day_line(lPmHigh, showPmHL,    pmHigh,    pmSegStart, pmCol, "dashed")
    lPmLow  = f_sync_day_line(lPmLow,  showPmHL,    pmLow,     pmSegStart, pmCol, "dashed")
    lRes    = f_sync_day_line(lRes,    showDailySR, lastRes,   segStart,   srCol, "solid")
    lSup    = f_sync_day_line(lSup,    showDailySR, lastSup,   segStart,   srCol, "solid")

    showAsiaBox = showAsiaHL and asiaStarted
    showLonBox  = showLonHL  and lonStarted
    showNyBox   = showNyHL   and nyStarted

    lAsiaHigh = f_sync_day_line(lAsiaHigh, showAsiaBox, asiaHigh, asiaSegStart, asiaCol, "dotted")
    lAsiaLow  = f_sync_day_line(lAsiaLow,  showAsiaBox, asiaLow,  asiaSegStart, asiaCol, "dotted")
    lAsiaMid  = f_sync_day_line(lAsiaMid,  showAsiaBox, asiaMid,  asiaSegStart, asiaCol, "dashed")

    lLonHigh  = f_sync_day_line(lLonHigh,  showLonBox,  lonHigh,  lonSegStart,  lonCol,  "dotted")
    lLonLow   = f_sync_day_line(lLonLow,   showLonBox,  lonLow,   lonSegStart,  lonCol,  "dotted")
    lLonMid   = f_sync_day_line(lLonMid,   showLonBox,  lonMid,   lonSegStart,  lonCol,  "dashed")

    lNyHigh   = f_sync_day_line(lNyHigh,   showNyBox,   nyHigh,   nySegStart,   nyCol,   "dotted")
    lNyLow    = f_sync_day_line(lNyLow,    showNyBox,   nyLow,    nySegStart,   nyCol,   "dotted")
    lNyMid    = f_sync_day_line(lNyMid,    showNyBox,   nyMid,    nySegStart,   nyCol,   "dashed")

    boxAsia = f_sync_session_box(boxAsia, showAsiaBox, asiaStartBar, asiaEndBar, asiaHigh, asiaLow, fade(#90a4ae, 25), asiaCol)
    boxLon  = f_sync_session_box(boxLon,  showLonBox,  lonStartBar,  lonEndBar,  lonHigh,  lonLow,  fade(#ffb74d, 20), lonCol)
    boxNy   = f_sync_session_box(boxNy,   showNyBox,   nyStartBar,   nyEndBar,   nyHigh,   nyLow,   fade(#4db6ac, 20), nyCol)

    lblAsiaMid = f_sync_session_mid_label(lblAsiaMid, showAsiaBox, asiaStartBar, asiaEndBar, asiaMid, "ASIA",     #1b5e20)
    lblLonMid  = f_sync_session_mid_label(lblLonMid,  showLonBox,  lonStartBar,  lonEndBar,  lonMid,  "LONDON",   #e65100)
    lblNyMid   = f_sync_session_mid_label(lblNyMid,   showNyBox,   nyStartBar,   nyEndBar,   nyMid,   "NEW YORK", #004d40)

if isLast
    lblBar = index + 1
    lblYdHigh   = f_sync_lvl_label(lblYdHigh,   showYdHL and showLvlLabels,                 dayYdHigh, lblBar, ydCol,   "PDH")
    lblYdLow    = f_sync_lvl_label(lblYdLow,    showYdHL and showLvlLabels,                 dayYdLow,  lblBar, ydCol,   "PDL")
    lblAsiaHigh = f_sync_lvl_label(lblAsiaHigh, showAsiaHL and showLvlLabels and asiaStarted, asiaHigh, lblBar, asiaCol, "ASH")
    lblAsiaEq   = f_sync_lvl_label(lblAsiaEq,   showAsiaHL and showLvlLabels and asiaStarted, asiaMid,  lblBar, asiaCol, "AS EQ")
    lblAsiaLow  = f_sync_lvl_label(lblAsiaLow,  showAsiaHL and showLvlLabels and asiaStarted, asiaLow,  lblBar, asiaCol, "ASL")
    lblLonHigh  = f_sync_lvl_label(lblLonHigh,  showLonHL and showLvlLabels and lonStarted,   lonHigh,  lblBar, lonCol,  "LOH")
    lblLonEq    = f_sync_lvl_label(lblLonEq,    showLonHL and showLvlLabels and lonStarted,   lonMid,   lblBar, lonCol,  "LO EQ")
    lblLonLow   = f_sync_lvl_label(lblLonLow,   showLonHL and showLvlLabels and lonStarted,   lonLow,   lblBar, lonCol,  "LOL")
    lblNyHigh   = f_sync_lvl_label(lblNyHigh,   showNyHL and showLvlLabels and nyStarted,     nyHigh,   lblBar, nyCol,   "NYH")
    lblNyEq     = f_sync_lvl_label(lblNyEq,     showNyHL and showLvlLabels and nyStarted,     nyMid,    lblBar, nyCol,   "NY EQ")
    lblNyLow    = f_sync_lvl_label(lblNyLow,    showNyHL and showLvlLabels and nyStarted,     nyLow,    lblBar, nyCol,   "NYL")

inTradeSess = not useSessGate or session(tradeSess, tzStr)

// ============================================================================
// 3B. BUY-SIDE & SELL-SIDE LIQUIDITY (4H & DAILY, NON-REPAINTING)
// ============================================================================
f_mtf_pivots(tf, plen) =>
    ph = tf(tf, pivotHigh(high, plen, plen), live = true)
    pl = tf(tf, pivotLow(low, plen, plen), live = true)
    t  = tf(tf, time[plen], live = true)
    [ph, pl, t]

[h4Ph, h4Pl, h4T] = f_mtf_pivots("240", liqPivLen)
[d1Ph, d1Pl, d1T] = f_mtf_pivots("D",   liqPivLen)

col4hBslLine = fade(#00b0ff, 80)
col4hBslFill = fade(#00b0ff, 14)
col4hSslLine = fade(#ff5252, 80)
col4hSslFill = fade(#ff5252, 14)

colD1BslLine = #0d47a1
colD1BslFill = fade(#1a237e, 26)
colD1SslLine = #b71c1c
colD1SslFill = fade(#880e4f, 26)

keep h4BslP = []
keep h4BslT = []
keep h4BslL = []
keep h4BslT_lbl = []

keep h4SslP = []
keep h4SslT = []
keep h4SslL = []
keep h4SslT_lbl = []

keep d1BslP = []
keep d1BslT = []
keep d1BslL = []
keep d1BslT_lbl = []

keep d1SslP = []
keep d1SslT = []
keep d1SslL = []
keep d1SslT_lbl = []

keep eqBoxes = []

tfStepMs = nz((timeframeMs / 1000), 60) * 1000
endTime  = time + tfStepMs * liqExtendBars

f_liq_prune(prices, times, lines, lbls, maxKeep) =>
    while prices.size > maxKeep
        prices.shift()
        times.shift()
        l  = lines.shift()
        lb = lbls.shift()
        if not na(l)
            l.remove()
        if not na(lb)
            lb.remove()

f_liq_add(price, pivotTime, prices, times, lines, lbls, maxKeep, lCol, tag, enabled, widthPx) =>
    if enabled and not na(price) and not na(pivotTime)
        isDup = false
        n = prices.size
        if n > 0
            lastP = prices.get(n - 1)
            lastT = times.get(n - 1)
            if abs(price - lastP) <= tick * 2 and abs(pivotTime - lastT) <= tfStepMs * 4
                isDup = true
        if not isDup
            prices.push(price)
            times.push(pivotTime)
            ln = segment(pivotTime, price, endTime, price, color = lCol, width = widthPx, style = 'dashed')
            lines.push(ln)
            lb = na
            if showLiqLabels
                lb = label(tag + " " + price(price), price, x = endTime, color = lCol, place = 'right', shape = 'tag', textColor = white, size = 's')
            lbls.push(lb)
            f_liq_prune(prices, times, lines, lbls, maxKeep)

if showLiq
    if show4hLiq
        if not na(h4Ph)
            f_liq_add(h4Ph, h4T, h4BslP, h4BslT, h4BslL, h4BslT_lbl, liqMaxKeep, col4hBslLine, "4H BSL", true, 1)
        if not na(h4Pl)
            f_liq_add(h4Pl, h4T, h4SslP, h4SslT, h4SslL, h4SslT_lbl, liqMaxKeep, col4hSslLine, "4H SSL", true, 1)
    if showDailyLiq
        if not na(d1Ph)
            f_liq_add(d1Ph, d1T, d1BslP, d1BslT, d1BslL, d1BslT_lbl, liqMaxKeep, colD1BslLine, "D BSL", true, 2)
        if not na(d1Pl)
            f_liq_add(d1Pl, d1T, d1SslP, d1SslT, d1SslL, d1SslT_lbl, liqMaxKeep, colD1SslLine, "D SSL", true, 2)

f_liq_refresh_lines(prices, times, lines, lbls, active) =>
    n = lines.size
    if n > 0
        for i = 0 to n - 1
            ln = lines.get(i)
            lb = lbls.get(i)
            p  = prices.get(i)
            t  = times.get(i)
            if active and showLiq
                ln.x1 = t; ln.y1 = p
                ln.x2 = endTime; ln.y2 = p
                if not na(lb)
                    lb.x = endTime; lb.price = p
            else
                ln.x1 = t; ln.y1 = na
                ln.x2 = t; ln.y2 = na
                if not na(lb)
                    lb.x = t; lb.price = na

f_draw_eq_zones(prices, times, tol, fillCol, borderCol, tag) =>
    n = prices.size
    if n >= 2
        for i = 0 to n - 2
            p1 = prices.get(i)
            t1 = times.get(i)
            for j = i + 1 to n - 1
                p2 = prices.get(j)
                t2 = times.get(j)
                if abs(p1 - p2) <= tol
                    topP  = max(p1, p2) + tol * 0.25
                    botP  = min(p1, p2) - tol * 0.25
                    leftT = min(t1, t2)
                    bx = box(leftT, topP, endTime, botP, color = fillCol, text = tag, border = borderCol, width = 1, size = 'xs', textColor = white)
                    eqBoxes.push(bx)

// ============================================================================
// 4. EMA BIAS, PERSISTENT CROSS STATE & KEY LEVEL ARRAY
// ============================================================================
ema9   = ema(close, fastLen)
ema21  = ema(close, slowLen)
ema33  = ema(close, instLen)
ema50  = ema(close, midLen)
ema200 = ema(close, longLen)
atr    = max(atr(atrLen), tick)

if isLast
    eqTol = max(atr * eqTolAtr, tick * 3)
    f_liq_refresh_lines(h4BslP, h4BslT, h4BslL, h4BslT_lbl, show4hLiq)
    f_liq_refresh_lines(h4SslP, h4SslT, h4SslL, h4SslT_lbl, show4hLiq)
    f_liq_refresh_lines(d1BslP, d1BslT, d1BslL, d1BslT_lbl, showDailyLiq)
    f_liq_refresh_lines(d1SslP, d1SslT, d1SslL, d1SslT_lbl, showDailyLiq)

    while eqBoxes.size > 0
        oldB = eqBoxes.shift()
        if not na(oldB)
            oldB.remove()

    if showLiq and showEqZones
        if show4hLiq
            f_draw_eq_zones(h4BslP, h4BslT, eqTol, col4hBslFill, col4hBslLine, "4H EQH")
            f_draw_eq_zones(h4SslP, h4SslT, eqTol, col4hSslFill, col4hSslLine, "4H EQL")
        if showDailyLiq
            f_draw_eq_zones(d1BslP, d1BslT, eqTol, colD1BslFill, colD1BslLine, "D EQH")
            f_draw_eq_zones(d1SslP, d1SslT, eqTol, colD1SslFill, colD1SslLine, "D EQL")

bullEma = ema9 > ema21
bearEma = ema9 < ema21

crossBuy  = crossUp(ema9, ema21)
crossSell = crossDown(ema9, ema21)

keep crossState = 0
if crossBuy
    crossState = 1
else if crossSell
    crossState = -1

newBuyCross  = crossBuy and nz(crossState[1], 0) != 1
newSellCross = crossSell and nz(crossState[1], 0) != -1

keep keyLevels = []
keyLevels.clear()
if showYdHL
    if not na(dayYdHigh)
        keyLevels.push(dayYdHigh)
    if not na(dayYdLow)
        keyLevels.push(dayYdLow)
if showPmHL
    if not na(pmHigh)
        keyLevels.push(pmHigh)
    if not na(pmLow)
        keyLevels.push(pmLow)
if showDailySR
    if not na(lastRes)
        keyLevels.push(lastRes)
    if not na(lastSup)
        keyLevels.push(lastSup)
if showAsiaHL and asiaStarted
    keyLevels.push(asiaHigh)
    keyLevels.push(asiaMid)
    keyLevels.push(asiaLow)
if showLonHL and lonStarted
    keyLevels.push(lonHigh)
    keyLevels.push(lonMid)
    keyLevels.push(lonLow)
if showNyHL and nyStarted
    keyLevels.push(nyHigh)
    keyLevels.push(nyMid)
    keyLevels.push(nyLow)
if showLiq and includeLiqInTP
    if show4hLiq
        if h4BslP.size > 0
            for i = 0 to h4BslP.size - 1
                keyLevels.push(h4BslP.get(i))
        if h4SslP.size > 0
            for i = 0 to h4SslP.size - 1
                keyLevels.push(h4SslP.get(i))
    if showDailyLiq
        if d1BslP.size > 0
            for i = 0 to d1BslP.size - 1
                keyLevels.push(d1BslP.get(i))
        if d1SslP.size > 0
            for i = 0 to d1SslP.size - 1
                keyLevels.push(d1SslP.get(i))

f_calc_target(isLong, entryPrice, stopPrice, lvls, atrVal) =>
    nextLvl = na
    cnt = lvls.size
    if cnt > 0
        for i = 0 to cnt - 1
            lvl = lvls.get(i)
            if isLong and lvl > entryPrice + atrVal * 0.2
                nextLvl = na(nextLvl) ? lvl : min(nextLvl, lvl)
            if not isLong and lvl < entryPrice - atrVal * 0.2
                nextLvl = na(nextLvl) ? lvl : max(nextLvl, lvl)
    risk = max(isLong ? entryPrice - stopPrice : stopPrice - entryPrice, tick)
    na(nextLvl) ? (isLong ? entryPrice + risk * 2.0 : entryPrice - risk * 2.0) : nextLvl

// ============================================================================
// 5. BREAK -> RETEST -> RESUME STATE MACHINE
// ============================================================================
keep setupState    = 0
keep armedLevel    = na
keep retestTouched = false
keep retestExtreme = na

tol = atr * retestTol

brokenBullLvl = na
brokenBearLvl = na

lvlCount = keyLevels.size
if lvlCount > 0 and (bullEma or bearEma)
    for i = 0 to lvlCount - 1
        lvl = keyLevels.get(i)
        if bullEma and close[1] <= lvl and close > lvl
            brokenBullLvl = na(brokenBullLvl) ? lvl : min(brokenBullLvl, lvl)
        if bearEma and close[1] >= lvl and close < lvl
            brokenBearLvl = na(brokenBearLvl) ? lvl : max(brokenBearLvl, lvl)

if not na(brokenBullLvl) and bullEma
    setupState    = 1
    armedLevel    = brokenBullLvl
    retestTouched = false
    retestExtreme = low
else if not na(brokenBearLvl) and bearEma
    setupState    = -1
    armedLevel    = brokenBearLvl
    retestTouched = false
    retestExtreme = high

if setupState == 1 and not bullEma
    setupState = 0
    armedLevel = na
if setupState == -1 and not bearEma
    setupState = 0
    armedLevel = na

longSignal  = false
shortSignal = false
sigStop     = na
sigTarget   = na

if setupState == 1 and not na(armedLevel)
    if low <= armedLevel + tol and close >= armedLevel - tol * 0.25
        retestTouched = true
        retestExtreme = na(retestExtreme) ? low : min(retestExtreme, low)
    if close < armedLevel - tol
        setupState = 0
        armedLevel = na
    else if retestTouched and inTradeSess and close > armedLevel and close > open and close > close[1]
        longSignal = true
        sigStop    = retestExtreme - atr * slBufferAtr
        sigTarget  = f_calc_target(true, close, sigStop, keyLevels, atr)
        setupState = 0
        armedLevel = na

if setupState == -1 and not na(armedLevel)
    if high >= armedLevel - tol and close <= armedLevel + tol * 0.25
        retestTouched = true
        retestExtreme = na(retestExtreme) ? high : max(retestExtreme, high)
    if close > armedLevel + tol
        setupState = 0
        armedLevel = na
    else if retestTouched and inTradeSess and close < armedLevel and close < open and close < close[1]
        shortSignal = true
        sigStop     = retestExtreme + atr * slBufferAtr
        sigTarget   = f_calc_target(false, close, sigStop, keyLevels, atr)
        setupState  = 0
        armedLevel  = na

// ============================================================================
// 6. KALMAN VELOCITY TREND CHANNEL ENGINE (CACHED THEME COLORS)
// ============================================================================
processNoise = presetInput == "Fast Response" ? 0.045 : presetInput == "Smooth Trend" ? 0.005 : processInput
measureNoise = presetInput == "Fast Response" ? 0.4   : presetInput == "Smooth Trend" ? 1.8   : measureInput
channelMult  = presetInput == "Fast Response" ? 1.6   : presetInput == "Smooth Trend" ? 2.5   : multInput
errorLen     = presetInput == "Fast Response" ? 20    : presetInput == "Smooth Trend" ? 55    : lookbackInput

f_brightness(c) =>
    (c.red * 299.0 + c.green * 587.0 + c.blue * 114.0) / 1000.0

f_themed(c, isLight, lightCap, darkFloor) =>
    cB = f_brightness(c)
    if isLight and cB > lightCap
        rgb(c.red * lightCap / cB, c.green * lightCap / cB, c.blue * lightCap / cB)
    else if not isLight and cB < darkFloor
        t = (darkFloor - cB) / (255.0 - cB)
        rgb(c.red + (255.0 - c.red) * t, c.green + (255.0 - c.green) * t, c.blue + (255.0 - c.blue) * t)
    else
        c

keep lightBg        = f_brightness(chartBackground) >= 128.0
rawBull        = colorPreset == "Classic" ? #00ffaa : colorPreset == "Aqua" ? #00d4ff : colorPreset == "Cosmic" ? #49ffce : colorPreset == "Cyber" ? #00cccc : colorPreset == "Neon" ? #ffff00 : bullCustomInput
rawBear        = colorPreset == "Classic" ? #ff0000 : colorPreset == "Aqua" ? #ff8c00 : colorPreset == "Cosmic" ? #9932cc : colorPreset == "Cyber" ? #ff6600 : colorPreset == "Neon" ? #ff00ff : bearCustomInput
keep bullLineColor  = f_themed(rawBull, lightBg, 100.0, 70.0)
keep bearLineColor  = f_themed(rawBear, lightBg, 100.0, 70.0)
keep bullSoftColor  = f_themed(rawBull, lightBg, 150.0, 50.0)
keep bearSoftColor  = f_themed(rawBear, lightBg, 150.0, 50.0)
keep bullLabelText  = f_brightness(bullLineColor) >= 128.0 ? #000000 : #ffffff
keep bearLabelText  = f_brightness(bearLineColor) >= 128.0 ? #000000 : #ffffff

keep level    = na
keep velocity = 0.0
keep cov00    = 1.0
keep cov01    = 0.0
keep cov10    = 0.0
keep cov11    = 1.0
innovation   = na

if na(level)
    level = srcInput

if not na(srcInput)
    predLevel   = level + velocity
    pred00      = cov00 + cov10 + cov01 + cov11 + processNoise
    pred01      = cov01 + cov11
    pred10      = cov10 + cov11
    pred11      = cov11 + processNoise * 0.25
    denom       = pred00 + measureNoise
    gainLevel   = pred00 / denom
    gainVelo    = pred10 / denom
    innovation = srcInput - predLevel
    level      = predLevel + gainLevel * innovation
    velocity   = velocity + gainVelo * innovation
    cov00      = (1.0 - gainLevel) * pred00
    cov01      = (1.0 - gainLevel) * pred01
    cov10      = pred10 - gainVelo * pred00
    cov11      = pred11 - gainVelo * pred01

typicalError = rma(abs(innovation), errorLen) * 1.2533141373
upperChannel = level + typicalError * channelMult
lowerChannel = level - typicalError * channelMult
wickTest     = triggerInput == "Wick"
upperTest    = wickTest ? high : close
lowerTest    = wickTest ? low : close

keep trendState  = 0
keep channelLine = na

if not na(typicalError)
    if trendState == 0
        if isClosed
            trendState  = close >= level ? 1 : -1
            channelLine = trendState == 1 ? lowerChannel : upperChannel
    else if trendState == 1
        channelLine = max(channelLine, lowerChannel)
        if isClosed and lowerTest < channelLine and velocity <= 0
            trendState  = -1
            channelLine = upperChannel
    else
        channelLine = min(channelLine, upperChannel)
        if isClosed and upperTest > channelLine and velocity >= 0
            trendState  = 1
            channelLine = lowerChannel

bullishSignal = trendState == 1 and trendState[1] == -1
bearishSignal = trendState == -1 and trendState[1] == 1
trendChanged  = bullishSignal or bearishSignal

keep trendAge = 0
trendAge = trendState == 0 or trendChanged ? 0 : min(trendAge + 1, 25)

// ============================================================================
// 7. PLOTS, VISUALS, CROSS LABELS & ENTRY / SL / TP
// ============================================================================
pFast = line(showEma9   ? ema9   : na, "9 EMA",                color = #9C27B0, width = 2)
pSlow = line(showEma21  ? ema21  : na, "21 EMA",               color = yellow, width = 2)
line(showEma33  ? ema33  : na, "33 EMA (Institution)", color = #2196F3,   width = 2)
line(showEma50  ? ema50  : na, "50 EMA",               color = white,  width = 2)
line(showEma200 ? ema200 : na, "200 EMA",              color = red,    width = 2)

fill(pFast, pSlow, color = showEmaFill and showEma9 and showEma21 ? (bullEma ? fade(#4a9cf9, 28) : bearEma ? fade(#ef5350, 12) : na) : na, name = "9/21 EMA Cloud")

lineColor = trendState == -1 ? bearLineColor : bullLineColor
softColor = trendState == -1 ? bearSoftColor : bullSoftColor
labelText = trendState == -1 ? bearLabelText : bullLabelText
trendOn   = trendState != 0
showFill  = showKalman and fillInput and trendOn and not trendChanged

speed    = showKalman and barsInput and trendOn and typicalError > 0 ? min(abs(velocity) / typicalError, 1.0) : 0.0
barShade = showKalman and barsInput and trendOn ? blend(speed, 0.0, 1.0, opacity(lineColor, 100 - min(barTranspInput + 55, 100)), opacity(lineColor, 100 - barTranspInput)) : na
bgShade  = showKalman and bgInput and trendOn   ? blend(trendAge, 0, 25, opacity(softColor, 100 - min(bgTranspInput + 11, 100)), opacity(softColor, 100 - bgTranspInput)) : na

basisPlot   = line(showKalman and trendOn ? level : na, "Kalman Basis", color = opacity(lineColor, 75), width = 2)
channelPlot = line(showKalman ? channelLine : na, "Kalman Channel Line", 2, color = showKalman and trendOn and not trendChanged ? lineColor : na, gaps = true)
gradient(basisPlot, channelPlot, level, channelLine, colorTop = showFill ? opacity(softColor, 28) : na, colorBottom = showFill ? opacity(softColor, 5) : na, name = "Kalman Channel Fill")
line(velocity, "Kalman Velocity", color = lineColor, visible = false)
paint(barShade, name = "Kalman Bar Color")
background(bgShade, name = "Kalman Background Color")

if showKalman and labelsInput and bullishSignal
    label("▲", channelLine, color = lineColor, place = 'below', shape = 'tag', textColor = labelText, size = 's')
if showKalman and labelsInput and bearishSignal
    label("▼", channelLine, color = lineColor, place = 'above', shape = 'tag', textColor = labelText, size = 's')

confBuyCross  = newBuyCross  and isClosed
confSellCross = newSellCross and isClosed

if showCrossSig and (confBuyCross or confSellCross)
    stampTxt = dateText(time, "HH:mm:ss\nd MMM yyyy", tzStr)
    if confBuyCross
        label(stampTxt + "\nBuy", color = rgb(0, 30, 255), place = 'below', shape = 'tag', textColor = white, size = 'm')
    if confSellCross
        label(stampTxt + "\nSell", color = rgb(255, 0, 0), place = 'above', shape = 'tag', textColor = white, size = 'm')

mark(longSignal and showBrArrows, rgb(0, 30, 255), shape = 'up', place = 'below', size = 'm', name = "9/21 B&R Long")
mark(shortSignal and showBrArrows, rgb(255, 0, 0), shape = 'down', place = 'above', size = 'm', name = "9/21 B&R Short")

keep entryLine       = na
keep slLine          = na
keep tpLine          = na
keep entryLbl        = na
keep slLbl           = na
keep tpLbl           = na
keep activeTargetDir = 0
entColor        = gray
slColor         = rgb(220, 0, 0)
tpColor         = rgb(0, 20, 140)

if showTargets and ((confBuyCross and activeTargetDir == -1) or (confSellCross and activeTargetDir == 1))
    entryLine.remove()
    slLine.remove()
    tpLine.remove()
    entryLbl.remove()
    slLbl.remove()
    tpLbl.remove()
    entryLine       = na
    slLine          = na
    tpLine          = na
    entryLbl        = na
    slLbl           = na
    tpLbl           = na
    activeTargetDir = 0

drawTargets = false
targetIsBr  = false
targetDir   = 0
drawEntry   = na
drawStop    = na
drawTarget  = na

if longSignal
    drawTargets = true
    targetIsBr  = true
    targetDir   = 1
    drawEntry   = close
    drawStop    = sigStop
    drawTarget  = sigTarget
else if shortSignal
    drawTargets = true
    targetIsBr  = true
    targetDir   = -1
    drawEntry   = close
    drawStop    = sigStop
    drawTarget  = sigTarget
else if confBuyCross
    drawTargets = true
    targetIsBr  = false
    targetDir   = 1
    drawEntry   = close
    drawStop    = lowest(low, crossSwing) - atr * slBufferAtr
    drawTarget  = f_calc_target(true, close, drawStop, keyLevels, atr)
else if confSellCross
    drawTargets = true
    targetIsBr  = false
    targetDir   = -1
    drawEntry   = close
    drawStop    = highest(high, crossSwing) + atr * slBufferAtr
    drawTarget  = f_calc_target(false, close, drawStop, keyLevels, atr)

if showTargets and drawTargets
    entryLine.remove()
    slLine.remove()
    tpLine.remove()
    entryLbl.remove()
    slLbl.remove()
    tpLbl.remove()
    endBar = index + 12
    srcTag = targetIsBr ? " (B&R)" : " (X)"
    entryLine = segment(index, drawEntry, endBar, drawEntry, 1, color = entColor, style = 'solid')
    slLine    = segment(index, drawStop, endBar, drawStop, 2, color = slColor, style = 'dashed')
    tpLine    = segment(index, drawTarget, endBar, drawTarget, 2, color = tpColor, style = 'dashed')
    entryLbl  = label("ENTRY" + srcTag + " " + price(drawEntry), drawEntry, x = endBar, color = opacity(entColor, 85), place = 'right', shape = 'tag', textColor = white, size = 'm')
    slLbl     = label("SL"    + srcTag + " " + price(drawStop), drawStop, x = endBar, color = opacity(slColor, 85), place = 'right', shape = 'tag', textColor = white, size = 'm')
    tpLbl     = label("TP"    + srcTag + " " + price(drawTarget), drawTarget, x = endBar, color = white, place = 'right', shape = 'tag', textColor = tpColor, size = 'm')
    activeTargetDir = targetDir

keep stTbl = table('top right', borderWidth = 1)
if isLast
    tblGreen  = rgb(0, 175, 90)
    tblRed    = rgb(220, 0, 0)
    tblOrange = rgb(235, 130, 0)

    biasTxt   = bullEma ? "9 Above 21 (BUY)" : bearEma ? "9 Below 21 (SELL)" : "FLAT"
    biasBg    = bullEma ? tblGreen : bearEma ? tblRed : tblOrange

    holdTxt   = crossState == 1 ? "Hold Buy" : crossState == -1 ? "Hold Sell" : "Wait"
    holdBg    = crossState == 1 ? tblGreen : crossState == -1 ? tblRed : tblOrange

    armTxt    = setupState == 1 ? "Retest Long" : setupState == -1 ? "Retest Short" : "Wait Break"
    armBg     = setupState == 1 ? tblGreen : setupState == -1 ? tblRed : tblOrange

    kalmanTxt = trendState == 1 ? "Bullish" : trendState == -1 ? "Bearish" : "Wait"
    kalmanBg  = trendState == 1 ? tblGreen : trendState == -1 ? tblRed : tblOrange

    stTbl.set(0, 0, "EMA BIAS", color = white, background = #363A45, size = 'm')
    stTbl.set(1, 0, biasTxt, color = white, background = biasBg, size = 'm')
    stTbl.set(0, 1, "CLOUD STATE", color = white, background = #363A45, size = 'm')
    stTbl.set(1, 1, holdTxt, color = white, background = holdBg, size = 'm')
    stTbl.set(0, 2, "SETUP", color = white, background = #363A45, size = 'm')
    stTbl.set(1, 2, armTxt, color = white, background = armBg, size = 'm')
    stTbl.set(0, 3, "KALMAN", color = white, background = #363A45, size = 'm')
    stTbl.set(1, 3, kalmanTxt, color = white, background = kalmanBg, size = 'm')

// ============================================================================
// 8. ALERTS
// ============================================================================
alert(newBuyCross, "cxfx 9/21 Cloud flipped BUY.", name = "9/21 Cloud Cross BUY")
alert(newSellCross, "cxfx 9/21 Cloud flipped SELL.", name = "9/21 Cloud Cross SELL")
alert(longSignal, "cxfx 9/21 B&R triggered LONG setup.", name = "9/21 Break & Retest Long")
alert(shortSignal, "cxfx 9/21 B&R triggered SHORT setup.", name = "9/21 Break & Retest Short")
alert(bullishSignal, "Kalman Velocity Trend Channel: BULLISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}", name = "Kalman Bullish Trend")
alert(bearishSignal, "Kalman Velocity Trend Channel: BEARISH trend confirmed on {{exchange}}:{{ticker}} - {{interval}}", name = "Kalman Bearish Trend")
alert(trendChanged, "Kalman Velocity Trend Channel: TREND change confirmed on {{exchange}}:{{ticker}} - {{interval}}", name = "Kalman Any Trend Change")

if isClosed and (newBuyCross or newSellCross or longSignal or shortSignal)
    alertStamp = dateText(time, "HH:mm:ss\nd MMM yyyy", tzStr)
    if newBuyCross
        alert(alertStamp + "\nBuy")
    if newSellCross
        alert(alertStamp + "\nSell")
    if longSignal
        alert(alertStamp + "\nBuy (B&R)")
    if shortSignal
        alert(alertStamp + "\nSell (B&R)")

if isLive and (bullishSignal or bearishSignal)
    symbolText = exchange + ":" + ticker + " - " + timeframe
    levelText  = "Channel line at " + price(channelLine) + ", Kalman basis at " + price(level) + ", velocity at " + text(velocity, "0.########") + " per bar."
    if bullishSignal
        alert("Kalman Velocity Trend Channel: bullish trend confirmed with " + (wickTest ? "a high" : "a close") + " above the channel line on " + symbolText + ". " + levelText)
    if bearishSignal
        alert("Kalman Velocity Trend Channel: bearish trend confirmed with " + (wickTest ? "a low" : "a close") + " below the channel line on " + symbolText + ". " + levelText)
