// Pravex script v1
indicator("cxfx 8 & 21 EMA Break & Retest", overlay = true, short = "8 & 21 EMA", pine = true)

// ============================================================================
// 1. INPUTS
// ============================================================================
grp_ema = "8 / 21 EMA"
fastLen      = input.int(8, "Fast EMA", min = 1, max = 200, group = grp_ema)
slowLen      = input.int(21, "Slow EMA", min = 1, max = 500, group = grp_ema)
showEmas     = input.bool(true, "Show 8/21 EMA Lines", group = grp_ema)
showEmaFill  = input.bool(true, "Shade 8/21 EMA Cloud", group = grp_ema)
showCrossSig = input.bool(true, "Show BUY/SELL Signals", group = grp_ema)
showBrArrows = input.bool(false, "Show Break & Retest Arrows", group = grp_ema)

grp_lvl = "Key Levels"
showYdHL      = input.bool(true, "Yesterday High / Low", group = grp_lvl)
showLvlLabels = input.bool(true, "Show Level Price Labels", group = grp_lvl)
showPmHL      = input.bool(true, "Premarket High / Low", group = grp_lvl)
showDailySR   = input.bool(true, "Daily S/R Pivots", group = grp_lvl)
srPivLen      = input.int(3, "Daily Pivot Lookback", min = 1, max = 20, group = grp_lvl)
dayLines      = input.bool(true, "Plot Levels Only For Current Trading Day", group = grp_lvl)

grp_sess = "Session Clock & Ranges (SAST / NY)"
tzMode      = input("SAST", "Clock Reference", options = ["SAST", "NY"], group = grp_sess)
pmSession   = input.session("1100-1525", "Premarket Window (HHMM-HHMM)", group = grp_sess)
showAsiaHL  = input.bool(true, "Asia High / Low", group = grp_sess)
asiaSess    = input.session("0100-0900", "Asia Session (HHMM-HHMM)", group = grp_sess)
showLonHL   = input.bool(true, "London High / Low", group = grp_sess)
lonSess     = input.session("0900-1500", "London Session (HHMM-HHMM)", group = grp_sess)
showNyHL    = input.bool(true, "NY High / Low", group = grp_sess)
nySess      = input.session("1500-2200", "NY Session (HHMM-HHMM)", group = grp_sess)
tradeSess   = input.session("0500-2300", "Active Trade Window", group = grp_sess)
useSessGate = input.bool(false, "Only Trigger Inside Trade Window", group = grp_sess)

grp_br = "Break & Retest Rules"
atrLen      = input.int(14, "ATR Length", min = 1, max = 200, group = grp_br)
retestTol   = input.float(0.35, "Retest Zone Tolerance (x ATR)", min = 0.05, max = 2.0, step = 0.05, group = grp_br)
slBufferAtr = input.float(0.25, "Stop Buffer Beyond Retest (x ATR)", min = 0.0, max = 2.0, step = 0.05, group = grp_br)
showTargets = input.bool(true, "Show Latest SL / TP Lines", group = grp_br)

// ============================================================================
// 2. NON-REPAINTING DAILY, SESSION & PREMARKET LEVELS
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

// Trading day boundary in selected timezone (SAST or NY)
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

// Premarket High / Low tracker
pmSessVal  = session(pmSession, tzStr) ? time : na
inPm       = not na(pmSessVal)
newPmDay   = inPm and not inPm[1]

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

// Asia Session High / Low / EQ (box locked to session; lines/labels extend to EOD)
asiaVal     = session(asiaSess, tzStr) ? time : na
inAsia      = not na(asiaVal)
asiaStarted = false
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

// London Session High / Low (only forms once session starts)
lonVal     = session(lonSess, tzStr) ? time : na
inLon      = not na(lonVal)
lonStarted = false
keep lonHigh     = na
keep lonLow      = na
keep lonStartBar = index
keep lLonHigh    = na
keep lLonLow     = na
keep lblLonHigh  = na
keep lblLonLow   = na

// NY Session High / Low (only forms once session starts)
nyVal     = session(nySess, tzStr) ? time : na
inNy      = not na(nyVal)
nyStarted = false
keep nyHigh     = na
keep nyLow      = na
keep nyStartBar = index
keep lNyHigh    = na
keep lNyLow     = na
keep lblNyHigh  = na
keep lblNyLow   = na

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
    nyHigh       = na
    nyLow        = na
    if dayLines
        lYdHigh     = na
        lYdLow      = na
        lPmHigh     = na
        lPmLow      = na
        lRes        = na
        lSup        = na
        lblYdHigh   = na
        lblYdLow    = na
        boxAsia     = na
        lAsiaHigh   = na
        lAsiaLow    = na
        lAsiaMid    = na
        lblAsiaHigh = na
        lblAsiaLow  = na
        lblAsiaEq   = na
        lblAsiaMid  = na
        lLonHigh    = na
        lLonLow     = na
        lblLonHigh  = na
        lblLonLow   = na
        lNyHigh     = na
        lNyLow      = na
        lblNyHigh   = na
        lblNyLow    = na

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
asiaStarted = not na(asiaHigh) and not na(asiaLow) and not na(asiaMid) and not na(asiaStartBar) and not na(asiaEndBar)

if inLon
    if na(lonHigh)
        lonHigh     = high
        lonLow      = low
        lonStartBar = index
    else
        lonHigh = max(lonHigh, high)
        lonLow  = min(lonLow, low)
lonStarted = not na(lonHigh) and not na(lonLow)

if inNy
    if na(nyHigh)
        nyHigh     = high
        nyLow      = low
        nyStartBar = index
    else
        nyHigh = max(nyHigh, high)
        nyLow  = min(nyLow, low)
nyStarted = not na(nyHigh) and not na(nyLow)

if not na(dPivHigh)
    lastRes = dPivHigh
    if dayLines
        lRes = na
if not na(dPivLow)
    lastSup = dPivLow
    if dayLines
        lSup = na

// Helper to draw or extend a segment from startBar to endBar
f_sync_segment_line(ln, enabled, price, startBar, endBar, col, styleMode) =>
    out = ln
    if enabled and not na(price) and not na(startBar) and not na(endBar)
        lstyle = styleMode == "dashed" ? 'dashed' : (styleMode == "dotted" ? 'dotted' : 'solid')
        if na(out)
            out = segment(startBar, price, endBar, price, 1, color = col, style = lstyle)
        else
            out.x1 = startBar
            out.y1 = price
            out.x2 = endBar
            out.y2 = price
    out

// Helper to draw or extend an intraday segment from startBar to current bar_index
f_sync_day_line(ln, enabled, price, startBar, col, styleMode) =>
    f_sync_segment_line(ln, enabled, price, startBar, index, col, styleMode)

// Helper to sync right-side price label on levels
f_sync_lvl_label(lbl, enabled, price, barIdx, col, tag) =>
    out = lbl
    if enabled and not na(price) and not na(barIdx)
        txt = tag + " " + price(price)
        if na(out)
            out = label(txt, price, x = barIdx, color = col, place = 'right', shape = 'tag', textColor = white, size = 'm')
        else
            out.x = barIdx
            out.price = price
            out.text = txt
            out.color = col
    else if not na(out)
        out.remove()
        out = na
    out

segStart     = dayLines ? dayStartBar : 0
pmSegStart   = dayLines ? max(dayStartBar, pmStartBar) : 0
asiaSegStart = dayLines ? max(dayStartBar, nz(asiaStartBar, dayStartBar)) : nz(asiaStartBar, 0)

ydCol   = #000000
asiaCol = #8e24aa
lonCol  = #fb8c00
nyCol   = #00897b

lYdHigh = f_sync_day_line(lYdHigh, showYdHL,    dayYdHigh, segStart,   ydCol,                 "solid")
lYdLow  = f_sync_day_line(lYdLow,  showYdHL,    dayYdLow,  segStart,   ydCol,                 "solid")
lPmHigh = f_sync_day_line(lPmHigh, showPmHL,    pmHigh,    pmSegStart, #29b6f6, "dashed")
lPmLow  = f_sync_day_line(lPmLow,  showPmHL,    pmLow,     pmSegStart, #29b6f6, "dashed")
lRes    = f_sync_day_line(lRes,    showDailySR, lastRes,   segStart,   #795548, "solid")
lSup    = f_sync_day_line(lSup,    showDailySR, lastSup,   segStart,   #795548, "solid")

lAsiaHigh = f_sync_day_line(lAsiaHigh, showAsiaHL and asiaStarted, asiaHigh, asiaSegStart, asiaCol, "dotted")
lAsiaLow  = f_sync_day_line(lAsiaLow,  showAsiaHL and asiaStarted, asiaLow,  asiaSegStart, asiaCol, "dotted")
lAsiaMid  = f_sync_day_line(lAsiaMid,  showAsiaHL and asiaStarted, asiaMid,  asiaSegStart, asiaCol, "dashed")
lLonHigh  = f_sync_day_line(lLonHigh,  showLonHL  and lonStarted,  lonHigh,  lonStartBar,  lonCol,  "dotted")
lLonLow   = f_sync_day_line(lLonLow,   showLonHL  and lonStarted,  lonLow,   lonStartBar,  lonCol,  "dotted")
lNyHigh   = f_sync_day_line(lNyHigh,   showNyHL   and nyStarted,   nyHigh,   nyStartBar,   nyCol,   "dotted")
lNyLow    = f_sync_day_line(lNyLow,    showNyHL   and nyStarted,   nyLow,    nyStartBar,   nyCol,   "dotted")

// Asian Session rectangle strictly from session start to session end (no EOD extension)
showAsiaBox = showAsiaHL and asiaStarted
if showAsiaBox
    if na(boxAsia)
        boxAsia = box(asiaStartBar, asiaHigh, asiaEndBar, asiaLow, fade(#90a4ae, 25), border = asiaCol, width = 1)
    else
        boxAsia.left = asiaStartBar
        boxAsia.top = asiaHigh
        boxAsia.right = asiaEndBar
        boxAsia.bottom = asiaLow
else if not na(boxAsia)
    boxAsia.remove()
    boxAsia = na

// Centered ASIAN SESSION label inside the Asia box
if showAsiaBox
    asiaMidBar   = trunc(round((asiaStartBar + asiaEndBar) / 2.0))
    asiaMidPrice = asiaMid
    if na(lblAsiaMid)
        lblAsiaMid = label("ASIAN SESSION", asiaMidPrice, x = asiaMidBar, shape = 'none', textColor = #1b5e20, size = 'm')
    else
        lblAsiaMid.x = asiaMidBar
        lblAsiaMid.price = asiaMidPrice
        lblAsiaMid.text = "ASIAN SESSION"
else if not na(lblAsiaMid)
    lblAsiaMid.remove()
    lblAsiaMid = na

lblYdHigh   = f_sync_lvl_label(lblYdHigh,   showYdHL and showLvlLabels,                 dayYdHigh, index + 1, ydCol,   "PDH")
lblYdLow    = f_sync_lvl_label(lblYdLow,    showYdHL and showLvlLabels,                 dayYdLow,  index + 1, ydCol,   "PDL")
lblAsiaHigh = f_sync_lvl_label(lblAsiaHigh, showAsiaHL and showLvlLabels and asiaStarted, asiaHigh,  index + 1, asiaCol, "ASH")
lblAsiaEq   = f_sync_lvl_label(lblAsiaEq,   showAsiaHL and showLvlLabels and asiaStarted, asiaMid,   index + 1, asiaCol, "AS EQ")
lblAsiaLow  = f_sync_lvl_label(lblAsiaLow,  showAsiaHL and showLvlLabels and asiaStarted, asiaLow,   index + 1, asiaCol, "ASL")
lblLonHigh  = f_sync_lvl_label(lblLonHigh,  showLonHL  and showLvlLabels and lonStarted,  lonHigh,   index + 1, lonCol,  "LOH")
lblLonLow   = f_sync_lvl_label(lblLonLow,   showLonHL  and showLvlLabels and lonStarted,  lonLow,    index + 1, lonCol,  "LOL")
lblNyHigh   = f_sync_lvl_label(lblNyHigh,   showNyHL   and showLvlLabels and nyStarted,   nyHigh,    index + 1, nyCol,   "NYH")
lblNyLow    = f_sync_lvl_label(lblNyLow,    showNyHL   and showLvlLabels and nyStarted,   nyLow,     index + 1, nyCol,   "NYL")

inTradeSess = not useSessGate or session(tradeSess, tzStr)

// ============================================================================
// 3. EMA BIAS, PERSISTENT CROSS STATE & KEY LEVEL ARRAY
// ============================================================================
ema8  = ema(close, fastLen)
ema21 = ema(close, slowLen)
atr   = max(atr(atrLen), tick)

bullEma = ema8 > ema21
bearEma = ema8 < ema21

// Detect exact 8/21 cloud flip and hold state until the opposite cross occurs
crossBuy  = crossUp(ema8, ema21)
crossSell = crossDown(ema8, ema21)

keep crossState = 0
if crossBuy
    crossState = 1
else if crossSell
    crossState = -1

newBuyCross  = crossBuy and nz(crossState[1], 0) != 1
newSellCross = crossSell and nz(crossState[1], 0) != -1

keyLevels = []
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
    keyLevels.push(lonLow)
if showNyHL and nyStarted
    keyLevels.push(nyHigh)
    keyLevels.push(nyLow)

// ============================================================================
// 4. BREAK -> RETEST -> RESUME STATE MACHINE
// ============================================================================
// State: 0 = idle, 1 = bull break armed, -1 = bear break armed
keep setupState    = 0
keep armedLevel    = na
keep retestTouched = false
keep retestExtreme = na

tol = atr * retestTol

// Detect fresh break of any key level aligned with 8/21 EMA
brokenBullLvl = na
brokenBearLvl = na

lvlCount = keyLevels.size
if lvlCount > 0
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

// Reset if EMA bias flips against the armed setup
if setupState == 1 and not bullEma
    setupState = 0
    armedLevel = na
if setupState == -1 and not bearEma
    setupState = 0
    armedLevel = na

longSignal  = false
shortSignal = false
sigStop    = na
sigTarget  = na

// Bullish retest & resumption
if setupState == 1 and not na(armedLevel)
    if low <= armedLevel + tol and close >= armedLevel - tol * 0.25
        retestTouched = true
        retestExtreme = na(retestExtreme) ? low : min(retestExtreme, low)
    if close < armedLevel - tol
        // Failed break / invalidation
        setupState = 0
        armedLevel = na
    else if retestTouched and inTradeSess and close > armedLevel and close > open and close > close[1]
        longSignal = true
        sigStop    = retestExtreme - atr * slBufferAtr
        // Next higher key level as target (fallback: 2R)
        nextUp = na
        if lvlCount > 0
            for i = 0 to lvlCount - 1
                lvl = keyLevels.get(i)
                if lvl > close + atr * 0.2
                    nextUp = na(nextUp) ? lvl : min(nextUp, lvl)
        risk = max(close - sigStop, tick)
        sigTarget  = na(nextUp) ? close + risk * 2.0 : nextUp
        setupState = 0
        armedLevel = na

// Bearish retest & resumption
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
        nextDn = na
        if lvlCount > 0
            for i = 0 to lvlCount - 1
                lvl = keyLevels.get(i)
                if lvl < close - atr * 0.2
                    nextDn = na(nextDn) ? lvl : max(nextDn, lvl)
        risk = max(sigStop - close, tick)
        sigTarget   = na(nextDn) ? close - risk * 2.0 : nextDn
        setupState  = 0
        armedLevel  = na

// ============================================================================
// 5. PLOTS, CROSS LABELS & LATEST SL/TP
// ============================================================================
pFast = line(showEmas ? ema8  : na, "8 EMA",  color = bullEma ? rgb(127, 159, 241) : #ef5350, width = 2)
pSlow = line(showEmas ? ema21 : na, "21 EMA", color = fade(#90a4ae, 85), width = 2)
fill(pFast, pSlow, color = showEmaFill ? (bullEma ? fade(#4a9cf9, 28) : bearEma ? fade(#ef5350, 12) : na) : na)

// Blue / Red Cloud Cross labels printed on the chart with timestamp + date + side
stampTxt = dateText(time, "HH:mm:ss\nd MMM yyyy", tzStr)
if showCrossSig and isClosed
    if newBuyCross
        label(stampTxt + "\nBuy", color = rgb(0, 30, 255), place = 'below', shape = 'tag', textColor = white, size = 'm')
    if newSellCross
        label(stampTxt + "\nSell", color = rgb(255, 0, 0), place = 'above', shape = 'tag', textColor = white, size = 'm')

// Break & Retest Entry Triangles (toggleable, OFF by default)
mark(longSignal and showBrArrows, rgb(0, 30, 255), shape = 'up', place = 'below', size = 'm', name = "8/21 B&R Long")
mark(shortSignal and showBrArrows, rgb(255, 0, 0), shape = 'down', place = 'above', size = 'm', name = "8/21 B&R Short")

keep slLine   = na
keep tpLine   = na
keep slLbl    = na
keep tpLbl    = na
slColor  = rgb(220, 0, 0)
tpColor  = rgb(0, 20, 140)
endBar   = index + 12

if showTargets and (longSignal or shortSignal)
    slLine.remove()
    tpLine.remove()
    slLbl.remove()
    tpLbl.remove()
    slLine = segment(index, sigStop, endBar, sigStop, 2, color = slColor, style = 'dashed')
    tpLine = segment(index, sigTarget, endBar, sigTarget, 2, color = tpColor, style = 'dashed')
    slLbl  = label("SL " + price(sigStop), sigStop, x = endBar, color = opacity(slColor, 85), place = 'right', shape = 'tag', textColor = white, size = 'm')
    tpLbl  = label("TP " + price(sigTarget), sigTarget, x = endBar, color = white, place = 'right', shape = 'tag', textColor = tpColor, size = 'm')

keep stTbl = table('top right', borderWidth = 1)
if isLast
    biasTxt = bullEma ? "8 > 21 (BUY)" : bearEma ? "8 < 21 (SELL)" : "FLAT"
    biasBg  = bullEma ? fade(#00695c, 85) : bearEma ? fade(#b71c1c, 85) : fade(gray, 65)
    holdTxt = crossState == 1 ? "HOLD BUY" : crossState == -1 ? "HOLD SELL" : "WAIT CROSS"
    holdBg  = crossState == 1 ? fade(#00897b, 85) : crossState == -1 ? fade(#c62828, 85) : fade(gray, 65)
    armTxt  = setupState == 1 ? "RETEST LONG" : setupState == -1 ? "RETEST SHORT" : "WAIT BREAK"

    stTbl.set(0, 0, "EMA Bias", color = white, background = fade(#363A45, 75), size = 'm')
    stTbl.set(1, 0, biasTxt, color = white, background = biasBg, size = 'm')
    stTbl.set(0, 1, "Cloud State", color = white, background = fade(#363A45, 75), size = 'm')
    stTbl.set(1, 1, holdTxt, color = white, background = holdBg, size = 'm')
    stTbl.set(0, 2, "Setup", color = white, background = fade(#363A45, 75), size = 'm')
    stTbl.set(1, 2, armTxt, color = white, background = fade(#363A45, 60), size = 'm')

// ============================================================================
// 6. ALERTS
// ============================================================================
alert(newBuyCross, "cxfx 8/21 Cloud flipped BUY.", name = "8/21 Cloud Cross BUY")
alert(newSellCross, "cxfx 8/21 Cloud flipped SELL.", name = "8/21 Cloud Cross SELL")
alert(longSignal, "cxfx 8/21 B&R triggered LONG setup.", name = "8/21 Break & Retest Long")
alert(shortSignal, "cxfx 8/21 B&R triggered SHORT setup.", name = "8/21 Break & Retest Short")

if isClosed
    if newBuyCross
        alert(stampTxt + "\nBuy")
    if newSellCross
        alert(stampTxt + "\nSell")
    if longSignal
        alert(stampTxt + "\nBuy (B&R)")
    if shortSignal
        alert(stampTxt + "\nSell (B&R)")
