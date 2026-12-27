// Pravex script v1
indicator('cxfx Major Sweep Levels', overlay = true, format = 'price', pine = true)

// ════════════════════════════════════════════════════════════════════════════
// 1. Visibility & Labels
// ════════════════════════════════════════════════════════════════════════════
grp_disp       = 'Key Levels - Visibility & Labels'
showPD         = input.bool(true,  'Show PDH / PDL', group = grp_disp)
showAsia       = input.bool(true,  'Show Asia High / Low', group = grp_disp)
showLondon     = input.bool(true,  'Show London High / Low', group = grp_disp)
showNY         = input.bool(true,  'Show New York High / Low', group = grp_disp)
showSweepMarks = input.bool(true,  'Show Sweep Markers on Chart', group = grp_disp)
lblPos         = input('Center', 'Level Label Position', options = ['Center', 'Right'], group = grp_disp)
lvlLblSizeOpt  = input('Small', 'Level Label Size', options = ['Tiny', 'Small', 'Normal', 'Large'], group = grp_disp)
showPrice      = input.bool(true,  'Show Price Above/Below Title', group = grp_disp)
priceAbove     = input.bool(true,  'Place Price Above Title (false = Below)', group = grp_disp)
showTrigTime   = input.bool(true,  'Show Triggered Time in Label', group = grp_disp)
extendBars     = input.int(2,      'Extend Level Lines Right (bars)', min = 0, max = 50, group = grp_disp)

// ════════════════════════════════════════════════════════════════════════════
// 2. Session Times & Timezone (SAST / NY / UTC)
// ════════════════════════════════════════════════════════════════════════════
grp_sess     = 'Key Levels - Session Times'
tzPreset     = input('SAST (UTC+2)', 'Session Timezone Preset', options = ['SAST (UTC+2)', 'America/New_York', 'UTC', 'Custom'], group = grp_sess)
customSessTz = input('Africa/Johannesburg', 'Custom Timezone (if Custom)', tip = "Example: 'Africa/Johannesburg', 'America/New_York', or 'UTC'", group = grp_sess)
asiaSess     = input.session('0000-0800', 'Asia Session', group = grp_sess)
londonSess   = input.session('0800-1600', 'London Session', group = grp_sess)
nySess       = input.session('1300-2100', 'New York Session', group = grp_sess)

// ════════════════════════════════════════════════════════════════════════════
// 3. Colors & Line Widths
// ════════════════════════════════════════════════════════════════════════════
grp_col      = 'Key Levels - Colors'
pdColor      = input.color(rgb(13, 43, 107),  'PDH / PDL (Dark Navy Blue)', group = grp_col)
asiaColor    = input.color(rgb(94, 42, 132),  'Asia (Deep Purple)', group = grp_col)
londonColor  = input.color(rgb(27, 94, 153),  'London (Royal Blue)', group = grp_col)
nyColor      = input.color(rgb(57, 30, 128),  'New York (Dark Indigo)', group = grp_col)
sweepBearCol = input.color(rgb(112, 26, 117), 'Bearish Sweep Marker', group = grp_col)
sweepBullCol = input.color(rgb(15, 76, 129),  'Bullish Sweep Marker', group = grp_col)
lblTextCol   = input.color(white,             'Level Label Text Color', group = grp_col)
pdWidth      = input.int(2, 'PDH / PDL Line Width', min = 1, max = 4, group = grp_col)
sessWidth    = input.int(2, 'Session Line Width', min = 1, max = 4, group = grp_col)

// ════════════════════════════════════════════════════════════════════════════
// 4. Alerts Settings
// ════════════════════════════════════════════════════════════════════════════
grp_alert      = 'Alerts'
alertTz        = input('', 'Alert Timezone (blank = chart TZ)', group = grp_alert)
useSweepAlerts = input.bool(true, 'Enable Sweep Dynamic alert()', group = grp_alert)
sweepOnClose   = input.bool(true, 'Require Close Back Inside Level (True Sweep)', group = grp_alert, tip = 'If unchecked, triggers immediately on a wick break.')

// ════════════════════════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════════════════════════
sessTz = switch tzPreset
    'SAST (UTC+2)'     => 'Africa/Johannesburg'
    'America/New_York' => 'America/New_York'
    'UTC'              => 'UTC'
    =>                    customSessTz

activeTz = alertTz != '' ? alertTz : timezone

lvlLblSize = switch lvlLblSizeOpt
    'Tiny'   => 'xs'
    'Small'  => 's'
    'Normal' => 'm'
    =>          'l'

fmtTime(ts) =>
    na(ts) ? '' : dateText(ts, 'HH:mm', sessTz)

fmtLabel(name, price, trigTs) =>
    priceStr = price(price)
    timeStr  = showTrigTime and not na(trigTs) ? fmtTime(trigTs) : ''
    line1    = showPrice and priceAbove ? priceStr : name
    line2    = showPrice and priceAbove ? name : (showPrice ? priceStr : '')
    out      = line1
    if showPrice and not priceAbove
        out = out + '\n' + line2
    else if showPrice and priceAbove
        out = out + '\n' + line2
    if timeStr != ''
        out = out + '\n' + timeStr
    out

getLabelX(x1, x2) =>
    lblPos == 'Center' ? trunc(round((x1 + x2) / 2)) : x2

isHighSwept(lvl) =>
    not na(lvl) and (sweepOnClose ? (high > lvl and close < lvl) : (high > lvl))

isLowSwept(lvl) =>
    not na(lvl) and (sweepOnClose ? (low < lvl and close > lvl) : (low < lvl))

// ════════════════════════════════════════════════════════════════════════════
// Key Levels (PDH/PDL, Asia, London, New York)
// ════════════════════════════════════════════════════════════════════════════
[pdh, pdl] = [tf('1D', high)[1], tf('1D', low)[1]]

keep pdStartX   = na
keep pdTrigTime = na
keep pdhLine    = na
keep pdlLine    = na
keep pdhLbl     = na
keep pdlLbl     = na
keep pdhSwept   = false
keep pdlSwept   = false

if newDay
    pdhSwept   = false
    pdlSwept   = false
    pdTrigTime = time

if showPD and not na(pdh) and not na(pdl)
    if newDay or na(pdhLine)
        pdStartX   = index
        pdTrigTime = na(pdTrigTime) ? time : pdTrigTime
        pdhLine    = segment(index, pdh, index + extendBars, pdh, color = pdColor, width = pdWidth, style = 'solid')
        pdlLine    = segment(index, pdl, index + extendBars, pdl, color = pdColor, width = pdWidth, style = 'solid')
        pdhLbl     = label(fmtLabel('PDH', pdh, pdTrigTime), pdh, color = pdColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
        pdlLbl     = label(fmtLabel('PDL', pdl, pdTrigTime), pdl, color = pdColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
    else
        x2 = index + extendBars
        pdhLine.x1 = pdStartX; pdhLine.y1 = pdh
        pdhLine.x2 = x2; pdhLine.y2 = pdh
        pdlLine.x1 = pdStartX; pdlLine.y1 = pdl
        pdlLine.x2 = x2; pdlLine.y2 = pdl
        lx = getLabelX(pdStartX, x2)
        pdhLbl.x = lx; pdhLbl.price = pdh
        pdhLbl.text = fmtLabel('PDH', pdh, pdTrigTime)
        pdlLbl.x = lx; pdlLbl.price = pdl
        pdlLbl.text = fmtLabel('PDL', pdl, pdTrigTime)

// Asia
inAsia    = (timeframeMinutes < 1440) and session(asiaSess, sessTz)
asiaStart = inAsia and not inAsia[1]

keep asiaHi        = na
keep asiaLo        = na
keep asiaHiTime    = na
keep asiaLoTime    = na
keep asiaStartX    = na
keep asiaHiLine    = na
keep asiaLoLine    = na
keep asiaHiLbl     = na
keep asiaLoLbl     = na
keep asiaHiSwept   = false
keep asiaLoSwept   = false

if asiaStart
    asiaHi      = high
    asiaLo      = low
    asiaHiTime  = time
    asiaLoTime  = time
    asiaStartX  = index
    asiaHiSwept = false
    asiaLoSwept = false
    if showAsia
        asiaHiLine = segment(index, asiaHi, index + extendBars, asiaHi, color = asiaColor, width = sessWidth, style = 'dashed')
        asiaLoLine = segment(index, asiaLo, index + extendBars, asiaLo, color = asiaColor, width = sessWidth, style = 'dashed')
        asiaHiLbl  = label(fmtLabel('AS HI', asiaHi, asiaHiTime), asiaHi, color = asiaColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
        asiaLoLbl  = label(fmtLabel('AS LO', asiaLo, asiaLoTime), asiaLo, color = asiaColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
else if (timeframeMinutes < 1440) and not na(asiaHi)
    if inAsia
        if high > asiaHi
            asiaHi     = high
            asiaHiTime = time
        if low < asiaLo
            asiaLo     = low
            asiaLoTime = time
    if showAsia and not na(asiaHiLine)
        x2 = index + extendBars
        asiaHiLine.x1 = asiaStartX; asiaHiLine.y1 = asiaHi
        asiaHiLine.x2 = x2; asiaHiLine.y2 = asiaHi
        asiaLoLine.x1 = asiaStartX; asiaLoLine.y1 = asiaLo
        asiaLoLine.x2 = x2; asiaLoLine.y2 = asiaLo
        lx = getLabelX(asiaStartX, x2)
        asiaHiLbl.x = lx; asiaHiLbl.price = asiaHi
        asiaHiLbl.text = fmtLabel('AS HI', asiaHi, asiaHiTime)
        asiaLoLbl.x = lx; asiaLoLbl.price = asiaLo
        asiaLoLbl.text = fmtLabel('AS LO', asiaLo, asiaLoTime)

// London
inLondon    = (timeframeMinutes < 1440) and session(londonSess, sessTz)
londonStart = inLondon and not inLondon[1]

keep londonHi      = na
keep londonLo      = na
keep londonHiTime  = na
keep londonLoTime  = na
keep londonStartX  = na
keep londonHiLine  = na
keep londonLoLine  = na
keep londonHiLbl   = na
keep londonLoLbl   = na
keep londonHiSwept = false
keep londonLoSwept = false

if londonStart
    londonHi      = high
    londonLo      = low
    londonHiTime  = time
    londonLoTime  = time
    londonStartX  = index
    londonHiSwept = false
    londonLoSwept = false
    if showLondon
        londonHiLine = segment(index, londonHi, index + extendBars, londonHi, color = londonColor, width = sessWidth, style = 'dotted')
        londonLoLine = segment(index, londonLo, index + extendBars, londonLo, color = londonColor, width = sessWidth, style = 'dotted')
        londonHiLbl  = label(fmtLabel('LO HI', londonHi, londonHiTime), londonHi, color = londonColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
        londonLoLbl  = label(fmtLabel('LO LO', londonLo, londonLoTime), londonLo, color = londonColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
else if (timeframeMinutes < 1440) and not na(londonHi)
    if inLondon
        if high > londonHi
            londonHi     = high
            londonHiTime = time
        if low < londonLo
            londonLo     = low
            londonLoTime = time
    if showLondon and not na(londonHiLine)
        x2 = index + extendBars
        londonHiLine.x1 = londonStartX; londonHiLine.y1 = londonHi
        londonHiLine.x2 = x2; londonHiLine.y2 = londonHi
        londonLoLine.x1 = londonStartX; londonLoLine.y1 = londonLo
        londonLoLine.x2 = x2; londonLoLine.y2 = londonLo
        lx = getLabelX(londonStartX, x2)
        londonHiLbl.x = lx; londonHiLbl.price = londonHi
        londonHiLbl.text = fmtLabel('LO HI', londonHi, londonHiTime)
        londonLoLbl.x = lx; londonLoLbl.price = londonLo
        londonLoLbl.text = fmtLabel('LO LO', londonLo, londonLoTime)

// New York
inNY    = (timeframeMinutes < 1440) and session(nySess, sessTz)
nyStart = inNY and not inNY[1]

keep nyHi        = na
keep nyLo        = na
keep nyHiTime    = na
keep nyLoTime    = na
keep nyStartX    = na
keep nyHiLine    = na
keep nyLoLine    = na
keep nyHiLbl     = na
keep nyLoLbl     = na
keep nyHiSwept   = false
keep nyLoSwept   = false

if nyStart
    nyHi      = high
    nyLo      = low
    nyHiTime  = time
    nyLoTime  = time
    nyStartX  = index
    nyHiSwept = false
    nyLoSwept = false
    if showNY
        nyHiLine = segment(index, nyHi, index + extendBars, nyHi, 1, color = nyColor, style = 'solid')
        nyLoLine = segment(index, nyLo, index + extendBars, nyLo, 1, color = nyColor, style = 'solid')
        nyHiLbl  = label(fmtLabel('NY HI', nyHi, nyHiTime), nyHi, color = nyColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
        nyLoLbl  = label(fmtLabel('NY LO', nyLo, nyLoTime), nyLo, color = nyColor, place = 'center', shape = 'tag', textColor = lblTextCol, size = lvlLblSize)
else if (timeframeMinutes < 1440) and not na(nyHi)
    if inNY
        if high > nyHi
            nyHi     = high
            nyHiTime = time
        if low < nyLo
            nyLo     = low
            nyLoTime = time
    if showNY and not na(nyHiLine)
        x2 = index + extendBars
        nyHiLine.x1 = nyStartX; nyHiLine.y1 = nyHi
        nyHiLine.x2 = x2; nyHiLine.y2 = nyHi
        nyLoLine.x1 = nyStartX; nyLoLine.y1 = nyLo
        nyLoLine.x2 = x2; nyLoLine.y2 = nyLo
        lx = getLabelX(nyStartX, x2)
        nyHiLbl.x = lx; nyHiLbl.price = nyHi
        nyHiLbl.text = fmtLabel('NY HI', nyHi, nyHiTime)
        nyLoLbl.x = lx; nyLoLbl.price = nyLo
        nyLoLbl.text = fmtLabel('NY LO', nyLo, nyLoTime)

// ════════════════════════════════════════════════════════════════════════════
// Sweep Detection & Markers
// ════════════════════════════════════════════════════════════════════════════
trigPDH   = (timeframeMinutes < 1440) and not pdhSwept and isHighSwept(pdh)
trigPDL   = (timeframeMinutes < 1440) and not pdlSwept and isLowSwept(pdl)
trigAsiaH = (timeframeMinutes < 1440) and not inAsia and not asiaHiSwept and isHighSwept(asiaHi)
trigAsiaL = (timeframeMinutes < 1440) and not inAsia and not asiaLoSwept and isLowSwept(asiaLo)
trigLonH  = (timeframeMinutes < 1440) and not inLondon and not londonHiSwept and isHighSwept(londonHi)
trigLonL  = (timeframeMinutes < 1440) and not inLondon and not londonLoSwept and isLowSwept(londonLo)
trigNYH   = (timeframeMinutes < 1440) and not inNY and not nyHiSwept and isHighSwept(nyHi)
trigNYL   = (timeframeMinutes < 1440) and not inNY and not nyLoSwept and isLowSwept(nyLo)

if isClosed or not sweepOnClose
    if trigPDH
        pdhSwept = true
    if trigPDL
        pdlSwept = true
    if trigAsiaH
        asiaHiSwept = true
    if trigAsiaL
        asiaLoSwept = true
    if trigLonH
        londonHiSwept = true
    if trigLonL
        londonLoSwept = true
    if trigNYH
        nyHiSwept = true
    if trigNYL
        nyLoSwept = true

anyBearSweep = trigPDH or trigAsiaH or trigLonH or trigNYH
anyBullSweep = trigPDL or trigAsiaL or trigLonL or trigNYL

mark(showSweepMarks and anyBearSweep, 'SWP', color = sweepBearCol, shape = 'down', place = 'above', textColor = sweepBearCol, size = 'm', name = 'Bearish Sweep')
mark(showSweepMarks and anyBullSweep, 'SWP', color = sweepBullCol, shape = 'up', place = 'below', textColor = sweepBullCol, size = 'm', name = 'Bullish Sweep')

// ════════════════════════════════════════════════════════════════════════════
// Alerts
// ════════════════════════════════════════════════════════════════════════════
alert(trigPDH, '{{ticker}} {{interval}}: Previous Day High swept!', name = 'PDH Swept (Bearish)')
alert(trigPDL, '{{ticker}} {{interval}}: Previous Day Low swept!', name = 'PDL Swept (Bullish)')
alert(trigAsiaH, '{{ticker}} {{interval}}: Asia High swept!', name = 'Asia High Swept (Bearish)')
alert(trigAsiaL, '{{ticker}} {{interval}}: Asia Low swept!', name = 'Asia Low Swept (Bullish)')
alert(trigLonH, '{{ticker}} {{interval}}: London High swept!', name = 'London High Swept (Bearish)')
alert(trigLonL, '{{ticker}} {{interval}}: London Low swept!', name = 'London Low Swept (Bullish)')
alert(trigNYH, '{{ticker}} {{interval}}: New York High swept!', name = 'NY High Swept (Bearish)')
alert(trigNYL, '{{ticker}} {{interval}}: New York Low swept!', name = 'NY Low Swept (Bullish)')
alert(anyBearSweep, '{{ticker}} {{interval}}: A key High liquidity level was swept!', name = 'Any High Swept (Bearish)')
alert(anyBullSweep, '{{ticker}} {{interval}}: A key Low liquidity level was swept!', name = 'Any Low Swept (Bullish)')

if useSweepAlerts and (not sweepOnClose or isClosed)
    swpDt = dateText(time, 'yyyy-MM-dd HH:mm:ss', activeTz)
    if trigPDH
        alert(ticker + ' (' + timeframe + '): PDH Swept @ ' + price(pdh) + ' | ' + swpDt)
    if trigPDL
        alert(ticker + ' (' + timeframe + '): PDL Swept @ ' + price(pdl) + ' | ' + swpDt)
    if trigAsiaH
        alert(ticker + ' (' + timeframe + '): Asia High Swept @ ' + price(asiaHi) + ' | ' + swpDt)
    if trigAsiaL
        alert(ticker + ' (' + timeframe + '): Asia Low Swept @ ' + price(asiaLo) + ' | ' + swpDt)
    if trigLonH
        alert(ticker + ' (' + timeframe + '): London High Swept @ ' + price(londonHi) + ' | ' + swpDt)
    if trigLonL
        alert(ticker + ' (' + timeframe + '): London Low Swept @ ' + price(londonLo) + ' | ' + swpDt)
    if trigNYH
        alert(ticker + ' (' + timeframe + '): NY High Swept @ ' + price(nyHi) + ' | ' + swpDt)
    if trigNYL
        alert(ticker + ' (' + timeframe + '): NY Low Swept @ ' + price(nyLo) + ' | ' + swpDt)
