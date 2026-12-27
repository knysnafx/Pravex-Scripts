// Pravex script v1
// This Pine Script® code is subject to the terms of the Mozilla Public License 2.0 at https://mozilla.org/MPL/2.0/
// © shamleytitus

indicator("RCDS v4", overlay = true, short = "RCDS v4", pine = true)

// ============================================================
// 1. RCDS INPUTS
// ============================================================
grp_rcds = "RCDS Settings"
trigger_mode  = input("Pro", "Trigger Mode", options = ["Pro", "New", "Beginner", "Manual"], group = grp_rcds)
manual_thresh = input.float(3.5, "Manual Threshold (+/-)", min=0.1, step=0.5, tip="Used when Trigger Mode is set to Manual. Applies symmetrically as +value (BUY) and -value (SELL).", group=grp_rcds)
len_rsi       = input.int(14, "RSI Length", min=1, group=grp_rcds)
len_ma        = input.int(5, "SMA Length (of RSI)", min=1, group=grp_rcds)
len_bb        = input.int(20, "BB Length (of RSI)", min=1, group=grp_rcds)
mult_bb       = input.float(2.0, "BB StdDev Multiplier", min=0.1, step=0.1, group=grp_rcds)

grp_alert = "Alert Settings (Closed Bar Only)"
enable_dynamic_alerts = input.bool(true, "Enable Dynamic Alerts (with Level Info)", group=grp_alert)

grp_ui = "Display & Dashboard"
show_dashboard   = input.bool(true, "Show Multi-Timeframe Dashboard", group=grp_ui)
text_size_choice = input("Small", "Dashboard Text Size", options = ["Tiny", "Small", "Normal"], group = grp_ui)

// Resolve active Buy/Sell trigger threshold & automatic TF scope per level
trig_val = switch trigger_mode
    "Pro"      => 3.5
    "New"      => 5.5
    "Beginner" => 8.5
    "Manual"   => manual_thresh
    => 3.5

buy_trig  = trig_val
sell_trig = -trig_val

active_tf_scope = switch trigger_mode
    "Pro"      => "2 TFs (5m, 15m)"
    "New"      => "3 TFs (5m, 15m, 30m)"
    "Beginner" => "4 TFs (1m, 5m, 15m, 30m)"
    "Manual"   => "2 TFs (5m, 15m)"
    => "2 TFs (5m, 15m)"

level_label = trigger_mode + " (±" + text(trig_val, "#.##") + ")"

size_chosen = switch text_size_choice
    "Tiny"   => 'xs'
    "Small"  => 's'
    "Normal" => 'm'
    => 'm'

// ============================================================
// 2. CORE RCDS CALCULATION & MTF CONFLUENCE
// ============================================================
calc_rcds_from_series(r_src, m_src, basis_src, dev_src, mult_src) =>
    upper_b  = basis_src + dev_src * mult_src
    lower_b  = basis_src - dev_src * mult_src
    base_s   = (r_src - 50.0) + (r_src - m_src) * 2.0
    band_adj = r_src < lower_b ? 10.0 : r_src > upper_b ? -10.0 : 0.0
    base_s + band_adj

calc_rcds_local(rsi_len, ma_len, bb_len, bb_mult) =>
    r_local     = rsi(close, rsi_len)
    m_local     = sma(r_local, ma_len)
    basis_local = sma(r_local, bb_len)
    dev_local   = stdev(r_local, bb_len)
    cur_val     = calc_rcds_from_series(r_local, m_local, basis_local, dev_local, bb_mult)
    [cur_val, cur_val[1]]

get_rcds_tf(tf) =>
    tf(tf, calc_rcds_local(len_rsi, len_ma, len_bb, mult_bb), live = true)

// Current chart RCDS series
[rcds, rcds_prev] = calc_rcds_local(len_rsi, len_ma, len_bb, mult_bb)

// Fetch RCDS (current & previous bar) once per timeframe (7 unique request.security calls total)
[rcds_1m,  prev_1m]  = get_rcds_tf("1")
[rcds_5m,  prev_5m]  = get_rcds_tf("5")
[rcds_15m, prev_15m] = get_rcds_tf("15")
[rcds_30m, prev_30m] = get_rcds_tf("30")
[rcds_60m, prev_60m] = get_rcds_tf("60")
[rcds_240m, prev_240m] = get_rcds_tf("240")
[rcds_1d,  prev_1d]  = get_rcds_tf("D")

use_1m  = active_tf_scope == "4 TFs (1m, 5m, 15m, 30m)"
use_5m  = true
use_15m = true
use_30m = active_tf_scope == "3 TFs (5m, 15m, 30m)" or active_tf_scope == "4 TFs (1m, 5m, 15m, 30m)"

bull_1m  = not use_1m  or (rcds_1m  > buy_trig)
bull_5m  = not use_5m  or (rcds_5m  > buy_trig)
bull_15m = not use_15m or (rcds_15m > buy_trig)
bull_30m = not use_30m or (rcds_30m > buy_trig)

bear_1m  = not use_1m  or (rcds_1m  < sell_trig)
bear_5m  = not use_5m  or (rcds_5m  < sell_trig)
bear_15m = not use_15m or (rcds_15m < sell_trig)
bear_30m = not use_30m or (rcds_30m < sell_trig)

all_bull_now = bull_1m and bull_5m and bull_15m and bull_30m
all_bear_now = bear_1m and bear_5m and bear_15m and bear_30m

// Fresh alignment transition on confirmed bar close only
fresh_buy_alert  = isClosed and all_bull_now and not all_bull_now[1]
fresh_sell_alert = isClosed and all_bear_now and not all_bear_now[1]

// ============================================================
// 3. SIGNALS, LABELS & ALERTS
// ============================================================
atr_val = atr(14)
offset  = atr_val * 0.2

time_str  = dateText(time, "yyyy-MM-dd HH:mm", timezone)
price_str = price(close)

if fresh_buy_alert
    buy_text = "BUY [" + trigger_mode + "]\n" + time_str + "\nPrice: " + price_str
    label(buy_text, low - offset, color = #2196F3, place = 'below', shape = 'tag', textColor = white, size = 's')

if fresh_sell_alert
    sell_text = "SELL [" + trigger_mode + "]\n" + time_str + "\nPrice: " + price_str
    label(sell_text, high + offset, color = red, place = 'above', shape = 'tag', textColor = white, size = 's')

// Dynamic alerts including Threshold Level and TF Scope
if enable_dynamic_alerts and fresh_buy_alert
    buy_msg = "RCDS BUY SIGNAL | " + ticker + " (" + timeframe + ")\n" +
                     "Level: " + level_label + "\n" +
                     "Aligned TFs: " + active_tf_scope + " (All Bull > +" + text(buy_trig, "#.##") + ")\n" +
                     "Price: " + price_str + " | Time: " + time_str
    alert(buy_msg)

if enable_dynamic_alerts and fresh_sell_alert
    sell_msg = "RCDS SELL SIGNAL | " + ticker + " (" + timeframe + ")\n" +
                      "Level: " + level_label + "\n" +
                      "Aligned TFs: " + active_tf_scope + " (All Bear < " + text(sell_trig, "#.##") + ")\n" +
                      "Price: " + price_str + " | Time: " + time_str
    alert(sell_msg)

// Standard alertcondition hooks for TradingView alert creation UI
alert(fresh_buy_alert, "RCDS MTF BUY signal triggered on closed bar.", name = "RCDS MTF Buy (Closed Bar)")
alert(fresh_sell_alert, "RCDS MTF SELL signal triggered on closed bar.", name = "RCDS MTF Sell (Closed Bar)")

// ============================================================
// 4. RCDS – MULTI-TIMEFRAME DASHBOARD (Optimized)
// ============================================================
keep rcds_table = na
keep rcds_tableStarted2 = false
if show_dashboard and isLast
    tf_labels  = ["1m", "5m", "15m", "30m", "1h", "4h", "1D"]
    tf_vals    = [rcds_1m, rcds_5m, rcds_15m, rcds_30m, rcds_60m, rcds_240m, rcds_1d]
    tf_prevs   = [prev_1m, prev_5m, prev_15m, prev_30m, prev_60m, prev_240m, prev_1d]

    if not rcds_tableStarted2
        rcds_table = table('bottom right', border = gray, borderWidth = 1, frame = gray, frameWidth = 1)
        rcds_tableStarted2 = true

    rcds_table.set(0, 0, "TF", color = rgb(0, 0, 0), background = fade(#a200ff, 70), align = 'center', size = size_chosen)
    rcds_table.set(1, 0, "RCDS", color = rgb(0, 0, 0), background = fade(#a200ff, 70), align = 'center', size = size_chosen)
    rcds_table.set(2, 0, "Dir", color = rgb(0, 0, 0), background = fade(#a200ff, 70), align = 'center', size = size_chosen)
    rcds_table.set(3, 0, "Status", color = rgb(0, 0, 0), background = fade(#a200ff, 70), align = 'center', size = size_chosen)

    for i = 0 to tf_labels.size - 1
        val      = tf_vals.get(i)
        prev_val = tf_prevs.get(i)

        consec_up   = val > prev_val
        consec_down = val < prev_val
        arrow_text  = consec_down ? "▼" : consec_up ? "▲" : ""

        row_bg   = val > buy_trig ? rgb(17, 0, 255) : val < sell_trig ? rgb(200, 0, 0) : gray
        text_col = (row_bg == gray) ? #363A45 : white

        rcds_table.set(0, i + 1, tf_labels.get(i), color = text_col, background = row_bg, align = 'center', size = size_chosen)
        rcds_table.set(1, i + 1, text(val, "#.##"), color = text_col, background = row_bg, align = 'center', size = size_chosen)
        rcds_table.set(2, i + 1, arrow_text, color = text_col, background = row_bg, align = 'center', size = size_chosen)
        rcds_table.set(3, i + 1, val > buy_trig ? "🔵 Bull" : val < sell_trig ? "🔴 Bear" : "⚪ Wait", color = text_col, background = row_bg, align = 'center', size = size_chosen)

    // Footer row displaying active Trigger Level & TF Scope
    last_row = tf_labels.size + 1
    rcds_table.set(0, last_row, trigger_mode, color = white, background = rgb(40, 40, 40), align = 'center', size = size_chosen)
    rcds_table.set(1, last_row, "±" + text(trig_val, "#.##"), color = white, background = rgb(40, 40, 40), align = 'center', size = size_chosen)
    rcds_table.set(2, last_row, "Scope", color = white, background = rgb(40, 40, 40), align = 'center', size = size_chosen)
    rcds_table.set(3, last_row, active_tf_scope, color = white, background = rgb(40, 40, 40), align = 'center', size = size_chosen)
