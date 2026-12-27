// Pravex script v1
// This Pine Script® code is subject to the terms of the Mozilla Public License 2.0
// https://mozilla.org/MPL/2.0/
indicator("cxfx Volume Imbalances", overlay = true, pine = true)

// ==========================================
// INPUTS
// ==========================================
grp_vi = "Volume Imbalance Settings"
showMitigated = input.bool(false, "Show Rebalanced / Mitigated VIs", group = grp_vi)
showLabels    = input.bool(true,  "Show Labels", group = grp_vi)
labelTicks    = input.int(15,    "Vertical Clearance (Ticks)", min = 0, max = 500, group = grp_vi)

grp_style = "Colors & Style"
bullFillCol = input.color(#15ff00, "Bullish VI Fill", group = grp_style)
bullBordCol = input.color(#15ff00, "Bullish VI Border", group = grp_style)
bearFillCol = input.color(#ff00cc, "Bearish VI Fill", group = grp_style)
bearBordCol = input.color(#ff00cc, "Bearish VI Border", group = grp_style)
lblSizeOpt  = input("Small", "Label Size", options = ["Tiny", "Small", "Normal"], group = grp_style)

f_lblSize() =>
    switch lblSizeOpt
        "Tiny"   => 'xs'
        "Small"  => 's'
        "Normal" => 'm'
        => 's'

// ==========================================
// VOLUME IMBALANCE TRACKING
// ==========================================

keep viList = []

bullGap = index > 0 and open > close[1]
bearGap = index > 0 and open < close[1]

vPad = labelTicks * tick

if bullGap or bearGap
    isBull = bullGap
    gapTop = isBull ? open     : close[1]
    gapBot = isBull ? close[1] : open
    xLeft  = index - 1
    xRight = index + 2
    fCol   = isBull ? bullFillCol : bearFillCol
    bCol   = isBull ? bullBordCol : bearBordCol
    tagTxt = isBull ? "Bull VI" : "Bear VI"

    bNew = box(xLeft, gapTop, xRight, gapBot, color = fCol, border = bCol, width = 1)

    lNew = na
    if showLabels
        yLbl = isBull ? (gapBot - vPad) : (gapTop + vPad)
        lNew = label(tagTxt, yLbl, x = xRight, color = fade(#363A45, 0), place = 'left', shape = 'tag', textColor = #363A45, size = f_lblSize())

    viList.push({ zBox: bNew, zLbl: lNew, top: gapTop, bot: gapBot, isBull: isBull, mitigated: false })

if viList.size > 0
    i = viList.size - 1
    while i >= 0
        item = viList.get(i)
        if not item.mitigated
            filled = item.isBull ? (low <= item.bot) : (high >= item.top)
            if filled
                if showMitigated
                    item.mitigated = true
                    lockRight = index
                    item.zBox.right = lockRight
                    baseCol = item.isBull ? bullBordCol : bearBordCol
                    item.zBox.color = opacity(baseCol, 25)
                    item.zBox.border = opacity(baseCol, 65)
                    if not na(item.zLbl)
                        item.zLbl.remove()
                        item.zLbl = na
                else
                    item.zBox.remove()
                    if not na(item.zLbl)
                        item.zLbl.remove()
                    viList.remove(i)
            else
                curRight = index + 2
                item.zBox.right = curRight
                if not na(item.zLbl)
                    item.zLbl.x = curRight
        i -= 1

while viList.size > 400
    oldest = viList.shift()
    oldest.zBox.remove()
    if not na(oldest.zLbl)
        oldest.zLbl.remove()
