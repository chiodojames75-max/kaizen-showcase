/* ==== kzfinal-1214 ==== */ ;try{(function(){
  /* Dec 14 · build 76 audit (the founder: "anything that's not glass that should be", cut-off words, odd checks):
     the last solid cards turn glass, long goal names wrap instead of cutting off, and every done check on To-dos is white. */
  if (window.__kzfin) return; window.__kzfin = 1;
  var P = 'html body:not(' + Array(840).join('#Q') + '):not(' + Array(1000).join('#Q') + ') ';
  var G = 'background:linear-gradient(165deg,rgba(255,255,255,.10),rgba(255,255,255,.04) 55%,rgba(255,255,255,.025))!important;border:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 2px rgba(0,0,0,.25),0 8px 22px rgba(0,0,0,.35)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important';
  var B = 'background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.06) 60%,rgba(255,255,255,.04))!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.24),inset 0 -1px 2px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.32)!important;color:#F2F2F5!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important';
  var W = 'background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:inset 0 1px 0 #fff,inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.3),0 4px 12px rgba(0,0,0,.35)!important;color:#111!important;-webkit-text-fill-color:#111!important';
  var RED = 'background:linear-gradient(160deg,rgba(255,105,97,.55),rgba(255,69,58,.28))!important;border:1px solid rgba(255,140,130,.55)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -2px 3px rgba(0,0,0,.2),0 0 12px rgba(255,69,58,.3),0 4px 12px rgba(0,0,0,.35)!important;color:#fff!important';
  var GOLDG = 'background:linear-gradient(160deg,rgba(255,214,110,.30),rgba(235,192,85,.14) 55%,rgba(200,150,50,.10))!important;border:1px solid rgba(255,222,140,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 6px 18px rgba(0,0,0,.35)!important';
  var css = [
    // solid cards that were left behind: Today's 66 card and Tonight, Feed requests, the goals year card, a goal's calendar and 66 card,
    // the Me dashboard tiles and the Journal quote card
    P + '.kze.kze.kze.kze.kze,' + P + '.kztn-card.kztn-card.kztn-card.kztn-card.kztn-card,' + P + '.fd-req.fd-req.fd-req.fd-req.fd-req,' + P + '.kzmg2-yr.kzmg2-yr.kzmg2-yr.kzmg2-yr.kzmg2-yr,' + P + '.kz-g1hist.kz-g1hist.kz-g1hist.kz-g1hist.kz-g1hist,' + P + '.kz66-gp.kz66-gp.kz66-gp.kz66-gp.kz66-gp,' + P + '.kzhv-tile.kzhv-tile.kzhv-tile.kzhv-tile.kzhv-tile,' + P + '#kz-qlist > .kz-card.kz-card.kz-card.kz-card{' + G + '}',
    // Today's Quick note and Journal buttons
    P + '.kznx-q.kznx-q.kznx-q.kznx-q > button,' + P + '.kznx-q.kznx-q.kznx-q.kznx-q > a{' + B + '}',
    // plain buttons on Account and Archive
    P + '.kz-si-skip.kz-si-skip.kz-si-skip.kz-si-skip.kz-si-skip,' + P + '.kz-quiet:not(.gold){' + B + '}',
    P + '.kz-quiet.gold{' + GOLDG + ';color:#F2C14E!important}',
    // Dec 14 · the founder: the Quit check-in sheet fits the glass theme. Glass sheet, each quit on its own glass card,
    // I slipped is plain glass, Clean today is green glass, Later is a glass pill
    P + '#kzqp .kzqp-c.kzqp-c.kzqp-c.kzqp-c{background:linear-gradient(170deg,rgba(44,44,48,.94),rgba(20,20,22,.97) 60%,rgba(14,14,16,.98))!important;border:1px solid rgba(255,255,255,.14)!important;border-bottom:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 -12px 40px rgba(0,0,0,.65)!important}',
    P + '#kzqp .kzqp-r.kzqp-r.kzqp-r.kzqp-r{' + G + ';border-radius:18px!important;padding:12px 12px 12px 16px!important;margin:10px 0 0!important;gap:10px!important}',
    P + '#kzqp .kzqp-sl.kzqp-sl.kzqp-sl.kzqp-sl{' + B + ';color:#E5E5EA!important;-webkit-text-fill-color:#E5E5EA!important}',
    P + '#kzqp .kzqp-ok.kzqp-ok.kzqp-ok.kzqp-ok{background:linear-gradient(160deg,rgba(48,209,88,.48),rgba(48,209,88,.2) 60%,rgba(30,150,60,.16))!important;border:1px solid rgba(120,230,150,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(48,209,88,.28),0 4px 12px rgba(0,0,0,.35)!important;color:#EFFFF3!important;-webkit-text-fill-color:#EFFFF3!important}',
    P + '#kzqp .kzqp-later.kzqp-later.kzqp-later.kzqp-later{' + B + ';display:block!important;width:100%!important;min-height:50px!important;border-radius:999px!important;margin-top:18px!important;color:#E5E5EA!important;-webkit-text-fill-color:#E5E5EA!important;font-weight:600!important}',
    P + '#kzqp .kzqp-c.kzqp-c.kzqp-c.kzqp-c > p{border-bottom:0!important;padding-bottom:4px!important}',
    // Dec 14 b · the founder: the timer's Start buttons are gold glass, not flat yellow
    P + '.kztm-btn.kztm-btn.kztm-btn.kztm-btn.gold{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    P + '.kztm-btn.kztm-btn.kztm-btn.kztm-btn.gold *{color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    // Dec 15 · the founder: Quick note's area chips and the Area button are glass, and the screen behind is plain black (no orange glow)
    P + '.kzvn.kzvn.kzvn.kzvn{background:#000!important;background-image:none!important}',
    P + '.kzvn .kzvn-chips.kzvn-chips.kzvn-chips button:not(.on),' + P + '.kzvn .kzvn-ah.kzvn-ah.kzvn-ah.kzvn-ah{' + B + ';border-radius:14px!important;color:#F2F2F7!important;-webkit-text-fill-color:#F2F2F7!important}',
    P + '.kzvn .kzvn-chips.kzvn-chips.kzvn-chips button.on{background:linear-gradient(160deg,color-mix(in srgb,var(--c) 34%,transparent),color-mix(in srgb,var(--c) 14%,transparent))!important;border:1px solid color-mix(in srgb,var(--c) 70%,transparent)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 4px 12px rgba(0,0,0,.35)!important;border-radius:14px!important;color:#fff!important}',
    // Dec 15 b · the founder: Journal notes. The note cards, the All / area chips, the area chips and the reminder card in a note
    // are glass; the reminder's round button is an X (it removes that reminder)
    P + '.kznt-card.kznt-card.kznt-card.kznt-card{' + G + ';border-radius:22px!important}',
    P + '.kznt-filter .kznt-chip.kznt-chip.kznt-chip:not(.on),' + P + '.kznt-chips .kznt-chip.kznt-chip.kznt-chip:not(.on):not([aria-pressed="true"]),' + P + '.kznrp-fq .kznt-chip.kznt-chip.kznt-chip:not(.on):not([aria-pressed="true"]){' + B + ';color:#F2F2F7!important;-webkit-text-fill-color:#F2F2F7!important}',
    P + '.kznt-filter .kznt-chip.kznt-chip.kznt-chip.on,' + P + '.kznt-chips .kznt-chip.kznt-chip.kznt-chip[aria-pressed="true"],' + P + '.kznt-chips .kznt-chip.kznt-chip.kznt-chip.on,' + P + '.kznrp-fq .kznt-chip.kznt-chip.kznt-chip[aria-pressed="true"],' + P + '.kznrp-fq .kznt-chip.kznt-chip.kznt-chip.on{' + W + ';color:#111!important;-webkit-text-fill-color:#111!important}',
    P + '.kznrp-row.kznrp-row.kznrp-row.kznrp-row{' + G + ';border-radius:20px!important}',
    P + '.kznrp-at.kznrp-at.kznrp-at.kznrp-at{' + B + ';border-radius:14px!important;color:#fff!important}',
    P + '.kznrp-x.kznrp-x.kznrp-x.kznrp-x::before{-webkit-mask-image:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.6%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\')!important;mask-image:url(\'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22black%22 stroke-width=%222.6%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M6 6l12 12M18 6L6 18%22/%3E%3C/svg%3E\')!important;width:15px!important;height:15px!important}',
    P + '[data-kztm-go][data-kztm-go][data-kztm-go][data-kztm-go],' + P + '.kztm-btn.kztm-btn.kztm-btn.kztm-btn.kztm-btn[data-kztm-go]{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}',
    P + '.kzr5-m.kzr5-m.kzr5-m.kzr5-m{' + G + ';border-radius:22px!important}',
    P + '.kzr5-mh.kzr5-mh.kzr5-mh.kzr5-mh{background:transparent!important;border:0!important;box-shadow:none!important}',
    P + '.kzr5-p.kzr5-p.kzr5-p.kzr5-p{' + B + ';border-radius:18px!important}',
    P + '.kzr5-p.kzr5-p.kzr5-p.kzr5-p:active{transform:scale(.97)}',
    P + '.kzn-sheet .kzn-card.kzn-card.kzn-card.kzn-card{' + G + ';border-radius:22px!important;overflow:hidden!important}',
    P + '.kzn-sheet .kzn-card .kzn-row.kzn-row.kzn-row.kzn-row{background:transparent!important;box-shadow:none!important}',
    P + '.kzn-sheet .kzn-card input[type=time].kzn-x0,' + P + '.kzn-sheet .kzn-card .kzn-row input[type=time]{' + B + ';border-radius:12px!important}',
    P + '.kzn-sheet .kzn-prev.kzn-prev.kzn-prev:has(.kzios){display:flex!important;flex-direction:column!important;gap:8px!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important}',
    P + '.kzn-prev .kznr-one.kzios.kzios.kzios{display:flex!important;flex-direction:row!important;align-items:flex-start!important;gap:11px!important;padding:12px 14px 13px!important;border-radius:24px!important;background:linear-gradient(165deg,rgba(120,120,128,.42),rgba(90,90,96,.34))!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 22px rgba(0,0,0,.35)!important}',
    P + '.kzn-prev .kzios-ic{width:38px!important;height:38px!important;border-radius:9px!important;flex:0 0 38px!important;margin-top:1px!important;display:block!important}',
    P + '.kzn-prev .kzios-tx{flex:1 1 auto!important;min-width:0!important;display:flex!important;flex-direction:column!important;gap:1px!important}',
    P + '.kzn-prev .kzios-top{display:flex!important;align-items:baseline!important;gap:8px!important}',
    P + '.kzn-prev .kzios-top b{flex:1 1 auto!important;min-width:0!important;font-size:15px!important;font-weight:600!important;color:#fff!important;letter-spacing:-.01em!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    P + '.kzn-prev .kzios-w{flex:0 0 auto!important;font-size:13px!important;font-weight:400!important;color:rgba(235,235,245,.6)!important;letter-spacing:0!important}',
    P + '.kzn-prev .kzios .kznr-list.kznr-list{font-size:15px!important;line-height:1.3!important;color:#fff!important;white-space:pre-line!important;display:-webkit-box!important;-webkit-line-clamp:4!important;-webkit-box-orient:vertical!important;overflow:hidden!important}',
    P + '.kz-addsheet .kzglog-g.kzglog-g.kzglog-g{' + G + ';border-radius:22px!important;padding:16px 18px!important;margin:12px 0 0!important;display:flex!important}',
    P + 'ul.kzpa[data-p="day-list"] > li.kz-todo.kzpa-dn.kzpa-h.kzpa-h{order:999998!important}',   // Dec 15 · the founder: a done row sat above the Done title, still inside Anytime's card. All done rows share one place in the list, so the one carrying the title now always comes first
    /* Dec 15 · the founder: account step in setup: words centered in the space, the legal line small and faint under Not now, Sign in stays gold glass */
    P + '#kz-welcome [data-w-step="9"]:has([data-w="acctname"][hidden]) .kz-wl-head{margin-top:auto!important;margin-bottom:auto!important;align-items:center!important;text-align:center!important;padding:0 6px!important}' + P + '#kz-welcome [data-w-step="9"]:has([data-w="acctname"][hidden]) .kz-wl-mid{display:none!important}' + P + '#kz-welcome [data-w-step="9"] .kz-w-legal{margin:10px 8px 0!important;text-align:center!important;font:400 12px/1.4 var(--kz-sans,-apple-system,sans-serif)!important;color:rgba(235,235,245,.36)!important;-webkit-text-fill-color:rgba(235,235,245,.36)!important}' + P + '#kz-welcome [data-w-step="9"] .kz-w-legal a{color:inherit!important;-webkit-text-fill-color:inherit!important;text-decoration:underline!important}' + P + '#kz-welcome [data-w-step="9"] .kz-wl-act button[data-w="acctgo"],' + P + '#kz-welcome [data-w-step="9"] .kz-wl-act button[data-w="acctgo"]:active,' + P + '#kz-welcome [data-w-step="9"] .kz-wl-act button[data-w="acctgo"]:focus{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    /* Dec 15 · the founder: reflection card and its Save are glass, and the night's face shows on the entry */
    P + '.kz-journal49 .kz-j2-entry.kz-j2-entry{' + G + ';border-radius:20px!important;position:relative!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry .kz-jform{order:3!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry .kz-jtext[hidden],' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry [data-jedit][hidden]{display:none!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry .kz-jform textarea{background:rgba(0,0,0,.28)!important;border:1px solid rgba(255,255,255,.12)!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry [data-jsave]{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry [data-jcancel]{' + B + ';border:1px solid rgba(255,255,255,.14)!important;color:#fff!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry > .kzj-mood{position:absolute!important;top:11px!important;right:14px!important;display:inline-flex!important;align-items:center!important;gap:4px!important;height:22px!important;padding:0 9px 0 5px!important;border-radius:11px!important;background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.12)!important;font:600 12px var(--kz-sans,-apple-system,sans-serif)!important;color:#D4D4D8!important;pointer-events:none!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry > .kzj-mood i{font-style:normal!important;font-size:15px!important;line-height:1!important}' + P + '.kz-journal49 .kz-j2-entry.kz-j2-entry:has(> .kzj-mood) .kz-j2-q{margin-top:8px!important}',
    P + '.kz-sheet49:has(.kz-kindseg [data-kind="long"][aria-checked="true"]) .kzp-66,' + P + '.kz-sheet49:has(.kz-kindseg [data-kind="todo"][aria-checked="true"]) .kzp-66{display:none!important}',   // Dec 15 · phone: the 66 switch stayed on the Goal tab after the sheet was last closed on Quit
    P + 'button.kzi-send.kzi-send{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',   // Dec 15 · Add friends Send invite was solid gold
    /* Dec 15 · the founder's real plan: timed rows in Plan tomorrow broke onto two crooked lines and long names were cut mid letter */
    P + '.kz-pm-rows.kz-pm-rows > li{display:grid!important;grid-template-columns:16px 100px minmax(0,1fr) 26px!important;grid-auto-rows:auto!important;column-gap:10px!important;row-gap:0!important;align-items:center!important;flex-wrap:nowrap!important}' + P + '.kz-pm-rows.kz-pm-rows > li.timed{row-gap:6px!important;padding-top:8px!important;padding-bottom:8px!important}' + P + '.kz-pm-rows.kz-pm-rows > li > .kzpr-grip{grid-column:1!important;grid-row:1 / span 2!important;margin:0!important}' + P + '.kz-pm-rows.kz-pm-rows > li > select{grid-column:2!important;grid-row:1!important;width:100%!important;min-width:0!important;margin:0!important}' + P + '.kz-pm-rows.kz-pm-rows > li > .kz-pr-time{grid-column:2!important;grid-row:2!important;width:100%!important;min-width:0!important;margin:0!important;padding:0 2px!important;font-size:13px!important;justify-self:start!important}' + P + '.kz-pm-rows.kz-pm-rows > li > input[type=text]{grid-column:3!important;grid-row:1 / span 2!important;width:100%!important;min-width:0!important;margin:0!important;text-overflow:ellipsis!important;white-space:nowrap!important;overflow:hidden!important}' + P + '.kz-pm-rows.kz-pm-rows > li > [data-pr-del]{grid-column:4!important;grid-row:1 / span 2!important;margin:0!important;justify-self:end!important}',
    /* Dec 15 · the founder: swiping a row on To-dos showed a black block and wiped the Morning/Afternoon title above it */
    P + '[data-p="day-list"] > li.kz-todo.kzps-on.kzps-on{-webkit-clip-path:inset(-46px 0 0 0)!important;clip-path:inset(-46px 0 0 0)!important}' + P + '[data-p="day-list"] > li.kz-todo.kzps-on.kzps-on .kzps-acts::before{background:transparent!important;background-color:transparent!important}' + P + '[data-p="day-list"] > li.kz-todo.kzps-on.kzps-on::before{background:linear-gradient(165deg,rgba(255,255,255,.13),rgba(255,255,255,.06) 60%,rgba(255,255,255,.04))!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),inset 0 1px 0 rgba(255,255,255,.14)!important}' + P + '[data-p="day-list"] > li.kz-todo.kzps-on.kzps-on .kzps-acts .kzps-edit{' + B + ';border:1px solid rgba(255,255,255,.14)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 6px 14px rgba(0,0,0,.3)!important;color:#fff!important}' + P + '[data-p="day-list"] > li.kz-todo.kzps-on.kzps-on .kzps-acts .kzps-del{' + RED + ';border:1px solid rgba(255,140,130,.45)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 0 14px rgba(255,69,58,.25),0 6px 14px rgba(0,0,0,.3)!important;color:#fff!important}',
    P + '#kz-main ul.kz-todos > li.kz-todo.done.kzpa-dn.kzpa-dn,' + P + '#kz-main ul.kz-todos > li.kz-todo.done.kzpa-dn.kzpa-dn:active{background:transparent!important;background-color:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;padding-left:3px!important;padding-right:0!important}',   // Dec 15 · the founder: Done on To-dos looks like Done on Today, plain rows, no card
    P + '#kzt2#kzt2{padding-bottom:24px!important}',   // Dec 15 · real data showed a tall empty gap under Tonight on Today
    P + '.fd-tour .nx.nx{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',   // Dec 15 · Feed tour Next was solid gold
    /* Dec 15 c · the founder (fresh account pass): 66 setup buttons, profile settings, To-dos bottom room, quick add seam, swipe labels */
    P + 'button.kz66-go.kz66-go.kz66-go,' + P + '.kzr3-how.kzr3-how > button{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    P + '.fd-set.fd-set.fd-set{' + G + ';border-radius:20px!important}',
    P + '.fd-set.fd-set > div{border-bottom-color:rgba(255,255,255,.07)!important;background:transparent!important}',
    P + '#kz-plan-s1.kz-tsec,' + P + '#kz-plan-s1{padding-bottom:calc(150px + env(safe-area-inset-bottom,0px))!important}',
    P + '#kzt2 .kzt-sec.kzt-sec[data-sec="todo"] form.kzt-add + ul{border-top:0!important;border-top-color:transparent!important;box-shadow:none!important}',
    P + '#kzt2 .kzt-acts.kzt-acts > button{min-height:40px!important;height:40px!important;padding:3px 10px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:1px!important;font-size:12px!important;line-height:1.1!important;overflow:visible!important}',
    P + '#kzt2 .kzt-acts.kzt-acts > button svg{width:15px!important;height:15px!important;flex:0 0 15px!important}',
    P + 'ul[data-p="day-list"] > li.kzpq-li.kzpq-solo.kzpq-solo{border-radius:18px!important;overflow:hidden!important}',
    P + '.kzra .kzra-c button.a.a.a{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.6)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(0,0,0,.2),0 0 14px rgba(242,193,78,.28),0 6px 16px rgba(0,0,0,.35)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    P + '.kzra .kzra-c button.b.b.b{' + B + '}',
    P + '.kzra .kzra-tm.kzra-tm.kzra-tm{' + B + ';border-radius:14px!important}',
    P + '.kz-week7 > button.kz-wk.kz-wk,' + P + '.kz-week7.kz-week7 > button:not([aria-selected="true"]){' + G + ';border-radius:18px!important}',
    P + '.kz-week7.kz-week7 > button[aria-selected="true"]{' + B + ';border:1.5px solid rgba(255,255,255,.85)!important;border-radius:18px!important}',
    P + '#kzt2 .kzt-sec.kzt-sec[data-sec="todo"] form.kzt-add:has(+ ul > li){border-bottom:0!important;position:relative!important}',
    P + '#kzt2 .kzt-sec.kzt-sec[data-sec="todo"] form.kzt-add:has(+ ul > li)::after{content:""!important;position:absolute!important;left:20px!important;right:14px!important;bottom:0!important;height:1px!important;background:rgba(255,255,255,.08)!important;pointer-events:none!important}',
    P.replace('html body', 'html.kzo-dragging body') + 'ul[data-p="day-list"] > li.kz-todo.kz-todo.kz-todo,' + P.replace('html body', 'html.kzo-dragging body') + 'ul[data-p="day-list"] > li.kzpq-li.kzpq-li,' + P + '.kzo-ghost.kzo-ghost{border-radius:0!important;transition:transform .24s cubic-bezier(.22,.8,.24,1)!important}',
    P.replace('html body', 'html.kzo-dragging body') + 'ul[data-p="day-list"] > li.kz-todo.kzo-lift.kzo-lift.kzo-lift.kzo-lift{border-radius:0!important;background:#1C1C1E!important;z-index:50!important;transition:none!important}',
    // Dec 15 · the founder: the Journal snapshot entries on Me are glass cards
    P + '.kzfd-it.kzfd-it.kzfd-it.kzfd-it{' + G + ';border-radius:22px!important}',
    // Dec 15 · the founder: the to-do Time box is glass like Remind me next to it
    P + '.kz-ttime.kz-ttime.kz-ttime.kz-ttime input[type="time"]{' + B + ';border-radius:16px!important;color:#F2F2F7!important;-webkit-text-fill-color:#F2F2F7!important}',
    // Dec 15 · the founder: Who I'm becoming "Let's go" is gold glass like the timer's Start
    P + '.kzbc-b.kzbc-b.kzbc-b.kzbc-b.kzbc-b{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important;border-radius:18px!important}',
    P + '.kzbc-b.kzbc-b.kzbc-b.kzbc-b.kzbc-b, ' + P + '.kzbc-b.kzbc-b.kzbc-b.kzbc-b.kzbc-b *{color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    // Me › Journal snapshot chips are glass like the chart chips, the picked one white
    P + '.kzfd-seg.kzfd-seg.kzfd-seg.kzfd-seg > button:not(.on){' + B + ';color:#E5E5EA!important}',
    P + '.kzfd-seg.kzfd-seg.kzfd-seg.kzfd-seg > button.on{' + W + ';color:#000!important}',
    // Dec 14 b · the founder: My goals cards (Goals, Habits, Quit tabs) are glass
    P + 'a.kzmg3-f.kzmg3-f.kzmg3-f.kzmg3-f{' + G + '}',
    // Settings › Areas sheet: each area, its count, the new-area box and Add are glass; Done is a glass pill
    P + '.kzar-row.kzar-row.kzar-row.kzar-row{' + G + ';border-radius:18px!important}',
    P + '.kzar-row.kzar-row.kzar-row.kzar-row > small{' + B + ';border-radius:999px!important;color:#E5E5EA!important}',
    P + '.kzar-add.kzar-add.kzar-add.kzar-add > input{' + G + ';border-radius:16px!important;color:#fff!important}',
    P + '.kzar-btn.kzar-btn.kzar-btn.kzar-btn:not(.ghost){' + B + ';color:#fff!important}',
    P + '.kzar-btn.kzar-btn.kzar-btn.kzar-btn.ghost{' + B + ';display:block!important;width:100%!important;min-height:50px!important;border-radius:999px!important;margin-top:14px!important;color:#E5E5EA!important}',
    // Dec 14 c · the founder: a checked-in habit or quit ("Clean today. Tap to undo") and the month arrows on a goal page are glass
    P + '.kzgp-go.kzgp-go.kzgp-go.kzgp-go.done{' + B + ';color:#fff!important;-webkit-text-fill-color:#fff!important}',
    P + '.kzgp-go.kzgp-go.kzgp-go.kzgp-go.done svg,' + P + '.kzgp-go.kzgp-go.kzgp-go.kzgp-go.done svg path{stroke:#fff!important;color:#fff!important}',
    P + '.kzmo-nav.kzmo-nav.kzmo-nav.kzmo-nav{' + B + '}',
    // Dec 14 d · the founder: the Delete sheet (Archive instead / Delete for good) floats as a glass card with no empty space under it
    P + '.kzr6d.kzr6d.kzr6d.kzr6d .sh,' + P + '.kzgp-sh.kzgp-sh.kzgp-sh.kzgp-sh{left:12px!important;right:12px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 10px)!important;top:auto!important;height:auto!important;min-height:0!important;max-height:none!important;border-radius:30px!important;padding:22px 18px 14px!important;background:linear-gradient(170deg,rgba(58,58,64,.94),rgba(30,30,34,.96) 55%,rgba(22,22,26,.97))!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 20px 50px rgba(0,0,0,.6)!important;-webkit-backdrop-filter:blur(24px)!important;backdrop-filter:blur(24px)!important}',
    P + '.kzr6d.kzr6d.kzr6d.kzr6d .sh button:not(.red):not(.plain),' + P + '.kzgp-sh.kzgp-sh.kzgp-sh.kzgp-sh button:not(.red):not(.plain){' + B + ';border-radius:999px!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    P + '.kzr6d.kzr6d.kzr6d.kzr6d .sh button.red,' + P + '.kzgp-sh.kzgp-sh.kzgp-sh.kzgp-sh button.red{' + RED + ';border-radius:999px!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    P + '.kzr6d.kzr6d.kzr6d.kzr6d .sh button.plain,' + P + '.kzgp-sh.kzgp-sh.kzgp-sh.kzgp-sh button.plain{background:transparent!important;border:0!important;box-shadow:none!important;height:46px!important;margin-top:4px!important;color:#C7C7CC!important;-webkit-text-fill-color:#C7C7CC!important}',
    // Dec 14 d · the founder: the Edit task sheet is glass all the way through (boxes, both pickers, days, reminder chips, Save, Delete)
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-card{background:linear-gradient(170deg,#34343A,#1C1C20 50%,#131316)!important;border:1px solid rgba(255,255,255,.12)!important;border-bottom:0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 -10px 40px rgba(0,0,0,.5)!important}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-name,' + P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-time,' + P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-parts,' + P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzer-seg{' + G + '}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-card button:not(.kzo-save):not(.kzo-del):not(.on):not([aria-pressed="true"]){' + B + ';color:#E5E5EA!important;-webkit-text-fill-color:#E5E5EA!important}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-card button.on:not(.kzo-save),' + P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-card button[aria-pressed="true"]{' + W + ';color:#000!important;-webkit-text-fill-color:#000!important}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-parts.kzo-parts.kzo-parts > button:not(.on):not(.kzo-save):not(.kzo-del):not([aria-pressed="true"]),' + P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzer-seg.kzer-seg.kzer-seg > button:not(.on):not(.kzo-save):not(.kzo-del):not([aria-pressed="true"]){background:transparent!important;border-color:transparent!important;box-shadow:none!important}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-save{background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26))!important;border:1px solid rgba(255,222,140,.65)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)!important;color:#FFF7E0!important;-webkit-text-fill-color:#FFF7E0!important}',
    P + '.kzo-sheet.kzo-sheet.kzo-sheet.kzo-sheet .kzo-del{' + RED + ';border-radius:999px!important;min-height:48px!important;width:100%!important;margin-top:10px!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
    // Dec 14 d · the founder: a stray grey line showed while scrolling a journal entry page (its scroll bar, drawn in the wrong spot while it slides in)
    '.kzgr-pg::-webkit-scrollbar,.kzgr-pg *::-webkit-scrollbar,.kzo-sheet *::-webkit-scrollbar,.kzgp-pop *::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;background:transparent!important}',
    '.kzgr-pg{scrollbar-width:none!important}',
    // Dec 15 · the founder: when every to-do is done, the quick add row stands alone: round on all four corners, no empty strip under it
    P + '#kzt2 .kzt-sec.kzt-sec.kzt-sec > ul:empty,' + P + '#kzt2 .kzt-sec.kzt-sec.kzt-sec > ul:not(:has(> li)){display:none!important}',
    P + '#kzt2 .kzt-sec.kzt-sec.kzt-sec > form.kzt-add:has(+ ul:empty),' + P + '#kzt2 .kzt-sec.kzt-sec.kzt-sec > form.kzt-add:has(+ ul:not(:has(> li))),' + P + '#kzt2 .kzt-sec.kzt-sec.kzt-sec > form.kzt-add:last-child{border-radius:18px!important;border-bottom:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 12px 20px -10px rgba(0,0,0,.5)!important}',
    P + 'ul.kzpa.kzpq-solo[data-p="day-list"] > li.kzpq-li.kzpq-li.kzpq-li form.kzpq{border-radius:18px!important;border-bottom:1px solid rgba(255,255,255,.12)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 12px 20px -10px rgba(0,0,0,.5)!important}',
    P + '#kzt2 section.kzt-done.kzt-done.kzt-done{border-top:0!important}',
    // a long goal name wraps to two lines instead of being cut off with ...
    P + '.kz-g1name.kz-g1name.kz-g1name.kz-g1name.kz-g1name{white-space:normal!important;overflow:hidden!important;text-overflow:clip!important;display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:3!important;overflow-wrap:anywhere!important;font-size:28px!important;line-height:1.15!important}',
    // To-dos: a done plan item gets the same white check as a done to-do
    P + 'ul.kzpa[data-p="day-list"] li.done .kzq-chk.kzq-chk.kzq-chk.kzq-chk,' + P + 'ul.kzpa[data-p="day-list"] .kzq-chk.kzq-chk.kzq-chk.kzq-chk.on,' + P + 'ul.kzpa[data-p="day-list"] .kz-tcheck.on,' + P + 'ul.kzpa[data-p="day-list"] li.done .kz-tcheck{' + W + ';color:#111!important}',
    P + 'ul.kzpa[data-p="day-list"] li.done .kzq-chk svg,' + P + 'ul.kzpa[data-p="day-list"] .kzq-chk.on svg,' + P + 'ul.kzpa[data-p="day-list"] .kz-tcheck.on svg,' + P + 'ul.kzpa[data-p="day-list"] li.done .kz-tcheck svg{color:#111!important;stroke:#111!important}'
  ].join('\n');
  // Dec 14 c · the founder: goal, habit and quit pages scroll far enough that the last card clears the tab bar
  if (/\/goal(\.html)?$/.test(location.pathname)) css += '\n' + P + '#kz-goalpage.kz-goalpage, ' + P + '#kz-goalpage{padding-bottom:calc(env(safe-area-inset-bottom) + 150px)!important}' +
    '\n' + P + '#kz-goalpage.kz-goalpage:has(+ #kz-goaljournal:not([hidden])){padding-bottom:14px!important}';   // Dec 21: room for the tab bar only when nothing follows; it was an empty gap above the journal
  // Dec 14 d · the founder ("make it quicker to open a habit, goal or quit"): a finger landing on one on Today tells the app which one,
  // so its prebuilt goal screen switches before the tap even finishes
  document.addEventListener('touchstart', function (e) {
    var t = e.target, a = t && t.closest && t.closest('#kzt2 a.kzt-tx'); if (!a) return;
    var li = a.closest('li.kzt-row'), m = li && /^(hab|goal|quit):(.+)$/.exec(li.getAttribute('data-k') || ''); if (!m) return;
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'warmGoal', id: m[2] }); } catch (x) {}
  }, { passive: true, capture: true });
  // on the goal screen: switching to the goal it already just switched to does nothing (the tap's own switch is free)
  if (/\/goal(\.html)?$/.test(location.pathname)) {
    var lastG = '', lastT = 0;
    var wrapG = function () {
      var sg = window.__kzShowGoal; if (!sg || sg.__kzfin) return;
      var w = function (id) { var now = Date.now(); if (id === lastG && now - lastT < 1500) { lastT = 0; return 1; } lastG = id; lastT = now; return sg.apply(this, arguments); };
      w.__kzfin = 1; w.__kzgq = sg.__kzgq; window.__kzShowGoal = w;
    };
    window.addEventListener('load', function () { setTimeout(wrapG, 0); setTimeout(wrapG, 800); });
  }
  // To-dos tab: mark the list when nothing open is left under the quick add row (its bottom corners round off)
  (function () {
    var q = 0;
    function solo() { q = 0; var ul = document.querySelector('ul.kzpa[data-p="day-list"]'); if (!ul) return;
      var open = ul.querySelector(':scope > li.kz-todo.kzpq-under:not(.kzpa-dn):not(.done)');
      var on = !open; if (ul.classList.contains('kzpq-solo') !== on) ul.classList.toggle('kzpq-solo', on);
      // Dec 15 · the founder: the quick add row sits at the top of Anytime, which comes after Morning, Afternoon, Evening and Night
      var add = ul.querySelector(':scope > li.kzpq-li'); if (!add) return;
      var rows = [].slice.call(ul.querySelectorAll(':scope > li.kz-todo:not(.kzpa-dn)')), anyO = null, maxO = -1;
      rows.forEach(function (li) { var o = parseInt(li.style.order, 10); if (isNaN(o)) return; if (o > maxO) maxO = o;
        var sm = li.querySelector('.kz-tbody small:not(.kzq-sub)'), tx = sm ? sm.textContent.split('·')[0].trim() : '';
        var any = !tx || tx === 'Anytime' || /^added /i.test(tx); if (any && !/^\d{1,2}:\d{2}/.test(tx) && (anyO === null || o < anyO)) anyO = o; });
      var want = String(anyO !== null ? anyO : maxO + 1); if (add.style.order !== want) add.style.order = want; }
    function soon() { if (!q) q = requestAnimationFrame(solo); }
    if (/\/plan(\.html)?$|pages\/plan/.test(location.pathname)) {
      var MO = window.MutationObserver; new MO(soon).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
      soon();
    }
  })();
  // Dec 14 d · the founder: tapping a to-do on Today opens the same Edit task sheet as on To-dos
  document.addEventListener('click', function (e) {
    var t = e.target, li = t && t.closest && t.closest('#kzt2 li.kzt-row[data-k^="todo:"]'); if (!li) return;
    if (t.closest('button,a,input,textarea,.kzt-ck,.kzt-acts') || li.classList.contains('kzt-sw') || li.classList.contains('open') || li.classList.contains('kzo-lift')) return;
    var K = window.KZ; if (!K || !K.openTaskSheet) return;
    try { K.openTaskSheet(K.key(K.today()), li.getAttribute('data-k').replace(/^todo:/, '')); } catch (x) {}
  });
  var st = document.createElement('style'); st.id = 'kzfin-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  // older modules add their style tags later; keep this one last so it wins the tie
  var hq = 0; function last() { hq = 0; var h = document.head || document.documentElement; if (h.lastElementChild !== st) h.appendChild(st); }
  // Dec 14 b · no watcher here: another module also keeps its style last, and the two kept swapping places forever,
  // restyling the whole page every frame (the founder: "insanely glitchy and super slow to start up" on 76)
  document.addEventListener('DOMContentLoaded', last); window.addEventListener('load', last);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzptr2-1215 ==== */ ;try{(function(){
  return;   // Dec 20 · the founder: no pull down to refresh anywhere (it also listened to every touch while scrolling)

  /* Dec 15 · the founder: Today, To-dos and Me pull down to refresh too, like the Feed. The spinner spins the whole time it shows
     and keeps spinning until it is gone. Letting go past the line redraws the page from what is saved (no reload). */
  if (window.__kzptr2 || window.__kzptr) return;
  var pg = (location.pathname.split('/').pop() || 'index').replace('.html', '');
  if (!/^(index|plan|me|)$/.test(pg)) return;
  window.__kzptr2 = 1;
  function boot() {
    var main = document.getElementById('kz-main'); if (!main) return;
    var st = document.createElement('style'); st.textContent =
      '.kzptr2{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 50px);z-index:60;width:32px;height:32px;margin-left:-16px;display:flex;align-items:center;justify-content:center;opacity:0;transform:translateY(-24px) scale(.6);pointer-events:none}' +
      '.kzptr2 svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round}' +
      '.kzptr2.go svg{animation:kzptr2s .8s linear infinite}@keyframes kzptr2s{to{transform:rotate(360deg)}}' +
      '.kzptr2.back{transition:opacity .25s,transform .3s cubic-bezier(.2,.9,.25,1)}' +
      '#kz-main.kzptr2-back{transition:transform .3s cubic-bezier(.2,.9,.25,1)}';
    document.head.appendChild(st);
    var ind = document.createElement('div'); ind.className = 'kzptr2'; ind.setAttribute('aria-hidden', 'true');
    ind.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9" /></svg>';
    document.body.appendChild(ind);
    var y0 = null, x0 = 0, d = 0, busy = false, MAX = 120, GO = 70, on = false;
    var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
    function blocked() {
      var h = document.documentElement, b = document.body;
      return h.classList.contains('kzo-dragging') || h.classList.contains('kzt66-on') || b.classList.contains('kz-noscroll') ||
        !!document.querySelector('.kzvn.on, .kzo-sheet, .kz-sheet49:not([hidden]), .kztp, .kztour, .kzsw-back, [role="dialog"][aria-modal="true"]:not([hidden])');
    }
    function paint(p) {
      main.style.transform = p ? 'translateY(' + p + 'px)' : '';
      var k = Math.min(1, p / GO); ind.style.opacity = String(k); ind.style.transform = 'translateY(' + (p * .3 - 24 + 24 * k) + 'px) scale(' + (.6 + .4 * k) + ')';
    }
    function settle(to) {
      main.classList.add('kzptr2-back'); ind.classList.add('back');
      setTimeout(function () { main.classList.remove('kzptr2-back'); ind.classList.remove('back'); if (!to && !busy) { ind.classList.remove('go'); main.style.transform = ''; } }, 340);
      paint(to);
    }
    document.addEventListener('touchstart', function (e) {
      y0 = null; on = false;
      if (busy || e.touches.length !== 1 || (window.scrollY || document.documentElement.scrollTop) > 0 || blocked()) return;
      var t = e.target; if (t.closest && t.closest('input, textarea, select, [contenteditable="true"], .kz-week7, .kzpa-chips')) return;
      y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; d = 0;
    }, { passive: true });
    document.addEventListener('touchmove', function (e) {
      if (y0 == null || busy) return;
      var dy = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
      if (!on) { if (Math.abs(dx) > Math.abs(dy) || dy < 6 || blocked()) { if (dy < 0 || Math.abs(dx) > 10) y0 = null; return; } on = true; }
      if ((window.scrollY || 0) > 0) { y0 = null; if (d) { d = 0; settle(0); } return; }
      if (e.cancelable) e.preventDefault();
      d = Math.max(0, Math.min(MAX, dy * .5)); paint(d); if (d > 0) ind.classList.add('go');
      if (d >= GO && !ind.dataset.hit) { ind.dataset.hit = 1; post({ type: 'tapFeel' }); }
      if (d < GO) delete ind.dataset.hit;
    }, { passive: false });
    function end() {
      if (y0 == null) return; y0 = null; delete ind.dataset.hit;
      if (!on) return; on = false;
      if (d < GO) { d = 0; settle(0); return; }
      busy = true; settle(48); var t0 = Date.now();
      try {
        document.dispatchEvent(new CustomEvent('kz:changed')); document.dispatchEvent(new CustomEvent('kz:todos'));
        window.dispatchEvent(new Event('kzfront')); window.dispatchEvent(new StorageEvent('storage', { key: 'kz_order' }));
      } catch (x) {}
      setTimeout(function () { busy = false; d = 0; settle(0); }, Math.max(0, 700 - (Date.now() - t0)));
    }
    document.addEventListener('touchend', end, { passive: true });
    document.addEventListener('touchcancel', end, { passive: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();}catch(e){setTimeout(function(){throw e},0)}

/* Dec 15 · the founder: every down arrow that closes something is an X now */
try{(function(){if(window.__kzx1215)return;window.__kzx1215=1;
  var SEL='button[aria-label^="Close"],button[aria-label^="close"],button[aria-label="Dismiss"],button[aria-label="Done"],[data-gx="close"],.kzg-close,.kzda-x,.kzsw-x,.kz-sheet-x';
  var t=0;function run(){t=0;var bs=document.querySelectorAll(SEL);for(var i=0;i<bs.length;i++){var ps=bs[i].querySelectorAll('path,polyline');for(var j=0;j<ps.length;j++){var p=ps[j],d=(p.getAttribute('d')||p.getAttribute('points')||'').replace(/\s+/g,' ').trim();
    if(/^M ?6 9 ?l ?6 6 ?6 ?-6$/i.test(d)||/^m6 9 6 6 6-6$/i.test(d)||d==='6 9 12 15 18 9'){var n=document.createElementNS('http://www.w3.org/2000/svg','path');n.setAttribute('d','M6 6l12 12M18 6L6 18');p.parentNode.replaceChild(n,p);}}}}
  function gold(){var g=document.querySelectorAll('[data-kztm-go]');for(var i=0;i<g.length;i++){var st=g[i].style;['background','background-color','background-image','border','color','-webkit-text-fill-color','box-shadow'].forEach(function(k){if(st.getPropertyValue(k))st.removeProperty(k);});}}
  /* Dec 15 · the founder: goals get Keep a log too, right under Milestones */
  function glog(){var sh=document.querySelector('.kz-addsheet');if(!sh)return;var row=sh.querySelector('[data-t="glog-w"]');if(!row)return;
    if(!row.__home){row.__home=row.parentNode;row.__next=row.nextSibling;}
    var long=sh.classList.contains('kzk-long'),bd=sh.querySelector('.kzbd');
    if(long&&bd){if(bd.nextSibling!==row){bd.parentNode.insertBefore(row,bd.nextSibling);}row.classList.add('kzglog-g');}
    else if(row.parentNode!==row.__home){row.__home.insertBefore(row,row.__next&&row.__next.parentNode===row.__home?row.__next:null);row.classList.remove('kzglog-g');}}
  /* Dec 15 · the founder: a checked to-do must always drop into Done (one stayed in Anytime) */
  var dseen={};function dfix(){var ul=document.querySelector('ul[data-p="day-list"]');if(!ul||document.documentElement.classList.contains('kzo-dragging'))return;var now=Date.now(),miss=0;
    [].forEach.call(ul.querySelectorAll(':scope > li.kz-todo'),function(li){var k=li.getAttribute('data-kzk')||li.textContent;if(li.classList.contains('done')&&!li.classList.contains('kzpa-dn')){if(!dseen[k])dseen[k]=now;else if(now-dseen[k]>1600){li.classList.add('kzpa-dn');miss=1;}}else delete dseen[k];});
    if(miss){var dn=[].slice.call(ul.querySelectorAll(':scope > li.kz-todo.kzpa-dn'));dn.forEach(function(li,j){if(j===0){li.setAttribute('data-kzpah','Done');li.classList.add('kzpa-h');}else{li.removeAttribute('data-kzpah');li.classList.remove('kzpa-h');}});}
    if(Object.keys(dseen).length)setTimeout(q,700);}
  /* Dec 15 · the founder: a reflection shows the face he picked that night */
  var FC={1:['\ud83d\ude1e','Rough'],2:['\ud83d\ude15','Meh'],3:['\ud83d\ude10','Okay'],4:['\ud83d\ude42','Good'],5:['\ud83d\ude04','Great']};
  function mood(){var es=document.querySelectorAll('.kz-j2-entry[data-day]');if(!es.length||!window.KZ)return;var m={};try{m=KZ.get('mood',{})||{};}catch(e){}
    [].forEach.call(es,function(e){var v=+m[e.getAttribute('data-day')]||0,b=e.querySelector(':scope > .kzj-mood');if(!FC[v]){if(b)b.remove();return;}
      var h='<i>'+FC[v][0]+'</i>'+FC[v][1];if(!b){b=document.createElement('span');b.className='kzj-mood';e.appendChild(b);}if(b.innerHTML!==h)b.innerHTML=h;});}
  var r0=run;run=function(){r0();gold();glog();dfix();mood();};
  function q(){if(!t)t=setTimeout(run,60);}
  function boot(){run();try{new MutationObserver(q).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});}catch(e){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzperf-1215 ==== */ ;try{(function(){if(window.__kzperf1215)return;window.__kzperf1215=1;
  /* Dec 15 · the founder: "the whole app feels heavy". The chime after a check-off started the phone's sound engine inside the same
     moment as the tap (about 20 ms on its own). It now plays just after the screen has drawn the check: same sound, no stall. */
  function wrapSound(){var K=window.KZ;if(!K||!K.sound||K.sound.__kzlate)return false;var o=K.sound;K.sound=function(){var a=arguments,t=this;requestAnimationFrame(function(){setTimeout(function(){try{o.apply(t,a);}catch(e){}},0);});};K.sound.__kzlate=1;return true;}
  var n=0;(function w(){if(wrapSound()||++n>40)return;setTimeout(w,100);})();
  setTimeout(function(){var K=window.KZ;if(K&&K.sound&&!K.sound.__kzlate)wrapSound();},5000);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztoursmooth-1215 ==== */ ;try{(function(){if(window.__kztsm)return;window.__kztsm=1;
  /* Dec 15 · the founder ("make the tour much smoother, no lag spikes or little jumps"):
     1. The dim around the outline was a shadow 9999 px wide. Every time the outline moved, the phone redrew that giant
        shadow on every frame. The dim is now one screen-sized shape with the hole cut out, redrawn only while the outline
        moves. The gold outline itself is just a thin ring.
     2. When the tour moves to another tab, that tab used to show undimmed for a moment before its own tour layer came up.
        The tab now dims itself the moment the tour says it is next, so the switch lands on an already-dim screen. */
  var D=document,NS='http://www.w3.org/2000/svg',DIM='rgba(0,0,0,.66)';
  var css='.kztour-hole.kztour-hole.kztour-hole,.kztp-hole.kztp-hole.kztp-hole{box-shadow:0 0 0 2px rgba(235,192,85,.95)!important;will-change:top,left,width,height}'+
    '.kztour-hole.kztour-hole.none,.kztp-hole.kztp-hole.none{box-shadow:none!important}'+
    '.kztsm-dim{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible}'+
    '.kztour > .kztsm-dim ~ .kztour-card,.kztp > .kztsm-dim ~ .kztp-card{z-index:2}'+
    '.kztsm-pre{position:fixed;inset:0;z-index:2147482999;background:'+DIM+';pointer-events:none;transition:opacity .25s ease}';
  function addCss(){if(D.getElementById('kztsm-css'))return;var st=D.createElement('style');st.id='kztsm-css';st.textContent=css;(D.head||D.documentElement).appendChild(st);}
  function rr(x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));return 'M'+(x+r)+' '+y+'H'+(x+w-r)+'A'+r+' '+r+' 0 0 1 '+(x+w)+' '+(y+r)+'V'+(y+h-r)+'A'+r+' '+r+' 0 0 1 '+(x+w-r)+' '+(y+h)+'H'+(x+r)+'A'+r+' '+r+' 0 0 1 '+x+' '+(y+h-r)+'V'+(y+r)+'A'+r+' '+r+' 0 0 1 '+(x+r)+' '+y+'Z';}
  var loop=0,last={};
  function frame(){loop=0;var ovs=D.querySelectorAll('.kztour, .kztp');if(!ovs.length)return;var W=innerWidth,H=innerHeight;
    for(var i=0;i<ovs.length;i++){var ov=ovs[i],hole=ov.querySelector(':scope > .kztour-hole, :scope > .kztp-hole');if(!hole)continue;
      var sv=ov.__kzsv;if(!sv||!sv.isConnected){sv=D.createElementNS(NS,'svg');sv.setAttribute('class','kztsm-dim');sv.setAttribute('aria-hidden','true');var pa=D.createElementNS(NS,'path');pa.setAttribute('fill',DIM);pa.setAttribute('fill-rule','evenodd');sv.appendChild(pa);ov.insertBefore(sv,ov.firstChild.nextSibling||null);ov.__kzsv=sv;ov.__kzp=pa;}
      var none=hole.classList.contains('none'),d='M0 0H'+W+'V'+H+'H0Z';
      if(!none){var r=hole.getBoundingClientRect();if(r.width>1&&r.height>1){var rad=parseFloat(getComputedStyle(hole).borderTopLeftRadius)||0;d+=rr(Math.round(r.left*2)/2,Math.round(r.top*2)/2,Math.round(r.width*2)/2,Math.round(r.height*2)/2,rad);}}
      if(ov.__kzd!==d){ov.__kzd=d;ov.__kzp.setAttribute('d',d);}
    }
    var pre=D.querySelector('.kztsm-pre');if(pre&&ovs.length)dropPre();
    loop=requestAnimationFrame(frame);}
  function kick(){addCss();if(!loop&&D.querySelector('.kztour, .kztp'))loop=requestAnimationFrame(frame);}
  /* the next tab dims itself as soon as the tour points at it */
  var PAGE={plan:'/pages/plan',tim:'/pages/me',rem:'/pages/me',bio:'/pages/me',jour:'/pages/journal',feed:'/pages/feed'};
  function mine(st){if(!st)return false;var p=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/');if(/^today:|^back$/.test(st))return p==='/'||p==='';var want=PAGE[st];if(!want)return false;return p===want||p===want+'/'||p.indexOf(want.split('/').pop())>-1;}
  var preT=0;function dropPre(){var p=D.querySelector('.kztsm-pre');if(!p)return;p.style.opacity='0';setTimeout(function(){if(p.parentNode)p.remove();},260);clearTimeout(preT);}
  function pre(){if(D.querySelector('.kztsm-pre, .kztour, .kztp')||!D.body)return;addCss();var p=D.createElement('div');p.className='kztsm-pre';p.setAttribute('aria-hidden','true');D.body.appendChild(p);clearTimeout(preT);preT=setTimeout(dropPre,3000);}
  window.__kzPreDim=function(){if(window.__kzPreDimmed)return;if(D.getElementById('kz-welcome')&&!D.getElementById('kz-welcome').hidden)return;window.__kzPreDimmed=1;pre();};
  addEventListener('storage',function(e){if(e.key!=='kz_tourstage')return;var v=null;try{v=JSON.parse(e.newValue);}catch(x){v=e.newValue;}if(mine(v))pre();});
  try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType===1&&n.classList&&(n.classList.contains('kztour')||n.classList.contains('kztp'))){kick();return;}}}}).observe(D.documentElement,{childList:true,subtree:false});}catch(e){}
  function bodyWatch(){if(!D.body)return setTimeout(bodyWatch,50);try{new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType===1&&n.classList&&(n.classList.contains('kztour')||n.classList.contains('kztp'))){kick();return;}}}}).observe(D.body,{childList:true});}catch(e){}kick();}
  bodyWatch();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzavsync-1215 ==== */ ;try{(function(){if(window.__kzavs)return;window.__kzavs=1;
  /* Dec 15 · the founder: after signing in, the photo came down from his account onto the phone, but Me had already drawn itself
     without it and never looked again. Every page now redraws its photo when the saved photo changes in another tab, and
     whenever the page comes to the front. */
  var D=document;function nudge(){if(!D.body)return;var c=D.createComment('kzav');D.body.appendChild(c);setTimeout(function(){if(c.parentNode)c.remove();},0);}
  addEventListener('storage',function(e){if(e.key==='kz_avatar')nudge();});
  addEventListener('kzactive',nudge);addEventListener('pageshow',nudge);
  D.addEventListener('visibilitychange',function(){if(!D.hidden)nudge();});
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzday3am-1221 ==== */ ;try{(function(){
  /* Dec 21 · QA 6: the day ends at 3 AM. If Kaizen stays open across it, the page reloads once so Today shows the new day.
     It waits while you are typing or a sheet is open, and checks again when the app comes back to the front. */
  if (window.__kzday3am) return; window.__kzday3am = 1;
  var K = window.KZ; if (!K || !K.today || !K.key) return;
  var start = K.key(K.today()), t = 0;
  function busy() {
    var a = document.activeElement;
    if (a && (a.tagName === 'TEXTAREA' || a.isContentEditable || (a.tagName === 'INPUT' && !/^(checkbox|radio|button|range|submit)$/i.test(a.type || '')))) return true;
    return [].some.call(document.querySelectorAll('.kz-sheet49, [role="dialog"]'), function (e) { return !e.hidden && !e.classList.contains('out') && e.getClientRects().length > 0; });
  }
  function arm() {
    clearTimeout(t); var n = new Date(), nx = new Date(n.getFullYear(), n.getMonth(), n.getDate(), 3, 0, 5);
    if (nx <= n) nx.setDate(nx.getDate() + 1);
    t = setTimeout(check, Math.min(nx - n, 3600000));
  }
  function check() {
    if (K.key(K.today()) === start) return arm();
    if (document.hidden) return;
    if (busy()) { clearTimeout(t); t = setTimeout(check, 60000); return; }
    location.reload();
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
  addEventListener('pageshow', check); addEventListener('kzactive', check);
  arm();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzhit44-1221 ==== */ ;try{(function(){
  /* Dec 21 · QA 7: small controls get a 44 point tap area (Apple's minimum). Nothing you can see changes: an invisible
     layer reaches past the edges. Segments and chips only grow up and down so they never steal a tap from the next one. */
  if (window.__kzhit44) return; window.__kzhit44 = 1;
  var st = document.createElement('style'); st.id = 'kzhit44';
  st.textContent =
    '#kzt2 .kzt-ck:not(.kzr7-pop)::after{content:"";position:absolute;top:-10px;bottom:-10px;left:-10px;right:-10px;background:none;border:0}' +
    '.kze-later,.kzmc-seg button,.kzmc-ch button{position:relative}' +
    '.kze-later::after{content:"";position:absolute;top:-9px;bottom:-9px;left:-4px;right:-4px}' +
    '.kzmc-seg button::after,.kzmc-ch button::after{content:"";position:absolute;top:-8px;bottom:-8px;left:0;right:0}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdbltap-1221 ==== */ ;try{(function(){
  /* Dec 21 · QA 12: a fast second tap on the same check box (within 350 ms) is ignored, so a double tap never checks and
     unchecks in one go. A tap on a different box always counts. */
  if (window.__kzdbltap) return; window.__kzdbltap = 1;
  var CHK = '.kzt-ck, .kz-tcheck, .kz-check, [data-kz-done], [data-tdo], [data-q-clean], .kzgp-go';
  var last = null, at = 0, blockEl = null, blockUntil = 0;
  function box(e) { return e.target && e.target.closest ? e.target.closest(CHK) : null; }
  function kill(e) { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); }
  // The checks react on touch end or pointer up, not click, so the whole second gesture is held back from its first event.
  addEventListener('pointerdown', function (e) {
    var t = box(e); if (!t) return; var now = Date.now();
    if (t === last && now - at < 350) { blockEl = t; blockUntil = now + 800; kill(e); return; }
    last = t; at = now; blockEl = null;
  }, { capture: true, passive: false });
  ['touchstart', 'pointerup', 'touchend', 'click'].forEach(function (type) {
    addEventListener(type, function (e) { var t = box(e); if (t && t === blockEl && Date.now() < blockUntil) { kill(e); if (type === 'click') blockEl = null; } }, { capture: true, passive: false });
  });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzbigtext-1221 ==== */ ;try{(function(){
  /* Dec 21 · the founder (QA 8): Kaizen follows the iPhone's text size. The app sets html.kz-bigtext when it is larger than normal;
     these rules only apply then. An important rule inside a @layer beats every rule outside one, so no #Q is needed. */
  if (window.__kzbigtext) return; window.__kzbigtext = 1;
  var B = 'html.kz-bigtext ', css = [
    B + '.kz-kindseg button{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}',
    B + '.kznt-entry{height:auto!important;max-height:none!important;flex:none!important}',
    B + '.kznt-entry em{white-space:normal!important;overflow:visible!important}',
    B + '.kzev-t span{white-space:normal!important;overflow:visible!important}',
    B + '.kzmc-hd{flex-wrap:wrap!important;row-gap:8px!important;height:auto!important}',
    B + '.kzmc-hd > div:first-child{flex:1 0 100%!important;max-width:none!important;overflow:visible!important}',
    B + '.kzbio-t{-webkit-line-clamp:none!important;line-clamp:none!important;max-height:none!important}',
    B + '.kzhv-grid{grid-template-columns:minmax(0,1fr)!important}',
    B + '.kz-jtabs.kz-seg{flex-wrap:wrap!important;height:auto!important;row-gap:8px!important}',
    B + '.kz-jtabs.kz-seg > .kz-chip{flex:0 0 auto!important;width:auto!important;max-width:none!important}',
    B + '.kzmg3-n,' + B + '.kz66-g b{white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere}',
    B + '.kz66-g{height:auto!important;padding-top:10px!important;padding-bottom:10px!important}'
  ];
  var st = document.createElement('style'); st.id = 'kzbigtext'; st.textContent = '@layer kzbig{' + css.join('\n') + '}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
