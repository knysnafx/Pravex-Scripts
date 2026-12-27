// Pravex script v1
// This Pine Script® code is subject to the terms of the Mozilla Public License 2.0 at https://mozilla.org/MPL/2.0/
// © shamleytitus

indicator("cxfx Neural RCDS v0.9", overlay = true, short = "NNRCDS_0.9", pine = true)

// ============================================================
// 1. INPUTS & CONFIGURATION
// ============================================================

// --- RISK PROFILE & RCDS SETTINGS ---
group_rcds      = "RCDS Oscillator Engine"
risk_profile    = input("Medium Risk (8.5)", "Risk Profile", options = ["High Risk (5)", "Medium Risk (8.5)", "Low Risk (10)", "Perfect (12.5)"], group = group_rcds)
len_rsi         = input.int(14, "RSI Length", min=1, group=group_rcds)
len_ma          = input.int(5, "SMA Length (of RSI)", min=1, group=group_rcds)
len_bb          = input.int(20, "BB Length (of RSI)", min=1, group=group_rcds)
mult_bb         = input.float(2.0, "BB StdDev Multiplier", min=0.1, step=0.1, group=group_rcds)

// Dynamic Threshold Assignment
threshold = switch risk_profile
    "High Risk (5)"     => 5.0
    "Medium Risk (8.5)" => 8.5
    "Low Risk (10)"     => 10.0
    "Perfect (12.5)"    => 12.5
    => 8.5

// --- NEURAL NETWORK & MACRO INPUTS ---
group_nn        = "Neural Network & Macro Drivers"
show_nn_cloud   = input.bool(true, "Show NN Directional Ribbon & Cloud", group=group_nn)
show_ny_open    = input.bool(true, "Show NY Midnight Open Anchor", group=group_nn)
tz_anchor       = input("SAST (UTC+2)", "Session Timezone", options = ["SAST (UTC+2)", "NY (UTC-5)"], group = group_nn)
sym_dxy         = input.symbol("TVC:DXY", "US Dollar Index Symbol", group=group_nn)
sym_vix         = input.symbol("CBOE:VIX", "Volatility Index Symbol", group=group_nn)
sym_us10y       = input.symbol("TVC:US10Y", "US 10Y Yield Symbol", group=group_nn)

// --- HTF RSI SETTINGS (from cxfx1) ---
group_htf       = "Higher Timeframe RSI Bias (cxfx1)"
i_htf           = input.timeframe("D", "Higher Timeframe (HTF)", group=group_htf)
i_rsi_ob        = input.float(80.0, "Overbought Threshold (%)", min=50.0, max=100.0, group=group_htf)
i_rsi_os        = input.float(20.0, "Oversold Threshold (%)", min=0.0, max=50.0, group=group_htf)

// --- DASHBOARD INPUTS ---
group_dash      = "Multi-Timeframe Dashboard"
show_dashboard  = input.bool(true, "Show Multi-Timeframe Dashboard", group=group_dash)
text_size_choice= input("Small", "Dashboard Text Size", options = ["Tiny", "Small", "Normal"], group = group_dash)

size_chosen = switch text_size_choice
    "Tiny"   => 'xs'
    "Small"  => 's'
    "Normal" => 'm'
    => 's'

// ============================================================
// 2. HELPER FUNCTIONS & CALCULATIONS
// ============================================================

// --- Z-SCORE STANDARDIZATION ---
calc_zscore(val, len_val) =>
    s_mean = sma(val, len_val)
    s_std  = stdev(val, len_val)
    s_std_safe = s_std == 0.0 or na(s_std) ? 0.0001 : s_std
    (val - s_mean) / s_std_safe

// --- TANH ACTIVATION FUNCTION ---
tanh_act(v) =>
    (1.0 - exp(-2.0 * v)) / (1.0 + exp(-2.0 * v))

// --- RCDS CORE CALCULATION ENGINE ---
calc_rcds(src_close) =>
    r = rsi(src_close, len_rsi)
    m = sma(r, len_ma)
    basis = sma(r, len_bb)
    dev   = stdev(r, len_bb)
    upper = basis + (dev * mult_bb)
    lower = basis - (dev * mult_bb)

    base_score = (r - 50.0) + (r - m) * 2.0
    band_adj = 0.0
    if r < lower
        band_adj = threshold
    else if r > upper
        band_adj = -threshold

    base_score + band_adj

rcds = calc_rcds(close)

// ============================================================
// 3. FEATURE EXTRACTION & HYBRID NEURAL NETWORK
// ============================================================

// --- EXTERNAL MACRO SECURITY REQUESTS ---
dxy_close   = symbol(sym_dxy, close)
vix_close   = symbol(sym_vix, close)
us10y_close = symbol(sym_us10y, close)

// --- HTF RCDS REQUEST (1H) ---
rcds_1h     = tf('1h', calc_rcds(close), live = true)

// --- INSTITUTIONAL ANCHOR (NY MIDNIGHT OPEN) ---
ny_open_val = tf('1D', open, live = true)

// --- FEATURE VECTOR PREPARATION ---
f1_rcds     = calc_zscore(rcds, 50)
f2_dxy      = calc_zscore(roc(dxy_close, 1), 50)
f3_vix      = calc_zscore(vix_close, 50)
f4_us10y    = calc_zscore(roc(us10y_close, 1), 50)
f5_ny_dev   = calc_zscore((close - ny_open_val) / max(atr(14), 0.0001), 50)
fvg_mid     = (highest(high, 20) + lowest(low, 20)) / 2.0
f6_fvg_prox = calc_zscore((close - fvg_mid) / max(atr(14), 0.0001), 50)
f7_htf_rcds = calc_zscore(rcds_1h, 50)

// --- DYNAMIC ADAPTIVE WEIGHTS (PEARSON CORRELATION) ---
ret_target = (close - close[1]) / max(close[1], 0.0001)

w1 = nz(correlation(f1_rcds, ret_target, 30), 0.5)
w2 = nz(correlation(f2_dxy, ret_target, 30), -0.4)
w3 = nz(correlation(f3_vix, ret_target, 30), -0.4)
w4 = nz(correlation(f4_us10y, ret_target, 30), -0.3)
w5 = nz(correlation(f5_ny_dev, ret_target, 30), 0.3)
w6 = nz(correlation(f6_fvg_prox, ret_target, 30), 0.3)
w7 = nz(correlation(f7_htf_rcds, ret_target, 30), 0.5)

// --- FORWARD PROPAGATION (INPUT LAYER) ---
n0 = tanh_act(w1 * f1_rcds)
n1 = tanh_act(w2 * f2_dxy)
n2 = tanh_act(w3 * f3_vix)
n3 = tanh_act(w4 * f4_us10y)
n4 = tanh_act(w5 * f5_ny_dev)
n5 = tanh_act(w6 * f6_fvg_prox)
n6 = tanh_act(w7 * f7_htf_rcds)

// --- HIDDEN LAYER ---
h1 = tanh_act(0.7 * n0 - 0.4 * n1 - 0.4 * n2 - 0.3 * n3 + 0.3 * n4 + 0.4 * n5 + 0.5 * n6)
h2 = tanh_act(0.5 * n0 - 0.6 * n1 - 0.5 * n2 - 0.4 * n3 + 0.2 * n4 + 0.3 * n5 + 0.6 * n6)
h3 = tanh_act(0.8 * n0 - 0.3 * n1 - 0.3 * n2 - 0.2 * n3 + 0.4 * n4 + 0.5 * n5 + 0.4 * n6)

// --- OUTPUT NODE SCORE (-1.0 to +1.0) ---
nn_output = tanh_act(0.5 * h1 + 0.3 * h2 + 0.4 * h3)

// ============================================================
// 4. NN DIRECTIONAL CLOUD & CHART OVERLAY PLOTS
// ============================================================

atr_val   = atr(14)
base_line = hma(close, 8)
nn_shift  = base_line + (atr_val * nn_output * 1.5)

// Cascaded Fibonacci Smoothing Ribbon
c_l1 = ema(nn_shift, 3)
c_l2 = ema(nn_shift, 5)
c_l3 = ema(nn_shift, 8)
c_l4 = ema(nn_shift, 13)
c_l5 = ema(nn_shift, 21)

p1 = line(show_nn_cloud ? c_l1 : na, "NN Cloud Line 1", color=fade(#089981, 50), width=1)
p2 = line(show_nn_cloud ? c_l2 : na, "NN Cloud Line 2", color=fade(#089981, 40), width=1)
p3 = line(show_nn_cloud ? c_l3 : na, "NN Cloud Line 3", color=fade(gray, 30), width=1)
p4 = line(show_nn_cloud ? c_l4 : na, "NN Cloud Line 4", color=fade(#880E4F, 40), width=1)
p5 = line(show_nn_cloud ? c_l5 : na, "NN Cloud Line 5", color=fade(#880E4F, 50), width=1)

cloud_bg = nn_output > 0.15 and c_l1 > c_l5 ? fade(rgb(0, 200, 83), 25) :
           nn_output < -0.15 and c_l1 < c_l5 ? fade(rgb(225, 0, 50), 25) :
           fade(gray, 15)

fill(p1, p5, color = show_nn_cloud ? cloud_bg : fade(white, 0), name = "NN Directional Cloud Ribbon")

// Institutional Anchor Plot
line(show_ny_open ? ny_open_val : na, "NY Midnight Open Anchor", fade(yellow, 80), 2, gaps = true)

// ============================================================
// 5. DUAL-TIER SIGNALS & STRICT ALTERNATING GATE
// ============================================================

keep master_gate = 0 // State Machine: 1 = Long Active, -1 = Short Active, 0 = Neutral

// Raw Crossover/Crossunder (Intrabar real-time)
buy_raw  = crossUp(rcds, threshold)
sell_raw = crossDown(rcds, -threshold)

// Evaluate Neural Network Confluence
is_nn_buy  = buy_raw and (nn_output > 0.10)
is_nn_sell = sell_raw and (nn_output < -0.10)

is_std_buy  = buy_raw and not is_nn_buy
is_std_sell = sell_raw and not is_nn_sell

// Apply Strict Alternating Gate
valid_nn_buy  = is_nn_buy and (master_gate != 1)
valid_std_buy = is_std_buy and (master_gate != 1)

valid_nn_sell  = is_nn_sell and (master_gate != -1)
valid_std_sell = is_std_sell and (master_gate != -1)

// Update Gate Status
if valid_nn_buy or valid_std_buy
    master_gate = 1
if valid_nn_sell or valid_std_sell
    master_gate = -1

// Visual Execution: Upgraded NN Signals
mark(valid_nn_buy, "NN BUY", rgb(0, 200, 83), shape = 'tag up', place = 'below', textColor = white, name = "Upgraded NN Buy")
mark(valid_nn_sell, "NN SELL", rgb(225, 0, 50), shape = 'tag down', place = 'above', textColor = white, name = "Upgraded NN Sell")

// Visual Execution: Standalone RCDS Signals (Upgraded to Blue & Orange Labels)
mark(valid_std_buy, "RCDS BUY", #2196F3, shape = 'tag up', place = 'below', textColor = white, name = "RCDS Standalone Buy")
mark(valid_std_sell, "RCDS SELL", orange, shape = 'tag down', place = 'above', textColor = white, name = "RCDS Standalone Sell")

// Alerts
alert(valid_nn_buy, "[cxfx109] Upgraded NN Buy Signal Triggered!", name = "NN Buy Signal")
alert(valid_nn_sell, "[cxfx109] Upgraded NN Sell Signal Triggered!", name = "NN Sell Signal")
alert(valid_std_buy, "[cxfx109] Standalone RCDS Buy Signal Triggered!", name = "RCDS Buy Signal")
alert(valid_std_sell, "[cxfx109] Standalone RCDS Sell Signal Triggered!", name = "RCDS Sell Signal")

// ============================================================
// 6. MULTI‑TIMEFRAME DASHBOARD (TABLE MATRIX)
// ============================================================

get_rcds_tf(tf, thresh) =>
    r_tf     = tf(tf, rsi(close, len_rsi), live = true)
    m_tf     = tf(tf, sma(rsi(close, len_rsi), len_ma), live = true)
    basis_tf = tf(tf, sma(rsi(close, len_rsi), len_bb), live = true)
    dev_tf   = tf(tf, stdev(rsi(close, len_rsi), len_bb), live = true)
    upper_tf = basis_tf + dev_tf * mult_bb
    lower_tf = basis_tf - dev_tf * mult_bb

    base_score_tf = (r_tf - 50.0) + (r_tf - m_tf) * 2.0
    band_adj_tf = 0.0
    if r_tf < lower_tf
        band_adj_tf = thresh
    else if r_tf > upper_tf
        band_adj_tf = -thresh
    base_score_tf + band_adj_tf

timeframes = ["1", "5", "15", "30", "60", "240", "D"]
tf_labels  = ["1m", "5m", "15m", "30m", "1h", "4h", "1D"]

// ============================================================
// 7. BOTTOM-LEFT DASHBOARD + TOP-RIGHT ACTION WIDGET
// ============================================================

// *** FIX: We added +3 instead of +2 to avoid "Row 9 out of bounds" error ***
keep dash_bottom = table('bottom right', border = gray, borderWidth = 1, frame = gray, frameWidth = 1)
keep dash_topRight = table('top right', border = fade(white, 0), borderWidth = 0, frame = fade(white, 0), frameWidth = 0)

keep hist_vals = mat.row(mat.make(1, 70, 0.0), 0)
tf_vals = [na, na, na, na, na, na, na]

// Gather TF status
tf_status = [0, 0, 0, 0, 0, 0, 0] // 1 = Bull, -1 = Bear, 0 = Wait
vals = [get_rcds_tf("1", threshold), get_rcds_tf("5", threshold), get_rcds_tf("15", threshold), get_rcds_tf("30", threshold), get_rcds_tf("60", threshold), get_rcds_tf("240", threshold), get_rcds_tf("D", threshold)]
for i = 0 to timeframes.size - 1
    val = vals.get(i)
    tf_vals.set(i, val)
    if val > threshold
        tf_status.set(i, 1)
    else if val < -threshold
        tf_status.set(i, -1)
    else
        tf_status.set(i, 0)

if show_dashboard
    // --- ROW 0: CONFLUENCE DECISION GATE (BOTTOM TABLE + TOP RIGHT WIDGET) ---
    gate_msg = "⚡ WAIT ⚡"
    gate_bg = orange
    gate_txt = #363A45

    // Logic: Check alignment of 1m, 5m, 15m, 30m (Index 0 through 3)
    confluence_bull = (tf_status.get(0) == 1 and tf_status.get(1) == 1 and tf_status.get(2) == 1 and tf_status.get(3) == 1)
    confluence_bear = (tf_status.get(0) == -1 and tf_status.get(1) == -1 and tf_status.get(2) == -1 and tf_status.get(3) == -1)

    if confluence_bull
        gate_msg = "🔥 BUY NOW 🔥"
        gate_bg = rgb(4, 132, 8) // Green
        gate_txt = white
    else if confluence_bear
        gate_msg = "🚨 SELL NOW 🚨"
        gate_bg = rgb(236, 0, 50) // Red
        gate_txt = white
        
    // ============================================================
    // 7a. TOP RIGHT SINGLE CELL FLOATING WIDGET
    // ============================================================
    dash_topRight.set(0, 0, gate_msg, color = gate_txt, background = gate_bg, align = 'center', size = size_chosen)
        
    // ============================================================
    // 7b. BOTTOM DASHBOARD
    // ============================================================
    // Merge Row 1 of bottom table across 5 columns
    dash_bottom.merge(0, 0, 4, 0)
    dash_bottom.set(0, 0, gate_msg, color = gate_txt, background = gate_bg, align = 'center', size = size_chosen)
    
    // Headers (Added HTF RSI Bias)
    dash_bottom.set(0, 1, "TF", color = white, background = fade(#311B92, 70), align = 'center', size = size_chosen)
    dash_bottom.set(1, 1, "RCDS", color = white, background = fade(#311B92, 70), align = 'center', size = size_chosen)
    dash_bottom.set(2, 1, "RSI", color = white, background = fade(#311B92, 70), align = 'center', size = size_chosen)
    dash_bottom.set(3, 1, "Status", color = white, background = fade(#311B92, 70), align = 'center', size = size_chosen)
    dash_bottom.set(4, 1, "Bias", color = white, background = fade(#311B92, 70), align = 'center', size = size_chosen)

    // Rows 2 to 8: TFs
    tf_rsis = [tf('1m', rsi(close, len_rsi), live = true), tf('5m', rsi(close, len_rsi), live = true), tf('15m', rsi(close, len_rsi), live = true), tf('30m', rsi(close, len_rsi), live = true), tf('1h', rsi(close, len_rsi), live = true), tf('4h', rsi(close, len_rsi), live = true), tf('1D', rsi(close, len_rsi), live = true)]
    for i = 0 to timeframes.size - 1
        lbl_str = tf_labels.get(i)
        val = tf_vals.get(i)
        
        // Calculate the exact RSI for this specific timeframe
        tf_rsi = tf_rsis.get(i)
        
        // Determine Bias for this specific timeframe
        bias_text = "Neutral"
        bias_bg = gray
        if tf_rsi >= i_rsi_ob
            bias_text = "🔴 OB"
            bias_bg = rgb(236, 0, 0)
        else if tf_rsi <= i_rsi_os
            bias_text = "🟢 OS"
            bias_bg = rgb(4, 132, 8)

        offset = i * 10
        for k = 0 to 8
            hist_vals.set(offset + k, hist_vals.get(offset + k + 1))
        hist_vals.set(offset + 9, val)

        consec_up = 0
        idx = 9
        while idx > 0 and hist_vals.get(offset + idx) > hist_vals.get(offset + idx - 1)
            consec_up += 1
            idx -= 1

        consec_down = 0
        idx = 9
        while idx > 0 and hist_vals.get(offset + idx) < hist_vals.get(offset + idx - 1)
            consec_down += 1
            idx -= 1

        arrow_text = ""
        if consec_down >= 10
            arrow_text = "▼▼"
        else if consec_up >= 10
            arrow_text = "▲▲"
        else if consec_down >= 5
            arrow_text = "▼"
        else if consec_up >= 5
            arrow_text = "▲"

        row_bg = orange
        status_text = "🟠 Wait"
        if val > threshold
            status_text = "🟢 Bull" 
            row_bg = rgb(4, 132, 8)
        else if val < -threshold
            status_text = "🔴 Bear"
            row_bg = rgb(236, 0, 0)

        // Populate Columns
        dash_bottom.set(0, i+2, lbl_str, color = white, background = row_bg, align = 'center', size = size_chosen)
        dash_bottom.set(1, i+2, text(val, "#.##"), color = white, background = row_bg, align = 'center', size = size_chosen)
        
        // Column 2 shows the SPECIFIC TF RSI Level
        dash_bottom.set(2, i+2, text(tf_rsi, "#.1") + "%", color = white, background = row_bg, align = 'center', size = size_chosen)

        dash_bottom.set(3, i+2, status_text, color = white, background = row_bg, align = 'center', size = size_chosen)
        
        // Column 4 shows the SPECIFIC TF Bias
        dash_bottom.set(4, i+2, bias_text, color = white, background = bias_bg, align = 'center', size = size_chosen)
