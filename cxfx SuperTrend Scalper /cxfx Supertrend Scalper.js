// Pravex script v1

indicator("cxfx Supertrend Scalper", overlay = true, pine = true)

// T3 Function for main
_iT3(src, per, hot, clean) =>
    a = hot
    _c1 = -a * a * a
    _c2 = 3 * a * a + 3 * a * a * a
    _c3 = -6 * a * a - 3 * a - 3 * a * a * a
    _c4 = 1 + 3 * a + a * a * a + 3 * a * a
    alpha = 0.
    if (clean == "T3 New")
        alpha = 2.0 / (2.0 + (per - 1.0) / 2.0)
    else
        alpha = 2.0 / (1.0 + per)
    _t30 = src
    _t31 = src
    _t32 = src
    _t33 = src
    _t34 = src
    _t35 = src
    _t30 = nz(_t30[1]) + alpha * (src - nz(_t30[1]))
    _t31 = nz(_t31[1]) + alpha * (_t30 - nz(_t31[1]))
    _t32 = nz(_t32[1]) + alpha * (_t31 - nz(_t32[1]))
    _t33 = nz(_t33[1]) + alpha * (_t32 - nz(_t33[1]))
    _t34 = nz(_t34[1]) + alpha * (_t33 - nz(_t34[1]))
    _t35 = nz(_t35[1]) + alpha * (_t34 - nz(_t35[1]))
    out = _c1 * _t35 + _c2 * _t34 + _c3 * _t33 + _c4 * _t32
    lev0 = _t30
    lev1 = _t31
    lev2 = _t32
    lev3 = _t33
    lev4 = _t34
    lev5 = _t35
    [lev0, lev1, lev2, lev3, lev4, lev5]
// Smoothing functions
kama_smooth(src, fast, slow) =>
    keep kama = na
    change = abs(src - src[slow])
    vol = sum(abs(src - src[1]), slow)
    er = vol != 0 ? change / vol : 0
    fast_sc = 2.0 / (fast + 1.0)
    slow_sc = 2.0 / (slow + 1.0)
    sc = pow(er * (fast_sc - slow_sc) + slow_sc, 2)
    kama = nz(kama[1] + sc * (src - kama[1]), src)
    kama
t3_smooth(src, per, hot, clean) =>
    a = hot
    c1 = -a * a * a
    c2 = 3 * a * a + 3 * a * a * a
    c3 = -6 * a * a - 3 * a - 3 * a * a * a
    c4 = 1 + 3 * a + a * a * a + 3 * a * a
    alpha = clean == "T3 New" ? 2.0 / (2.0 + (per - 1.0) / 2.0) : 2.0 / (1.0 + per)
    keep e1 = na
    keep e2 = na
    keep e3 = na
    keep e4 = na
    keep e5 = na
    keep e6 = na
    e1 = nz(e1[1]) + alpha * (src - nz(e1[1]))
    e2 = nz(e2[1]) + alpha * (e1 - nz(e2[1]))
    e3 = nz(e3[1]) + alpha * (e2 - nz(e3[1]))
    e4 = nz(e4[1]) + alpha * (e3 - nz(e4[1]))
    e5 = nz(e5[1]) + alpha * (e4 - nz(e5[1]))
    e6 = nz(e6[1]) + alpha * (e5 - nz(e6[1]))
    c1 * e6 + c2 * e5 + c3 * e4 + c4 * e3
// T3 Inputs
smthtype = input("Kaufman", "Heikin-Ashi Better Calculation Type", options = ["AMA", "T3", "Kaufman"], group = "Source Settings")
srcin = input("Close", "Source", options = ["Close","Open","High","Low","Median","Typical","Weighted","Average","Average Median Body","Trend Biased","Trend Biased (Extreme)","HA Close","HA Open","HA High","HA Low","HAB Close","HAB Open","HAB High","HAB Low","HAB Median","HAB Typical","HAB Weighted","HAB Average","HAB Average Median Body","HAB Trend Biased","HAB Trend Biased (Extreme)"], group = "Source Settings")
amafl = input.int(2, "AMA Fast Length", min = 1, group = "Smoothing Settings")
amasl = input.int(30, "AMA Slow Length", min = 1, group = "Smoothing Settings")
kfl = input.int(10, "Kaufman Fast Length", min = 1, group = "Smoothing Settings")
ksl = input.int(30, "Kaufman Slow Length", min = 1, group = "Smoothing Settings")
per = input.int(5, "Period", min = 1, group = "T3 Settings")
t3hot = input.float(0.7, "Hot", min = 0, max = 1, step = 0.01, group = "T3 Settings")
t3swt = input("T3 New", "T3 Calculation Type", options = ["T3 Original", "T3 New"], group = "T3 Settings")
showT3 = input.bool(true, "Show T3 Trend", group = "UI Settings")
colorbars = input.bool(false, "Color Bars?", group = "UI Settings")
showSigs = input.bool(true, "Show Signals?", group = "UI Settings")

// === CUSTOMIZABLE RIBBON COLORS & TRANSPARENCY ===
upColor     = input.color(rgb(22, 182, 231), "Uptrend Ribbon Color", group="UI Settings")
downColor   = input.color(rgb(188, 46, 216), "Downtrend Ribbon Color", group="UI Settings")
ribbonTrans = input.int(50, "Ribbon Base Transparency (0 = opaque, 100 = invisible)", min=0, max=100, group="UI Settings")
lineTransparency = input.int(50, "Ribbon Line Transparency (0 = solid, 100 = invisible)", min=0, max=100, group="UI Settings")

// Define Heikin Ashi ticker
ha_ticker = ticker
ha_src_close = heikin().close
ha_src_open = heikin().open
ha_src_high = heikin().high
ha_src_low = heikin().low
// Compute standard Heikin-Ashi
keep ha_open_val = na
keep ha_close_val = na
keep ha_high_val = na
keep ha_low_val = na
ha_close_val = nz((open + high + low + close) / 4, close)
ha_open_val = nz((ha_open_val[1] + ha_close_val[1]) / 2, (open + close) / 2)
ha_high_val = max(high, ha_open_val, ha_close_val)
ha_low_val = min(low, ha_open_val, ha_close_val)
// Smoothing parameters
fl = smthtype == "AMA" ? amafl : kfl
sl = smthtype == "AMA" ? amasl : ksl
t3_per = round((amafl + amasl) / 2) // or sl, adjust as needed
// Smooth function
smooth(src) =>
    smoothed = na
    if smthtype == "AMA" or smthtype == "Kaufman"
        smoothed = kama_smooth(src, fl, sl)
    else if smthtype == "T3"
        smoothed = t3_smooth(src, t3_per, t3hot, t3swt)
    smoothed
// Compute HAB
hab_close = smooth(ha_close_val)
hab_open = smooth(ha_open_val)
hab_high = smooth(ha_high_val)
hab_low = smooth(ha_low_val)
// T3 Source Calculation
src = switch(srcin)
    "Close" => close
    "Open" => open
    "High" => high
    "Low" => low
    "Median" => (high + low) / 2
    "Typical" => (high + low + close) / 3
    "Weighted" => (open + high + low + close) / 4
    "Average" => (open + close) / 2
    "Average Median Body" => (open + close) / 2
    "Trend Biased" => close + (close - open)
    "Trend Biased (Extreme)" => close + 2 * (close - open)
    "HA Close" => ha_src_close
    "HA Open" => ha_src_open
    "HA High" => ha_src_high
    "HA Low" => ha_src_low
    "HAB Close" => hab_close
    "HAB Open" => hab_open
    "HAB High" => hab_high
    "HAB Low" => hab_low
    "HAB Median" => (hab_high + hab_low) / 2
    "HAB Typical" => (hab_high + hab_low + hab_close) / 3
    "HAB Weighted" => (hab_open + hab_high + hab_low + hab_close) / 4
    "HAB Average" => (hab_open + hab_close) / 2
    "HAB Average Median Body" => (hab_open + hab_close) / 2
    "HAB Trend Biased" => hab_close + (hab_close - hab_open)
    "HAB Trend Biased (Extreme)" => hab_close + 2 * (hab_close - hab_open)
    => close // Default
// T3 Computation
[lev0, lev1, lev2, lev3, lev4, lev5] = _iT3(src, per, t3hot, t3swt)
// T3 Color and Plots
colorout = lev0 < lev1 and lev0 > lev5 ? gray : lev0 > lev5 ? upColor : downColor

pl0 = line(showT3 ? lev0 : na, "Level 0", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)
pl1 = line(showT3 ? lev1 : na, "Level 1", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)
pl2 = line(showT3 ? lev2 : na, "Level 2", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)
pl3 = line(showT3 ? lev3 : na, "Level 3", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)
pl4 = line(showT3 ? lev4 : na, "Level 4", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)
pl5 = line(showT3 ? lev5 : na, "Level 5", color = showT3 ? opacity(colorout, 100 - lineTransparency) : na, width = 2)

fill(pl0, pl1, color = showT3 ? opacity(colorout, 100 - (ribbonTrans + 0))   : na)
fill(pl1, pl2, color = showT3 ? opacity(colorout, 100 - (ribbonTrans + 15))  : na)
fill(pl2, pl3, color = showT3 ? opacity(colorout, 100 - (ribbonTrans + 30))  : na)
fill(pl3, pl4, color = showT3 ? opacity(colorout, 100 - (ribbonTrans + 70))  : na)
fill(pl4, pl5, color = showT3 ? opacity(colorout, 100 - (ribbonTrans + 80))  : na)
paint(colorbars and showT3 ? colorout : na)
// T3 Signals
goLong = crossUp(lev0, lev5)
goShort = crossDown(lev0, lev5)
mark(showSigs and showT3 and goLong, "Buy", #2196F3, shape = 'up', place = 'below', textColor = #363A45, size = 'l', name = "Long")
mark(showSigs and showT3 and goShort, "Sell", red, shape = 'down', place = 'above', textColor = #363A45, size = 'l', name = "Short")
alert(goLong, "T3 Striped [Loxx]: Long\nSymbol: {{ticker}}\nPrice: {{close}}", name = "Long")
alert(goShort, "T3 Striped [Loxx]: Short\nSymbol: {{ticker}}\nPrice: {{close}}", name = "Short")

// - - - - - - - - -  -\\
// NO MORE SHENANIGANS
// - - - - - - - - -  -\\
