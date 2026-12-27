// Pravex script v1
// This Pine Script® code is subject to the terms of the Mozilla Public License 2.0 at https://mozilla.org/MPL/2.0/
// © shamleytitus

indicator("cxfx Fibonacci & Daily Levels", overlay = true, pine = true)

// ==========================================
// 1. USER INPUTS & SESSION TIMEZONE (SAST / NY)
// ==========================================
grp_tz = "Session Timezone (SAST / NY)"
tzModeInput = input("SAST", "Active Timezone", options = ["SAST", "NY"], group = grp_tz)
activeTz = tzModeInput == "SAST" ? "Africa/Johannesburg" : "America/New_York"

grp_fib = "Fibonacci & OTE Box"
showFibSetup = input.bool(true, "Show Fib / OTE Box & Levels", group = grp_fib)
fibMode = input("Auto Swing", "Fib Anchor Mode", options = ["Auto Swing", "Manual Anchors"], group = grp_fib)
swingLookback = input.int(25, "Auto Swing Lookback Bars", min = 2, max = 200, group = grp_fib)
manualLowPrice = input.float(3570.54, "Manual Low (1.0)", step = 0.01, group = grp_fib)
manualHighPrice = input.float(3778.13, "Manual High (0.0)", step = 0.01, group = grp_fib)
manualSpanBars = input.int(40, "Manual Span Bars (Left from Current)", min = 5, max = 300, group = grp_fib)
showDiagLine = input.bool(true, "Show Dashed Diagonal Line", group = grp_fib)
showRangeBox = input.bool(true, "Show Shaded Range Box", group = grp_fib)
showOteFill = input.bool(true, "Show OTE Zone Fill (0.62 - 0.785)", group = grp_fib)

grp_lvl = "Daily Levels (PDH, PDL, DH, 50%, DL)"
showPDH = input.bool(true, "Show PDH", group = grp_lvl)
showPDL = input.bool(true, "Show PDL", group = grp_lvl)
showDH = input.bool(true, "Show DH", group = grp_lvl)
showMidDL = input.bool(true, "Show 50% (DH & DL)", group = grp_lvl)
showDL = input.bool(true, "Show DL", group = grp_lvl)
dailyLineBars = input.int(45, "Daily Line Length (Bars Right-to-Left)", min = 5, max = 300, group = grp_lvl)
rightOffsetBars = input.int(2, "Right Edge Offset (Bars)", min = 0, max = 50, group = grp_lvl)
rightTextOffsetBars = input.int(2, "Label Right Offset From Line (Bars)", min = 1, max = 30, group = grp_lvl)

grp_fvg = "FVG & Overlap Significance"
enableFVG = input.bool(true, "Enable FVG & Overlap Zones", group = grp_fvg)
lookbackDays = input.int(14, "FVG Lookback Days", min = 1, max = 365, group = grp_fvg)
showFvgLabels = input.bool(true, "Show High & Bottom on Unmitigated FVGs", group = grp_fvg)
bullFvgBorder = input.color(#2196F3, "Bullish FVG Border", group = grp_fvg)
bearFvgBorder = input.color(red, "Bearish FVG Border", group = grp_fvg)
bullFvgFill = input.color(fade(#2196F3, 30), "Bullish FVG Fill", group = grp_fvg)
bearFvgFill = input.color(fade(red, 30), "Bearish FVG Fill", group = grp_fvg)
sigBoxColor = input.color(yellow, "Overlap Significance Box Color", group = grp_fvg)
sigBoxWidth = input.int(2, "Overlap Significance Box Width", min = 1, max = 5, group = grp_fvg)
sigPaddingTicks = input.int(20, "Overlap Padding (Ticks)", min = 0, max = 5000, group = grp_fvg)

grp_style = "Line & Label Styling"
dailyLineColor = input.color(yellow, "Daily Line Color", group = grp_style)
dailyLineWidth = input.int(2, "Daily Line Width (px)", min = 1, max = 5, group = grp_style)
dailyTextColor = input.color(#363A45, "Daily Text Color", group = grp_style)

// ==========================================
// 2. DAILY SESSION CALCULATIONS IN SELECTED TZ
// ==========================================
dayKey = startOf('1D', activeTz)
isNewDay = change(dayKey) != 0

keep curDH = na
keep curDL = na
keep prevDH = na
keep prevDL = na

if isNewDay or na(curDH) or na(curDL)
    if not na(curDH) and not na(curDL)
        prevDH = curDH
        prevDL = curDL
    curDH = high
    curDL = low
else
    curDH = max(curDH, high)
    curDL = min(curDL, low)

dhMid50 = (not na(curDH) and not na(curDL)) ? (curDH + curDL) * 0.5 : na

// ==========================================
// 3. FIBONACCI / OTE SWING ANCHORS
// ==========================================
autoLowVal = lowest(low, swingLookback)
autoHighVal = highest(high, swingLookback)
autoLowOffset = -lowestBars(low, swingLookback)   // negative or 0 offset
autoHighOffset = -highestBars(high, swingLookback) // negative or 0 offset

lowBarIdx = fibMode == "Auto Swing" ? index + autoLowOffset : max(0, index - manualSpanBars)
highBarIdx = fibMode == "Auto Swing" ? index + autoHighOffset : index
fibLow = fibMode == "Auto Swing" ? autoLowVal : manualLowPrice
fibHigh = fibMode == "Auto Swing" ? autoHighVal : manualHighPrice

// Ensure chronological order for box/diagonal drawing and extend 2 candles right of Index Candle
startBar = min(lowBarIdx, highBarIdx)
endBar = max(lowBarIdx, highBarIdx)
fibRightBar = index + 2
fibSpan = fibHigh - fibLow

lvl000 = fibHigh
lvl062 = fibHigh - fibSpan * 0.62
lvl0705 = fibHigh - fibSpan * 0.705
lvl0785 = fibHigh - fibSpan * 0.785
lvl100 = fibLow

// ==========================================
// 4. FVG & OVERLAP HISTORY BUFFER
// ==========================================

secPerBar   = max(60, (timeframeMs / 1000))
barsPerDay  = max(1, 86400 / secPerBar)
maxHistCap  = min(20000, max(5005, barsPerDay * lookbackDays + 50))
bufReqBars  = min(index, min(5000, barsPerDay * lookbackDays + 10))
lookbackMs  = lookbackDays * 86400 * 1000
cutoffTs    = lastTime - lookbackMs

_bufT = time[bufReqBars]
_bufH = high[bufReqBars]
_bufL = low[bufReqBars]
_bufC = close[bufReqBars]
keep _keepAlive = 0.0
_keepAlive = _bufT * 0.0 + _bufH * 0.0 + _bufL * 0.0 + _bufC * 0.0

keep histTime  = []
keep histHigh  = []
keep histLow   = []
keep histClose = []

if isClosed
    histTime.push(time)
    histHigh.push(high)
    histLow.push(low)
    histClose.push(close)
    while histTime.size > maxHistCap
        histTime.shift()
        histHigh.shift()
        histLow.shift()
        histClose.shift()

// ==========================================
// 5. HELPER: RIGHT-TO-LEFT LINE + CENTERED LABEL RIGHT OF LINE
// ==========================================
f_drawRightToLeftLevel(enabled, priceVal, titleText, prevLine, prevLabel) =>
    outLine = prevLine
    outLabel = prevLabel
    if not na(outLine)
        outLine.remove()
        outLine = na
    if not na(outLabel)
        outLabel.remove()
        outLabel = na

    if enabled and not na(priceVal) and isLast
        xRight = index + rightOffsetBars
        xLeft = max(0, xRight - dailyLineBars)
        xLabelRight = xRight + rightTextOffsetBars

        // Plot from right edge of line to the left
        outLine = segment(xRight, priceVal, xLeft, priceVal, color = dailyLineColor, width = dailyLineWidth, style = 'solid')

        // Price level text in black, to the right of the line and vertically centered on the same price plane
        lblText = titleText + " (" + price(priceVal) + ")"
        outLabel = label(lblText, priceVal, x = xLabelRight, shape = 'none', textColor = dailyTextColor, size = 'm', align = 'left')
    [outLine, outLabel]

// ==========================================
// 6. DRAW FIBONACCI / OTE, FVG & OVERLAP STRUCTURE ON LAST BAR
// ==========================================
keep rangeBox = na
keep oteBox = na
keep diagLine = na
keep l000 = na
keep l062 = na
keep l0705 = na
keep l0785 = na
keep l100 = na
keep lb000 = na
keep lb062 = na
keep lb0705 = na
keep lb0785 = na
keep lb100 = na
keep fvgBoxes = []
keep fvgLabels = []

if isLast
    rangeBox.remove()
    oteBox.remove()
    diagLine.remove()
    l000.remove()
    l062.remove()
    l0705.remove()
    l0785.remove()
    l100.remove()
    lb000.remove()
    lb062.remove()
    lb0705.remove()
    lb0785.remove()
    lb100.remove()

    while fvgBoxes.size > 0
        fvgBoxes.pop().remove()
    while fvgLabels.size > 0
        fvgLabels.pop().remove()

    rangeBox = na
    oteBox = na
    diagLine = na
    l000 = na
    l062 = na
    l0705 = na
    l0785 = na
    l100 = na
    lb000 = na
    lb062 = na
    lb0705 = na
    lb0785 = na
    lb100 = na

    if showFibSetup and fibSpan > 0 and endBar > startBar
        if showRangeBox
            rangeBox = box(startBar, fibHigh, fibRightBar, fibLow, fade(gray, 16), border = fade(gray, 35), width = 1)

        if showOteFill
            oteBox = box(startBar, lvl062, fibRightBar, lvl0785, fade(red, 18), border = fade(red, 40), width = 1)

        if showDiagLine
            bullSwing = lowBarIdx < highBarIdx
            yStart = bullSwing ? fibLow : fibHigh
            yEnd = bullSwing ? fibHigh : fibLow
            diagLine = segment(startBar, yStart, endBar, yEnd, fade(#363A45, 65), 1, style = 'dashed')

        labelX = fibRightBar + rightTextOffsetBars
        l000 = segment(startBar, lvl000, fibRightBar, lvl000, fade(#363A45, 50), 1)
        l062 = segment(startBar, lvl062, fibRightBar, lvl062, fade(red, 65), 1)
        l0705 = segment(startBar, lvl0705, fibRightBar, lvl0705, fade(red, 65), 1)
        l0785 = segment(startBar, lvl0785, fibRightBar, lvl0785, fade(red, 65), 1)
        l100 = segment(startBar, lvl100, fibRightBar, lvl100, fade(#363A45, 50), 1)

        lb000 = label("0 (" + price(lvl000) + ")", lvl000, x = labelX, shape = 'none', textColor = #363A45, size = 'm', align = 'left')
        lb062 = label("0.62 (" + price(lvl062) + ")", lvl062, x = labelX, shape = 'none', textColor = red, size = 'm', align = 'left')
        lb0705 = label("0.705 (" + price(lvl0705) + ")", lvl0705, x = labelX, shape = 'none', textColor = red, size = 'm', align = 'left')
        lb0785 = label("0.785 (" + price(lvl0785) + ")", lvl0785, x = labelX, shape = 'none', textColor = red, size = 'm', align = 'left')
        lb100 = label("1 (" + price(lvl100) + ")", lvl100, x = labelX, shape = 'none', textColor = #363A45, size = 'm', align = 'left')

    // FVG Detector & Opposite-Polarity Overlap Significance Zones
    availBars = histTime.size
    maxWindow = min(availBars, min(20000, barsPerDay * lookbackDays + 5))

    if enableFVG and index >= 10 and maxWindow >= 6
        winStart = availBars - maxWindow
        wTime  = []
        wHigh  = []
        wLow   = []
        wClose = []

        for pos = winStart to availBars - 1
            wTime.push(histTime.get(pos))
            wHigh.push(histHigh.get(pos))
            wLow.push(histLow.get(pos))
            wClose.push(histClose.get(pos))

        winCount = wTime.size
        allFVGs = []

        for idx = 2 to winCount - 2
            tStart = wTime.get(idx - 2)
            if tStart < cutoffTs
                continue

            lCur   = wLow.get(idx)
            hCur   = wHigh.get(idx)
            hPrev2 = wHigh.get(idx - 2)
            lPrev2 = wLow.get(idx - 2)

            isBullGap = lCur > hPrev2
            isBearGap = hCur < lPrev2

            if isBullGap or isBearGap
                isBull         = isBullGap
                fullTop       = isBull ? lCur : lPrev2
                fullBot       = isBull ? hPrev2 : hCur
                remTop        = fullTop
                remBot        = fullBot
                fullyMitigated = false

                for s = idx to winCount - 1
                    cBar = wClose.get(s)
                    lBar = wLow.get(s)
                    hBar = wHigh.get(s)

                    if isBull
                        if cBar < fullBot
                            fullyMitigated = true
                            break
                        if lBar < remTop
                            remTop = max(lBar, fullBot)
                        if remTop <= fullBot + tick
                            fullyMitigated = true
                            break
                    else
                        if cBar > fullTop
                            fullyMitigated = true
                            break
                        if hBar > remBot
                            remBot = min(hBar, fullTop)
                        if remBot >= fullTop - tick
                            fullyMitigated = true
                            break

                tCurBar  = wTime.get(idx)
                tLastBar = wTime.get(winCount - 1)

                item = { startTime: tStart, localIdx: idx, top: fullTop, bot: fullBot, fvgType: isBull ? 0 : 1, isMitigated: fullyMitigated }
                allFVGs.push(item)

                tRight    = fullyMitigated ? tCurBar : (tLastBar + secPerBar)
                drawTop = fullyMitigated ? fullTop : remTop
                drawBot = fullyMitigated ? fullBot : remBot

                bFill = box(tStart, drawTop, tRight, drawBot, color = isBull ? bullFvgFill : bearFvgFill, border = fade(isBull ? bullFvgBorder : bearFvgBorder, 0), width = 0)
                bBdr  = box(tStart, drawTop, tRight, drawBot, fade(#363A45, 0), border = isBull ? bullFvgBorder : bearFvgBorder, width = 1)
                fvgBoxes.push(bFill)
                fvgBoxes.push(bBdr)

                if showFvgLabels and not fullyMitigated
                    fvgSpan = max(drawTop - drawBot, tick * 2)
                    fvgPad  = max(tick * 2, min(fvgSpan * 0.025, tick * 6))
                    hiText = "H: " + price(drawTop)
                    loText = "L: " + price(drawBot)

                    lTop = label(hiText, drawTop + fvgPad, x = tRight, color = fade(#363A45, 0), place = 'above', shape = 'tag', textColor = white, size = 's')
                    lBot = label(loText, drawBot - fvgPad, x = tRight, color = fade(#363A45, 0), place = 'below', shape = 'tag', textColor = white, size = 's')
                    fvgLabels.push(lTop)
                    fvgLabels.push(lBot)

        fvgCount = allFVGs.size
        if fvgCount > 1
            padVal = sigPaddingTicks * tick
            tLastBar = wTime.get(winCount - 1)
            extRight = tLastBar + (5 * secPerBar)

            for j = fvgCount - 1 to 0
                curFvg = allFVGs.get(j)
                if curFvg.isMitigated
                    continue

                for i = j - 1 to 0
                    prevFvg = allFVGs.get(i)
                    if prevFvg.fvgType == curFvg.fvgType
                        continue
                    if not prevFvg.isMitigated
                        continue

                    interTop = min(prevFvg.top, curFvg.top)
                    interBot = max(prevFvg.bot, curFvg.bot)

                    if interTop > (interBot + 2.0 * tick)
                        startChk    = min(prevFvg.localIdx, curFvg.localIdx)
                        endChk      = max(prevFvg.localIdx, curFvg.localIdx)
                        zoneIsVoid = true

                        tolerance = (interTop - interBot) * 0.15
                        if startChk + 1 <= endChk - 3
                            for k = startChk + 1 to endChk - 3
                                hK = wHigh.get(k)
                                lK = wLow.get(k)
                                if hK > (interBot + tolerance) and lK < (interTop - tolerance)
                                    zoneIsVoid = false
                                    break

                        if zoneIsVoid and endChk <= winCount - 1
                            for m = endChk to winCount - 1
                                lM = wLow.get(m)
                                hM = wHigh.get(m)
                                if lM < (interTop - tolerance) and hM > (interBot + tolerance)
                                    zoneIsVoid = false
                                    break

                        if not zoneIsVoid
                            continue

                        plotTop = interTop + padVal
                        plotBot = interBot - padVal
                        bSig = box(prevFvg.startTime, plotTop, extRight, plotBot, fade(#363A45, 0), border = sigBoxColor, width = sigBoxWidth)
                        fvgBoxes.push(bSig)
                        break

// ==========================================
// 7. DRAW DAILY LEVELS (PDH, PDL, DH, 50%, DL)
// ==========================================
keep lnPDH = na
keep lblPDH = na
keep lnPDL = na
keep lblPDL = na
keep lnDH = na
keep lblDH = na
keep lnMid = na
keep lblMid = na
keep lnDL = na
keep lblDL = na

[nPDH, lPDH] = f_drawRightToLeftLevel(showPDH, prevDH, "PDH", lnPDH, lblPDH)
[nPDL, lPDL] = f_drawRightToLeftLevel(showPDL, prevDL, "PDL", lnPDL, lblPDL)
[nDH, lDH]   = f_drawRightToLeftLevel(showDH, curDH, "DH", lnDH, lblDH)
[nMid, lMid] = f_drawRightToLeftLevel(showMidDL, dhMid50, "50% DH-DL", lnMid, lblMid)
[nDL, lDL]   = f_drawRightToLeftLevel(showDL, curDL, "DL", lnDL, lblDL)

lnPDH = nPDH
lblPDH = lPDH
lnPDL = nPDL
lblPDL = lPDL
lnDH = nDH
lblDH = lDH
lnMid = nMid
lblMid = lMid
lnDL = nDL
lblDL = lDL

// - - - - - - - - - - - - - - - - - - - - 
// End of the Shenanigans
// - - - - - - - - - - - - - - - - - - - -
