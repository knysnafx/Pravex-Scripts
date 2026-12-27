// Pravex script v1
indicator("cxfx FVG & IPDA 20/40/60 Vaults", overlay = true, short = "FVG & IPDA 20/40/60 Vaults", pine = true)

// ============================================================================
// 1. INPUTS (SAST Default / NY Option + Text Size Dropdown)
// ============================================================================
grp_tz = "=== Timezone & UI Size ==="
inp_tz_mode   = input("SAST (UTC+2)", "Timezone Focus", options = ["SAST (UTC+2)", "New York (America/New_York)", "Exchange / Chart"], group = grp_tz)
inp_text_size = input("Normal", "Label Text Size", options = ["Tiny", "Small", "Normal", "Large"], group = grp_tz)

grp_fvg = "=== Fair Value Gaps & Overlap Zones ==="
inp_show_fvg        = input.bool(true, "Enable Fair Value Gaps", group=grp_fvg)
inp_fvg_scan_days   = input.int(14, "FVG Scan History Days", min=1, max=60, group=grp_fvg)
inp_bull_fvg_border = input.color(#2196F3, "Bullish FVG Border Color", group=grp_fvg)
inp_bull_fvg_fill   = input.color(fade(#2196F3, 15), "Bullish FVG Unmitigated Fill", group=grp_fvg)
inp_bear_fvg_border = input.color(red, "Bearish FVG Border Color", group=grp_fvg)
inp_bear_fvg_fill   = input.color(fade(red, 15), "Bearish FVG Unmitigated Fill", group=grp_fvg)
inp_fvg_midline     = input.bool(true, "Show FVG 50% Midline", group=grp_fvg)
inp_fvg_high_prc    = input.bool(false, "Force Show FVG High Price Label (Override)", group=grp_fvg)
inp_fvg_mid_prc     = input.bool(false, "Force Show FVG Mid Price Label (Override)", group=grp_fvg)
inp_fvg_low_prc     = input.bool(false, "Force Show FVG Low Price Label (Override)", group=grp_fvg)

inp_show_ovlp       = input.bool(true, "Enable FVG Overlap Zones", group=grp_fvg)
inp_ovlp_same_dir   = input.bool(false, "Overlap Same-Direction FVGs Only", group=grp_fvg)
inp_ovlp_color      = input.color(yellow, "Overlap Zone Border Color", group=grp_fvg)
inp_ovlp_width      = input.int(2, "Overlap Zone Border Width", min=1, max=5, group=grp_fvg)
inp_ovlp_fill       = input.bool(false, "Fill FVG Overlap Zone", group=grp_fvg)

grp_ipda = "=== IPDA 20/40/60 Data Ranges ==="
inp_show_ipda       = input.bool(true, "Enable IPDA 20/40/60 Ranges", group=grp_ipda)
inp_ipda_lookback   = input.int(20, "IPDA Vault 1 Period (Days)", min=5, max=100, group=grp_ipda)
// RGB Brown (165, 42, 42) - TradingView does not recognize color.brown
inp_ipda_color      = input.color(rgb(165, 42, 42), "IPDA Vault Line & Label Color", group=grp_ipda)

grp_dopen = "=== Daily Opening Price ==="
inp_show_dopen      = input.bool(true, "Enable Daily Opening Price", group=grp_dopen)
inp_dopen_reset     = input("00:00 SAST (UTC+2)", "Daily Open Reset", options = ["00:00 SAST (UTC+2)", "00:00 New York"], group = grp_dopen)
inp_dopen_color     = input.color(#9C27B0, "Daily Open Line & Label Color", group=grp_dopen)
inp_dopen_width     = input.int(2, "Daily Open Line Width", min=1, max=5, group=grp_dopen)
inp_dopen_ext_bars  = input.int(2, "Bars Past Current Candle", min=0, max=20, group=grp_dopen)

// ============================================================================
// 2. TIMEZONE & SIZE HELPERS
// ============================================================================
f_get_label_size() =>
    switch inp_text_size
        "Tiny"   => 'xs'
        "Small"  => 's'
        "Normal" => 'm'
        "Large"  => 'l'
        => 'xs'

f_get_tz_string() =>
    if inp_tz_mode == "SAST (UTC+2)"
        "Africa/Johannesburg"
    else if inp_tz_mode == "New York (America/New_York)"
        "America/New_York"
    else
        timezone

f_format_ipda_time(ts) =>
    if na(ts) or ts <= 0
        "N/A"
    else
        tz = f_get_tz_string()
        base_str = dateText(ts, "yyyy.MM.dd HH:mm", tz)
        if inp_tz_mode == "SAST (UTC+2)"
            base_str
        else if inp_tz_mode == "New York (America/New_York)"
            base_str + " NY"
        else
            base_str + " EXCH"

active_lbl_size = f_get_label_size()
transparent_bg  = fade(white, 0)

// ============================================================================
// 3. DATA STRUCTURES FOR FVG & OVERLAP TRACKING
// ============================================================================

keep fvg_list      = []
keep overlap_boxes = []

// ============================================================================
// 4. FVG SCANNER, DYNAMIC REDUCTION & MITIGATION LOGIC
// ============================================================================
ms_per_day    = 86400000
cutoff_time   = now - (inp_fvg_scan_days * ms_per_day)
bar_ms        = time - time[1]
safe_bar_ms   = na(bar_ms) or bar_ms <= 0 ? 60000 : bar_ms

fvg_right_ts  = time + (2 * safe_bar_ms) // Box right edge = 2 bars past current candle
fvg_label_ts  = time + (3 * safe_bar_ms) // Label left anchor = 1 bar past box right edge

if not inp_show_fvg
    if fvg_list.size > 0
        for i = 0 to fvg_list.size - 1
            rec = fvg_list.get(i)
            rec.fvg_box.remove()
            rec.mid_line.remove()
            rec.lbl_high.remove()
            rec.lbl_mid.remove()
            rec.lbl_low.remove()
        fvg_list.clear()
    if overlap_boxes.size > 0
        for i = 0 to overlap_boxes.size - 1
            overlap_boxes.get(i).remove()
        overlap_boxes.clear()
else
    // A. Detect new FVGs on confirmed bars (within scan days window)
    if isClosed and index >= 2 and time >= cutoff_time
        bull_fvg_cond = low > high[2]
        bear_fvg_cond = high < low[2]

        if bull_fvg_cond or bear_fvg_cond
            is_bull  = bull_fvg_cond
            f_top    = is_bull ? low : low[2]
            f_bot    = is_bull ? high[2] : high
            mid_p    = (f_top + f_bot) / 2.0
            bdr_clr  = is_bull ? inp_bull_fvg_border : inp_bear_fvg_border
            fill_clr = is_bull ? inp_bull_fvg_fill : inp_bear_fvg_fill

            // Directional default: Bullish -> High label; Bearish -> Low label
            show_high_lbl = is_bull or inp_fvg_high_prc
            show_low_lbl  = (not is_bull) or inp_fvg_low_prc
            show_mid_lbl  = inp_fvg_mid_prc

            b = box(time[2], f_top, fvg_right_ts, f_bot, color = fill_clr, border = bdr_clr, width = 1)

            l = na
            if inp_fvg_midline
                l = segment(time[2], mid_p, fvg_right_ts, mid_p, 1, color = bdr_clr, style = 'dotted')

            lh = na
            if show_high_lbl
                lh = label("H: " + price(f_top), f_top, x = fvg_label_ts, color = transparent_bg, place = 'right', shape = 'tag', textColor = bdr_clr, size = active_lbl_size, align = 'left')

            lm = na
            if show_mid_lbl
                lm = label("M: " + price(mid_p), mid_p, x = fvg_label_ts, color = transparent_bg, place = 'right', shape = 'tag', textColor = bdr_clr, size = active_lbl_size, align = 'left')

            ll = na
            if show_low_lbl
                ll = label("L: " + price(f_bot), f_bot, x = fvg_label_ts, color = transparent_bg, place = 'right', shape = 'tag', textColor = bdr_clr, size = active_lbl_size, align = 'left')

            new_rec = { start_bar: index, start_time: time[2], is_bull: is_bull, full_top: f_top, full_bot: f_bot, rem_top: f_top, rem_bot: f_bot, is_mitigated: false, fvg_box: b, mid_line: l, lbl_high: lh, lbl_mid: lm, lbl_low: ll }
            fvg_list.push(new_rec)

    // B. Prune old FVGs outside scan window & update mitigation / partial shrinking
    total_fvgs = fvg_list.size
    if total_fvgs > 0
        for i = total_fvgs - 1 to 0
            rec = fvg_list.get(i)
            if rec.start_time < cutoff_time
                rec.fvg_box.remove()
                rec.mid_line.remove()
                rec.lbl_high.remove()
                rec.lbl_mid.remove()
                rec.lbl_low.remove()
                fvg_list.remove(i)
                continue

            if not rec.is_mitigated and index > rec.start_bar
                closed_through = false
                if rec.is_bull
                    if close < rec.full_bot
                        closed_through = true
                    else if low < rec.rem_top
                        rec.rem_top = max(low, rec.full_bot)
                        if rec.rem_top <= rec.full_bot + tick
                            closed_through = true
                else
                    if close > rec.full_top
                        closed_through = true
                    else if high > rec.rem_bot
                        rec.rem_bot = min(high, rec.full_top)
                        if rec.rem_bot >= rec.full_top - tick
                            closed_through = true

                if closed_through
                    rec.is_mitigated = true
                    rec.fvg_box.top = rec.full_top
                    rec.fvg_box.bottom = rec.full_bot
                    rec.fvg_box.right = time
                    rec.fvg_box.color = transparent_bg

                    if not na(rec.mid_line)
                        full_mid = (rec.full_top + rec.full_bot) / 2.0
                        rec.mid_line.y1 = full_mid
                        rec.mid_line.y2 = full_mid
                        rec.mid_line.x2 = time

                    rec.lbl_high.remove()
                    rec.lbl_mid.remove()
                    rec.lbl_low.remove()
                    rec.lbl_high = na
                    rec.lbl_mid  = na
                    rec.lbl_low  = na
                else
                    cur_mid = (rec.rem_top + rec.rem_bot) / 2.0
                    rec.fvg_box.top = rec.rem_top
                    rec.fvg_box.bottom = rec.rem_bot
                    rec.fvg_box.right = fvg_right_ts

                    if not na(rec.mid_line)
                        rec.mid_line.y1 = cur_mid
                        rec.mid_line.y2 = cur_mid
                        rec.mid_line.x2 = fvg_right_ts

                    if not na(rec.lbl_high)
                        rec.lbl_high.x = fvg_label_ts
                        rec.lbl_high.price = rec.rem_top
                        rec.lbl_high.text = "H: " + price(rec.rem_top)
                        rec.lbl_high.size = active_lbl_size

                    if not na(rec.lbl_mid)
                        rec.lbl_mid.x = fvg_label_ts
                        rec.lbl_mid.price = cur_mid
                        rec.lbl_mid.text = "M: " + price(cur_mid)
                        rec.lbl_mid.size = active_lbl_size

                    if not na(rec.lbl_low)
                        rec.lbl_low.x = fvg_label_ts
                        rec.lbl_low.price = rec.rem_bot
                        rec.lbl_low.text = "L: " + price(rec.rem_bot)
                        rec.lbl_low.size = active_lbl_size

    // C. FVG Overlap Zones
    if isLast
        if overlap_boxes.size > 0
            for k = 0 to overlap_boxes.size - 1
                overlap_boxes.get(k).remove()
            overlap_boxes.clear()

        active_count = fvg_list.size
        if inp_show_ovlp and active_count >= 2
            ovlp_bg = inp_ovlp_fill ? opacity(inp_ovlp_color, 18) : transparent_bg
            for a = 0 to active_count - 2
                recA = fvg_list.get(a)
                if recA.is_mitigated
                    continue
                for b = a + 1 to active_count - 1
                    recB = fvg_list.get(b)
                    if recB.is_mitigated
                        continue
                    if inp_ovlp_same_dir and (recA.is_bull != recB.is_bull)
                        continue

                    cur_top = min(recA.rem_top, recB.rem_top)
                    cur_bot = max(recA.rem_bot, recB.rem_bot)

                    if cur_top > cur_bot + tick
                        left_ts = min(recA.start_time, recB.start_time)
                        ob = box(left_ts, cur_top, fvg_right_ts, cur_bot, color = ovlp_bg, border = inp_ovlp_color, width = max(1, inp_ovlp_width))
                        overlap_boxes.push(ob)

// ============================================================================
// 5. IPDA 20 / 40 / 60 DATA RANGES (LABELS LIFTED CLEANLY ABOVE EACH LINE)
// ============================================================================
f_get_daily_vault(len) =>
    h_val  = highest(high, len)
    l_val  = lowest(low, len)
    h_off  = -highestBars(high, len)
    l_off  = -lowestBars(low, len)
    h_time = time[abs(h_off)]
    l_time = time[abs(l_off)]
    [h_val, l_val, h_time, l_time]

// Pull closed daily values ([1]) to prevent intraday repainting
[d20_h, d20_l, d20_ht, d20_lt] = tf('1D', f_get_daily_vault(inp_ipda_lookback), forming = true)
[d40_h, d40_l, d40_ht, d40_lt] = tf('1D', f_get_daily_vault(40), forming = true)
[d60_h, d60_l, d60_ht, d60_lt] = tf('1D', f_get_daily_vault(60), forming = true)

h20  = d20_h[1]
l20  = d20_l[1]
t20H = d20_ht[1]
t20L = d20_lt[1]
h40  = d40_h[1]
l40  = d40_l[1]
t40H = d40_ht[1]
t40L = d40_lt[1]
h60  = d60_h[1]
l60  = d60_l[1]
t60H = d60_ht[1]
t60L = d60_lt[1]

keep ipda_lines  = []
keep ipda_labels = []

f_clear_ipda() =>
    if ipda_lines.size > 0
        for i = 0 to ipda_lines.size - 1
            ipda_lines.get(i).remove()
        ipda_lines.clear()
    if ipda_labels.size > 0
        for i = 0 to ipda_labels.size - 1
            ipda_labels.get(i).remove()
        ipda_labels.clear()

f_draw_vault_level(start_ts, price_val, tag_prefix, event_ts, anchor_ts, used_prices, min_gap, line_lift_offset) =>
    if not na(price_val) and price_val > 0 and not na(start_ts) and start_ts > 0
        ln = segment(start_ts, price_val, anchor_ts, price_val, 1, color = inp_ipda_color, style = 'solid', extend = 'right')
        ipda_lines.push(ln)

        // Lift text cleanly ABOVE the line (+ line_lift_offset) so it never sits on or obstructs the line
        label_y = price_val + line_lift_offset
        collision = true
        guard = 0
        while collision and guard < 15
            collision = false
            guard += 1
            cnt = used_prices.size
            if cnt > 0
                for j = 0 to cnt - 1
                    if abs(label_y - used_prices.get(j)) < min_gap
                        label_y += min_gap
                        collision = true
                        break
        used_prices.push(label_y)

        full_lbl = tag_prefix + " : " + price(price_val) + " [" + f_format_ipda_time(event_ts) + "]"
        lb = label(full_lbl, label_y, x = anchor_ts, color = transparent_bg, place = 'right', shape = 'tag', textColor = inp_ipda_color, size = active_lbl_size, align = 'left')
        ipda_labels.push(lb)

if isLast
    f_clear_ipda()
    if inp_show_ipda and not na(h20) and not na(l20)
        min_future_ts = time + (3 * safe_bar_ms)
        vis_right     = lastVisibleTime
        vis_left      = firstVisibleTime
        vis_span      = (not na(vis_right) and not na(vis_left) and vis_right > vis_left) ? (vis_right - vis_left) : (safe_bar_ms * 100)
        right_slot_ts = (not na(vis_right) and vis_right > min_future_ts) ? (vis_right - trunc(vis_span * 0.22)) : min_future_ts
        ipda_anchor_ts = max(min_future_ts, right_slot_ts)

        // Scale vertical lift cleanly with visible chart height (with ATR fallback)
        vis_hi    = highest(high, 100)
        vis_lo    = lowest(low, 100)
        atr_val   = atr(14)
        base_unit = (not na(vis_hi) and not na(vis_lo) and vis_hi > vis_lo) ? ((vis_hi - vis_lo) * 0.10) : ((na(atr_val) or atr_val <= 0) ? (tick * 25.0) : (atr_val * 0.16))
        line_lift = base_unit
        min_gap   = base_unit * 1.0
        used_y = []

        // 20-Day (or custom period) Vault
        mid20 = (h20 + l20) / 2.0
        t20M  = (t20H + t20L) / 2
        p20  = text(inp_ipda_lookback)
        f_draw_vault_level(t20H, h20,   p20 + "-H",  t20H, ipda_anchor_ts, used_y, min_gap, line_lift)
        f_draw_vault_level(t20L, l20,   p20 + "-L",  t20L, ipda_anchor_ts, used_y, min_gap, line_lift)
        f_draw_vault_level(t20H, mid20, p20 + "-EQ", t20M, ipda_anchor_ts, used_y, min_gap, line_lift)

        // 40-Day Vault
        if not na(h40) and not na(l40)
            mid40 = (h40 + l40) / 2.0
            t40M  = (t40H + t40L) / 2
            f_draw_vault_level(t40H, h40,   "40-H",  t40H, ipda_anchor_ts, used_y, min_gap, line_lift)
            f_draw_vault_level(t40L, l40,   "40-L",  t40L, ipda_anchor_ts, used_y, min_gap, line_lift)
            f_draw_vault_level(t40H, mid40, "40-EQ", t40M, ipda_anchor_ts, used_y, min_gap, line_lift)

        // 60-Day Vault
        if not na(h60) and not na(l60)
            mid60 = (h60 + l60) / 2.0
            t60M  = (t60H + t60L) / 2
            f_draw_vault_level(t60H, h60,   "60-H",  t60H, ipda_anchor_ts, used_y, min_gap, line_lift)
            f_draw_vault_level(t60L, l60,   "60-L",  t60L, ipda_anchor_ts, used_y, min_gap, line_lift)
            f_draw_vault_level(t60H, mid60, "60-EQ", t60M, ipda_anchor_ts, used_y, min_gap, line_lift)

// ============================================================================
// 6. DAILY OPENING PRICE (EXPLICIT 00:00 SAST / NY RESET, 2PX PURPLE, +2 BARS)
// ============================================================================
dopen_tz   = inp_dopen_reset == "00:00 New York" ? "America/New_York" : "Africa/Johannesburg"
dopen_year = year(dopen_tz)
dopen_mon  = month(dopen_tz)
dopen_day  = day(dopen_tz)
dopen_key  = (dopen_year * 10000) + (dopen_mon * 100) + dopen_day

keep prev_dopen_key = na
keep day_open_ts    = na
keep day_open_px    = na
keep dopen_line     = na
keep dopen_label    = na

is_new_session_day = na(prev_dopen_key) or (dopen_key != prev_dopen_key)

if is_new_session_day
    prev_dopen_key = dopen_key
    day_open_ts    = time
    day_open_px    = open

if inp_show_dopen and not na(day_open_px) and not na(day_open_ts)
    if isLast
        dopen_right_ts = time + (inp_dopen_ext_bars * safe_bar_ms)
        dopen_lbl_ts   = time + ((inp_dopen_ext_bars + 1) * safe_bar_ms)
        dopen_tag   = inp_dopen_reset == "00:00 New York" ? "NY DO: " : "SAST DO: "

        if na(dopen_line)
            dopen_line = segment(day_open_ts, day_open_px, dopen_right_ts, day_open_px, color = inp_dopen_color, width = inp_dopen_width, style = 'solid')
        else
            dopen_line.x1 = day_open_ts; dopen_line.y1 = day_open_px
            dopen_line.x2 = dopen_right_ts; dopen_line.y2 = day_open_px
            dopen_line.color = inp_dopen_color
            dopen_line.width = inp_dopen_width

        dopen_txt = dopen_tag + price(day_open_px)
        if na(dopen_label)
            dopen_label = label(dopen_txt, day_open_px, x = dopen_lbl_ts, color = transparent_bg, place = 'right', shape = 'tag', textColor = inp_dopen_color, size = active_lbl_size, align = 'left')
        else
            dopen_label.x = dopen_lbl_ts; dopen_label.price = day_open_px
            dopen_label.text = dopen_txt
            dopen_label.color = transparent_bg
            dopen_label.textColor = inp_dopen_color
            dopen_label.size = active_lbl_size
else
    if not na(dopen_line)
        dopen_line.remove()
        dopen_line = na
    if not na(dopen_label)
        dopen_label.remove()
        dopen_label = na
