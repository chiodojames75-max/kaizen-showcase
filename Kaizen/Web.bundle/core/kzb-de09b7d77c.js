/* ==== kzfeed-1211 · the Feed tab ==== */ ;try{(function(){
  /* Dec 11 · the founder: the Feed tab (left of Today). Signed out: what Friends is + Sign in with Apple. First time: pick a
     username. Then: friends' posted days from the last 14 days (bars per category), cheer / nudge, friend requests,
     find friends by username or invite one from Contacts (iMessage), a friend's profile (this week's chart, their 66
     progress if they share it, recent days), block and report, and your own Friends settings. */
  var FR = window.KZFR; if (!FR || window.__kzfeed) return; window.__kzfeed = 1;
  var A = FR.api, esc = FR.esc, G = FR.G, FONT = FR.FONT, post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  FR.style();
  var css = [
    'html,body{margin:0;background:#000;color:#fff;font-family:' + FONT + ';-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}',
    'body{min-height:100vh;padding-bottom:calc(var(--tabh,84px) + 24px)}',
    '*{box-sizing:border-box}button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}',
    '.fd-hd{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 16px 10px}',
    /* Dec 22 · the founder: blurred, not black, like the other pages */ '.fd-hd::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.18) calc(100% - 12px),rgba(0,0,0,0));-webkit-backdrop-filter:blur(22px);backdrop-filter:blur(22px);-webkit-mask-image:linear-gradient(#000 calc(100% - 12px),rgba(0,0,0,0));mask-image:linear-gradient(#000 calc(100% - 12px),rgba(0,0,0,0))}',
    '.fd-hd h1{flex:1;margin:0;font-size:19px;font-weight:700;letter-spacing:-.01em;color:rgba(255,255,255,.55)}',
    '.fd-ib{position:relative;width:40px;height:40px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;padding:0;color:#fff;' + G + '}',
    '.fd-ib svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.fd-ib .dot{position:absolute;top:-2px;right:-2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#EBC055;color:#000;font:700 11px/18px ' + FONT + ';text-align:center}',
    '.fd-av{width:40px;height:40px;border-radius:50%;flex:none;display:grid;place-items:center;background:#2C2C2E;color:#fff;font-weight:700;font-size:16px}',
    '.fd-wrap{padding:4px 16px}',
    '.fd-card{border-radius:22px;background:#141416;border:1px solid #1F1F22;padding:16px;margin:0 0 12px;animation:fdIn .35s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes fdIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.fd-top{display:flex;align-items:center;gap:12px}.fd-top .t{flex:1;min-width:0}.fd-top b{display:block;font-size:16px}.fd-top small{display:block;color:#8E8E93;font-size:13px;margin-top:1px}',
    '.fd-more{width:34px;height:34px;border:0;background:none;color:#8E8E93;font-size:20px;line-height:1;padding:0}',
    '.fd-title{margin:12px 0 0;font-size:18px;font-weight:700;letter-spacing:-.01em}.fd-note{margin:6px 0 0;color:#C7C7CC;font-size:15px;line-height:1.4;white-space:pre-wrap}',
    '.fd-chips{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 0}.fd-chip{height:26px;padding:0 10px;border-radius:13px;background:#1C1C1E;color:#C7C7CC;font-size:12px;display:inline-flex;align-items:center;gap:6px}',
    '.fd-chip.o{color:#EBC976}',
    /* Dec 11 · the founder picked post B: the 66 Day Challenge is the post. Progress only, never what it is. */
    '.fd-card.fd-climb{background:radial-gradient(130% 90% at 100% 0%,rgba(235,192,85,.16),transparent 55%),#141416;border-color:rgba(235,192,85,.22)}',
    '.fd-cl-k{margin:16px 0 0;font-size:13px;font-weight:700;color:#EBC055}',
    '.fd-cl-d{display:flex;align-items:baseline;gap:8px;margin:4px 0 0}.fd-cl-d b{font-size:44px;font-weight:800;letter-spacing:-.03em;line-height:1}.fd-cl-d span{font-size:17px;font-weight:600;color:#8E8E93}',
    '.fd-cl-s{margin:6px 0 0;font-size:15px;color:#AEAEB2}',
    '.fd-cl-g{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px;margin:16px 0 0}.fd-cl-g i{aspect-ratio:1;border-radius:4px;background:#232326;transform-origin:50% 100%;animation:fdSq .4s cubic-bezier(.2,.9,.3,1) both}',
    '.fd-cl-g i.cp{box-shadow:inset 0 0 0 1.5px rgba(217,180,74,.6)}.fd-cl-g i.top{background:#1C1C1E;box-shadow:inset 0 0 0 1.5px #D9B44A}.fd-cl-g i.now{box-shadow:0 0 0 2px #fff}',
    '@keyframes fdSq{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}',
    '.fd-cl-cp{font-size:12px;font-weight:700;color:#D9B44A;background:rgba(217,180,74,.14);padding:5px 9px;border-radius:10px;flex:none}',
    '.fd-cl-a{margin:16px 0 0;padding:12px;border-radius:14px;background:#1C1C1E;font-size:14px;color:#D1D1D6}.fd-cl-a b{color:#fff}',
    /* Dec 11 · the founder: no 66 running = your own empty climb sits at the top of the feed ("Your empty climb") */
    '.fd-ghost{border-radius:22px;padding:16px;margin:0 0 12px;border:1.5px dashed rgba(235,192,85,.55);background:rgba(235,192,85,.05)}',
    '.fd-ghost .d{display:flex;align-items:baseline;gap:8px;margin:14px 0 0}.fd-ghost .d b{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1;color:#48484A}.fd-ghost .d span{font-size:16px;font-weight:600;color:#636366}',
    '.fd-ghost .g{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px;margin:14px 0 0}.fd-ghost .g i{aspect-ratio:1;border-radius:4px;background:#1C1C1E}.fd-ghost .g i.f{box-shadow:0 0 0 1.5px #EBC055}.fd-ghost .g i.cp{box-shadow:inset 0 0 0 1.5px rgba(217,180,74,.45)}.fd-ghost .g i.top{box-shadow:inset 0 0 0 1.5px #D9B44A}',
    '.fd-ghost p{margin:12px 0 0;font-size:14px;line-height:1.4;color:#AEAEB2}',
    '.fd-oak{display:flex;justify-content:center;margin:6px 0 4px;background:radial-gradient(46% 50% at 50% 50%,rgba(214,190,140,.12),rgba(214,190,140,0))}.fd-oak img{display:block;width:150px;height:131px;transform-origin:50% 96%}',
    '.fd-go66{display:flex;align-items:center;justify-content:center;width:100%;height:48px;margin:14px 0 0;border:0;border-radius:14px;background:linear-gradient(180deg,#EBC35F,#DFB344);color:#000;font:700 16px ' + FONT + '}',
    /* the one-time "One habit. 66 days." card */
    '.fd-s66{position:fixed;inset:0;z-index:2147483300;background:radial-gradient(90% 45% at 50% 0%,rgba(235,192,85,.28),transparent 70%),#000;color:#fff;font-family:' + FONT + ';display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 18px) 20px calc(env(safe-area-inset-bottom) + 20px);overflow-y:auto;opacity:0;transform:translateY(16px);transition:opacity .28s ease,transform .28s cubic-bezier(.2,.9,.3,1)}',
    '.fd-s66.in{opacity:1;transform:none}',
    '.fd-s66 .x{position:absolute;top:calc(env(safe-area-inset-top) + 10px);right:16px;width:36px;height:36px;border-radius:18px;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:18px}',
    '.fd-s66 .k{font-size:13px;font-weight:700;color:#EBC055;margin-top:28px}.fd-s66 h2{margin:8px 0 0;font-size:34px;font-weight:800;line-height:1.08;letter-spacing:-.02em}',
    '.fd-s66 .lead{margin:10px 0 0;font-size:16px;line-height:1.45;color:#AEAEB2}',
    '.fd-s66 .st{display:flex;gap:8px;margin-top:20px}.fd-s66 .st div{flex:1;padding:12px 10px;border-radius:14px;background:#141416}.fd-s66 .st b{display:block;font-size:20px;font-weight:800;color:#EBC055}.fd-s66 .st span{display:block;font-size:13px;line-height:1.3;color:#D1D1D6;margin-top:4px}',
    '.fd-s66 .cap{margin:22px 2px 8px;font-size:13px;font-weight:600;color:#8E8E93}',
    '.fd-s66 .ls{display:flex;flex-direction:column;gap:8px}.fd-s66 .ls button{display:flex;align-items:center;gap:12px;width:100%;min-height:60px;padding:10px 14px;border-radius:16px;background:#1C1C1E;border:1px solid transparent;color:#fff;text-align:left;font-family:inherit}',
    '.fd-s66 .ls button.on{background:rgba(235,192,85,.1);border-color:#EBC055}.fd-s66 .ls b{display:block;font-size:16px;font-weight:650}.fd-s66 .ls small{display:block;font-size:13px;color:#8E8E93;margin-top:2px}.fd-s66 .ls span{flex:1;min-width:0}',
    '.fd-s66 .ls i{flex:none;width:22px;height:22px;border-radius:11px;box-sizing:border-box;border:2px solid #48484A}.fd-s66 .ls button.on i{border:6px solid #EBC055}',
    '.fd-s66 .ft{margin-top:auto;padding-top:20px}.fd-s66 .ft .go{display:flex;align-items:center;justify-content:center;width:100%;height:54px;border:0;border-radius:16px;background:linear-gradient(180deg,#EBC35F,#DFB344);color:#000;font:700 17px ' + FONT + '}.fd-s66 .ft .go[disabled]{opacity:.4}',
    '.fd-s66 .ft .no{display:block;width:100%;margin-top:12px;background:none;border:0;font:600 15px ' + FONT + ';color:#8E8E93;padding:8px}',
    '.fd-s66 .none{padding:14px;border-radius:16px;background:#1C1C1E;font-size:15px;line-height:1.4;color:#D1D1D6}',
    '.fd-acts{display:flex;align-items:center;gap:8px;margin:14px 0 0}',
    '.fd-pill{height:36px;padding:0 14px;border-radius:999px;color:#fff;font:600 14px ' + FONT + ';display:inline-flex;align-items:center;gap:6px;' + G + '}',
    '.fd-still .fd-card,.fd-still .fd-cl-g i{animation:none!important}',
    /* Dec 12 · the founder: a smaller square chart on posts, and no checkpoints (no yellow outlines, no Checkpoint tag) */
    '.fd-cl-g{max-width:62%;gap:3px!important;margin-top:12px!important}.fd-cl-g i{border-radius:3px!important}.fd-cl-g i.cp,.fd-cl-g i.top,.fd-k66 .g i.cp,.fd-k66 .g i.top{box-shadow:none!important}.fd-cl-cp{display:none!important}',
    '.fd-pill{transition:background-color .18s,color .18s,transform .12s}.fd-pill:active{transform:scale(.96)}',
    '.fd-like.on svg{fill:#FF453A;stroke:#FF453A}.fd-like.on svg{animation:fdHeart .35s cubic-bezier(.3,1.6,.5,1)}@keyframes fdHeart{0%{transform:scale(.6)}100%{transform:scale(1)}}',
    '.fd-nudge.flash{background:#fff!important;color:#000!important;border-color:#fff!important;transition:none}',
    '.fd-pill svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
    '.fd-cnt{margin-left:auto;color:#8E8E93;font-size:13px}',
    '.fd-acts{justify-content:flex-end}.fd-like .fd-lc{font:700 14px ' + FONT + ';min-width:8px;display:inline-block;font-variant-numeric:tabular-nums}.fd-lc.bump{animation:fdBump .32s cubic-bezier(.2,1.6,.4,1)}@keyframes fdBump{40%{transform:translateY(-3px) scale(1.25)}}',
    '.fd-likeme{pointer-events:none;opacity:.75}.fd-likeme.has{opacity:1}',
    '.fd-day{margin:18px 2px 8px;color:#8E8E93;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}',
    '.fd-empty{text-align:center;padding:60px 8px 20px}.fd-empty h2{margin:0 0 8px;font-size:22px}.fd-empty p{margin:0 0 24px;color:#AEAEB2;font-size:15px;line-height:1.45}',
    '.fd-wide{display:flex;align-items:center;justify-content:center;width:100%;height:50px;border-radius:999px;color:#fff;font:600 16px ' + FONT + ';margin:0 0 12px;' + G + '}',
    '.fd-cta{display:block;width:100%;height:52px;border:0;border-radius:16px;background:#EBC055;color:#000;font:700 17px ' + FONT + '}',
    '.fd-apple{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:52px;border:0;border-radius:14px;background:#fff;color:#000;font:600 17px ' + FONT + '}',
    '.fd-apple svg{width:16px;height:20px;fill:#000;flex:none;margin-top:-3px}',
    '.fd-gate{padding:30px 20px 0}.fd-gate h2{margin:0 0 10px;font-size:26px;line-height:1.15}.fd-gate p{margin:0 0 22px;color:#AEAEB2;font-size:15px;line-height:1.45}',
    '.fd-gbars{display:flex;margin:0 0 22px}.fd-gbars i{height:10px;border-radius:5px;background:linear-gradient(90deg,#6EF0FF,#3FA9FF 55%,#1A68F0);box-shadow:0 0 12px rgba(64,170,255,.55)}',
    '.fd-fine{margin:14px 0 0;text-align:center;color:#8E8E93;font-size:13px;line-height:1.4}',
    '.fd-err{color:#FF6961;font-size:13px;margin:10px 0 0;min-height:1px}',
    '.fd-req{display:flex;align-items:center;gap:12px;padding:12px;border-radius:18px;background:#141416;border:1px solid #1F1F22;margin:0 0 8px}.fd-req .t{flex:1;min-width:0}.fd-req b{display:block;font-size:15px}.fd-req small{color:#8E8E93;font-size:13px}',
    '.fd-ok{height:34px;padding:0 14px;border:0;border-radius:999px;background:#EBC055;color:#000;font:700 14px ' + FONT + '}',
    '.fd-no{height:34px;padding:0 12px;border-radius:999px;color:#fff;font:600 14px ' + FONT + ';' + G + '}',
    '.fd-postme{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:18px;margin:0 0 14px;background:radial-gradient(120% 120% at 0% 0%,rgba(235,192,85,.18),rgba(235,192,85,0) 60%),#141416;border:1px solid rgba(235,192,85,.25)}',
    '.fd-postme .t{flex:1}.fd-postme b{display:block;font-size:15px}.fd-postme small{color:#AEAEB2;font-size:13px}',
    // full-screen layers (find friends, profile, inbox, settings)
    '.fd-ly{position:fixed;inset:0;z-index:100;background:#000;overflow:auto;transform:translateX(100%);transition:transform .32s cubic-bezier(.2,.9,.25,1);padding-bottom:calc(var(--tabh,84px) + env(safe-area-inset-bottom,0px) + 48px)}',
    '.fd-ly.in{transform:none}',
    '.fd-lh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top) + 10px) 16px 10px;background:linear-gradient(#000 calc(100% - 10px),rgba(0,0,0,0))}',
    '.fd-lh h2{flex:1;margin:0;font-size:20px;font-weight:700;text-align:center}.fd-lh .sp{width:40px}',
    '.fd-mine{margin:2px 0 14px;font-size:13px;font-weight:600;color:#8E8E93;text-align:center}',
    '.fd-pf .who{align-items:center!important;gap:18px!important;margin:4px 0 22px!important}.fd-pf .who .fd-av{width:86px!important;height:86px!important;font-size:32px!important}',
    '.fd-who2{flex:1;min-width:0}.fd-who2 h3{margin:0 0 8px;font-size:21px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fd-fsearch{display:block;width:100%;box-sizing:border-box;margin:2px 0 12px;padding:11px 14px 11px 38px;border:0;border-radius:12px;background:#1C1C1E url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2716%27 height=%2716%27 fill=%27none%27 stroke=%27%238E8E93%27 stroke-width=%272%27 stroke-linecap=%27round%27%3E%3Ccircle cx=%277%27 cy=%277%27 r=%275.5%27/%3E%3Cpath d=%27M11 11l4 4%27/%3E%3C/svg%3E") no-repeat 13px 50%;color:#fff;font:500 16px -apple-system,system-ui,sans-serif;-webkit-appearance:none;outline:none}.fd-fsearch::placeholder{color:#8E8E93}.fd-fsearch::-webkit-search-cancel-button{-webkit-appearance:none}',
    '.fd-fx{flex:none;border:0;background:none;color:#8E8E93;width:36px;height:44px;margin:0 -8px 0 2px;font:400 22px -apple-system,system-ui,sans-serif;line-height:44px;padding:0;-webkit-tap-highlight-color:transparent}.fd-fx:active{opacity:.5}.fd-row[hidden]{display:none!important}',
    '.fd-mc .bars i{transition:opacity .15s}.fd-mc .bars.pick i:not(.sel){opacity:.35}.fd-mc .bars i.sel{background:linear-gradient(#6EF0FF,#3FA9FF 50%,#1A68F0)}',
    '.fd-pf .fd-fl{cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity .12s}.fd-pf .fd-fl:active{opacity:.55}.fd-pf .fd-stats{display:flex;gap:22px}.fd-pf .fd-stats span{text-align:left;color:#8E8E93;font-size:14px;line-height:1.2}.fd-pf .fd-stats b{display:block;margin-top:3px;color:#fff;font-size:19px;font-weight:600}',
    '.fd-mc{margin:0 0 22px;border-radius:18px;padding:16px;background:radial-gradient(120% 140% at 0% 0%,rgba(235,192,85,.28) 0%,rgba(235,192,85,.06) 45%,#141416 75%);border:1px solid rgba(235,192,85,.25)}',
    '.fd-mc .hd{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}.fd-mc .hd b{font-size:17px;font-weight:700;color:#fff}.fd-mc .hd em{font-size:12px;font-weight:600;font-style:normal;color:#8E8E93;margin-left:5px}',
    '.fd-mc .seg{display:flex;flex:none;background:#1C1C1E;border-radius:10px;padding:3px;gap:2px}.fd-mc .seg button{border:0;background:none;font:600 13px inherit;color:#8E8E93;padding:6px 10px;border-radius:8px}.fd-mc .seg button.on{background:#fff;color:#000}',
    '.fd-mc .ch{display:flex;gap:8px;flex-wrap:wrap}.fd-mc .ch button{border:0;font:600 13px inherit;color:#8E8E93;padding:6px 12px;border-radius:999px;background:#1C1C1E}.fd-mc .ch button.on{background:#fff;color:#000}',
    '.fd-mc .bars{display:flex;align-items:flex-end;gap:6px;height:130px;margin-top:16px;padding-bottom:22px}.fd-mc .bars.many{gap:3px}',
    '.fd-mc .bars i{flex:1;display:block;border-radius:4px 4px 2px 2px;background:#2A2A2E;position:relative;transform-origin:bottom;animation:fdG .5s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes fdG{from{transform:scaleY(0)}}',
    '.fd-mc .bars i.hi{background:linear-gradient(#6EF0FF,#3FA9FF 50%,#1A68F0);box-shadow:0 0 14px rgba(64,170,255,.5),0 0 28px rgba(26,104,240,.28)}.fd-mc .bars i.td{background:#3A3A3C;box-shadow:inset 0 0 0 1.5px #fff}.fd-mc .bars i.fut{background:#1f1f22;border-radius:2px;animation:none}',
    '.fd-mc .bars i span{position:absolute;bottom:-20px;left:-12px;right:-12px;text-align:center;font-size:11px;font-style:normal;color:#8E8E93;white-space:nowrap}',
    '.fd-mc .sum{display:flex;gap:8px;margin-top:12px}.fd-mc .sum span{flex:1;min-width:0;background:rgba(0,0,0,.25);border-radius:12px;padding:9px 10px;font-size:12px;color:#8E8E93}.fd-mc .sum b{display:block;color:#fff;font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fd-sec{margin:4px 0 12px;font-size:20px;font-weight:700;color:#fff}',
    '.fd-cmp{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 24px;padding:16px;border:0;border-radius:18px;background:#1C1C1E;color:#fff;font:inherit;text-align:left}.fd-cmp b{flex:1;font-size:17px;font-weight:600}.fd-cmp .ch{color:#8E8E93;font-size:22px}',
    '.fd-cmp .av2{display:flex}.fd-cmp .av2 i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#3A3A3C;font-style:normal;font-weight:700;border:2px solid #1C1C1E}.fd-cmp .av2 i+i{margin-left:-10px;background:#EBC055;color:#000}',
    '.fd-k66{margin:0 0 24px}.fd-k66 .hd{display:flex;align-items:baseline;gap:6px;margin-bottom:10px}.fd-k66 .hd b{font-size:22px;font-weight:800}.fd-k66 .hd span{color:#8E8E93;font-size:14px}',
    '.fd-cmpv .top{display:flex;align-items:center;justify-content:space-around;margin:8px 0 18px}.fd-cmpv .cc{text-align:center}.fd-cmpv .cc .fd-av{width:64px;height:64px;font-size:24px;margin:0 auto 8px}.fd-cmpv .cc b{display:block;font-size:30px;font-weight:800}.fd-cmpv .cc small{display:block;color:#8E8E93;font-size:12px}.fd-cmpv .cc span{display:block;margin-top:4px;font-size:14px;font-weight:600}',
    '.fd-cmpv .vs{color:#636366;font-weight:700}.fd-cmpv .key{display:flex;gap:16px;justify-content:center;margin-bottom:12px;font-size:13px;color:#8E8E93}.fd-cmpv .key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}',
    '.fd-cmpv i.me{background:#fff}.fd-cmpv i.th{background:#EBC055}.fd-cmpv .row{display:flex;align-items:center;gap:10px;padding:7px 0}.fd-cmpv .row em{width:14px;font-style:normal;color:#8E8E93;font-size:13px}.fd-cmpv .row small{width:44px;text-align:right;color:#8E8E93;font-size:12px}',
    '.fd-cmpv .pr{flex:1;display:flex;flex-direction:column;gap:3px}.fd-cmpv .pr i{display:block;height:7px;border-radius:4px;min-width:3px;transform-origin:left;animation:fdW .5s cubic-bezier(.2,.9,.3,1) both}@keyframes fdW{from{transform:scaleX(0)}}',
    '.fd-search{display:flex;align-items:center;gap:8px;height:46px;padding:0 14px;border-radius:14px;background:#1C1C1E;margin:4px 0 14px}',
    '.fd-search input{flex:1;border:0;background:none;color:#fff;font:400 16px ' + FONT + ';outline:0}.fd-search svg{width:18px;height:18px;stroke:#8E8E93;fill:none;stroke-width:2}',
    '.fd-row{display:flex;align-items:center;gap:12px;padding:10px 2px;border-bottom:1px solid #1C1C1E}.fd-row .t{flex:1;min-width:0}.fd-row b{display:block;font-size:15px}.fd-row small{color:#8E8E93;font-size:13px}',
    '.fd-row .st{color:#8E8E93;font-size:13px}',
    '.fd-inv{display:flex;align-items:center;gap:12px;width:100%;padding:14px;border-radius:18px;color:#fff;text-align:left;margin:0 0 16px;' + G + '}.fd-inv .t{flex:1}.fd-inv b{display:block;font-size:15px}.fd-inv small{color:#AEAEB2;font-size:13px}',
    '.fd-inv svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.fd-pf{text-align:left;padding:4px 16px}.fd-pf .who{display:flex;align-items:center;gap:14px;margin:6px 0 16px}.fd-pf .who .fd-av{width:64px;height:64px;font-size:24px}',
    '.fd-pf h3{margin:0;font-size:24px}.fd-pf .who small{color:#8E8E93;font-size:14px}',
    '.fd-stats{display:flex;gap:18px;flex:none}.fd-stats span{text-align:center;color:#8E8E93;font-size:12px}.fd-stats b{display:block;color:#fff;font-size:20px;font-weight:800}',
    '.fd-chart{padding:6px 2px 4px;margin:4px 0 18px}',   /* Dec 11 · the founder: the chart floats on the black, no card */
    '.fd-chart .h{display:flex;justify-content:space-between;align-items:baseline}.fd-chart .h b{font-size:22px;font-weight:800}.fd-chart .h span{color:#8E8E93;font-size:13px}',
    '.fd-cols{display:flex;align-items:flex-end;gap:8px;height:120px;margin:16px 0 6px}.fd-cols i{flex:1;border-radius:7px;background:#2C2C2E;min-height:4px}.fd-cols i.on{background:linear-gradient(#6EF0FF,#3FA9FF 50%,#1A68F0)}',
    '.fd-cl{display:flex;gap:8px}.fd-cl span{flex:1;text-align:center;color:#8E8E93;font-size:12px}',
    '.fd-k66{border-radius:22px;padding:16px;background:#141416;border:1px solid rgba(235,192,85,.18);margin:0 0 14px}',
    '.fd-k66 .h{display:flex;justify-content:space-between;align-items:baseline}.fd-k66 .h b{font-size:15px}.fd-k66 .h em{font-style:normal;font-size:22px;font-weight:800}.fd-k66 .h em span{font-size:13px;color:#8E8E93}',
    '.fd-k66 .g{display:grid;grid-template-columns:repeat(14,1fr);gap:3px;margin-top:10px}.fd-k66 .g i{aspect-ratio:1;border-radius:3px;background:#232326}.fd-k66 .g i.on{background:#EBC055}.fd-k66 .g i.cp{box-shadow:inset 0 0 0 1.2px rgba(242,207,91,.55)}.fd-k66 .g i.cp.on{box-shadow:inset 0 0 0 1.2px #F2CF5B}',   /* Dec 11: same 14 wide grid as Today */
    '.fd-k66 small{display:block;margin-top:8px;color:#8E8E93;font-size:12.5px}',
    '.fd-rd{padding:12px 2px;border-bottom:1px solid #1C1C1E;display:flex;gap:10px;align-items:baseline}.fd-rd .t{flex:1;min-width:0}.fd-rd b{display:block;font-size:15px}.fd-rd small{color:#8E8E93;font-size:13px}.fd-rd em{font-style:normal;color:#C7C7CC;font-size:13px;white-space:nowrap}',
    '.fd-set{border-radius:18px;background:#141416;overflow:hidden;margin:0 0 12px}.fd-set > div{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid #1C1C1E}.fd-set > div:last-child{border-bottom:0}',
    '.fd-set .t{flex:1}.fd-set b{display:block;font-size:15px;font-weight:600}.fd-set small{display:block;color:#8E8E93;font-size:12.5px;margin-top:2px;line-height:1.35}',
    '.fd-sw{width:51px;height:31px;border-radius:16px;border:0;background:#39393D;position:relative;flex:none;transition:background .2s}.fd-sw::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;transition:transform .2s}',
    '.fd-sw[aria-checked="true"]{background:#34C759}.fd-sw[aria-checked="true"]::after{transform:translateX(20px)}',
    '.fd-seemore{display:block;margin:22px auto 0;background:none;border:0;color:#EBC055;font:700 16px ' + FONT + ';padding:10px 16px}',
    '.fd-link{background:none;border:0;color:#fff;font:600 15px ' + FONT + ';padding:0}.fd-link.red{color:#FF6961}',
    '.fd-menu{position:fixed;inset:0;z-index:200;display:flex;align-items:flex-end;background:rgba(0,0,0,.55)}.fd-menu .c{width:100%;padding:8px 10px calc(10px + env(safe-area-inset-bottom))}',
    '.fd-menu .g{border-radius:16px;background:#1C1C1E;overflow:hidden;margin-bottom:8px}.fd-menu button{display:block;width:100%;height:56px;border:0;border-bottom:1px solid #2C2C2E;background:none;color:#fff;font:500 17px ' + FONT + '}',
    '.fd-menu button:last-child{border-bottom:0}.fd-menu button.red{color:#FF6961}.fd-menu .cx{border-radius:16px;background:#1C1C1E;font-weight:700}',
    '.fd-toast{position:fixed;left:50%;bottom:calc(var(--tabh,84px) + 20px);transform:translate(-50%,10px);opacity:0;transition:all .25s;z-index:300;padding:10px 16px;border-radius:14px;background:rgba(44,44,48,.9);color:#fff;font-size:14px;white-space:nowrap}',
    '.fd-toast.on{opacity:1;transform:translate(-50%,0)}',
    '.fd-skel{height:150px;border-radius:22px;background:#111113;margin:0 0 12px;animation:fdPulse 1.2s ease-in-out infinite}@keyframes fdPulse{50%{opacity:.5}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var I = {
    cog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    add: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="4"/><path d="M2.5 20a7.5 7.5 0 0 1 15 0M19 8v6M16 11h6"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    // Dec 12 · the founder: Like is a heart (fills when you've liked it); Nudge is a finger pressing
    cheer: '<svg viewBox="0 0 24 24"><path d="M12 20.3s-7.4-4.5-9.2-9.1C1.5 7.8 3.7 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.4 0 5.6 3.3 4.3 6.7-1.8 4.6-9.2 9.1-9.2 9.1z"/></svg>',
    nudge: '<svg viewBox="0 0 24 24"><path d="M10 13V5.5a1.75 1.75 0 0 1 3.5 0V11"/><path d="M13.5 10.5a1.75 1.75 0 0 1 3.5 0V12"/><path d="M17 11.5a1.75 1.75 0 0 1 3.5 0v3.5a6.5 6.5 0 0 1-6.5 6.5h-1.6c-2 0-3.3-.7-4.6-2l-3.4-3.4a1.7 1.7 0 0 1 2.4-2.4L10 15.5"/><path d="M6.5 5.5l-1.6-1M6 9H4.2M8.2 2.8 7.6 1.2"/></svg>',
    msg: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>',
    apple: '<svg viewBox="0 0 814 1000" aria-hidden="true"><path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/></svg>'
  };

  var root = document.getElementById('fd') || document.body.appendChild(Object.assign(document.createElement('main'), { id: 'fd' }));
  var state = { prof: null, feed: [], inbox: { requests: [], friends: [], reactions: [] } };
  function likes(n) { return n ? n + (n === 1 ? ' like' : ' likes') : ''; }
  function toast(t) { var e = document.createElement('div'); e.className = 'fd-toast'; e.textContent = t; document.body.appendChild(e); requestAnimationFrame(function () { e.classList.add('on'); }); setTimeout(function () { e.classList.remove('on'); setTimeout(function () { e.remove(); }, 300); }, 2200); }
  // Dec 12: the initial sits under the person's photo (painted in by kzavfr once they have one)
  function initial(p) { var u = p && (p.user_id || p.id); return esc(((p && (p.display_name || p.username)) || '?').trim().charAt(0).toUpperCase()) + (u ? '<span class="fd-avi" data-avu="' + esc(String(u)) + '" aria-hidden="true"></span>' : ''); }
  function ago(ts, day) { var s = (Date.now() - new Date(ts).getTime()) / 1000; if (day && /^\d{4}-\d\d-\d\d$/.test(day)) { var n0 = new Date(), dd = Math.round((new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()) - new Date(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10))) / 864e5); if (dd >= 1) return dd === 1 ? 'Yesterday' : dd + ' days ago'; } if (s < 90) return 'Just now'; if (s < 3600) return Math.round(s / 60) + ' min ago'; var t = new Date(ts), n = new Date(), cd = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); if (cd <= 0) return Math.max(1, Math.round(s / 3600)) + (Math.round(s / 3600) <= 1 ? ' hour ago' : ' hours ago'); return cd === 1 ? 'Yesterday' : cd + ' days ago'; }   /* Dec 15 · the founder: counted in calendar days (Friday is 4 days before Tuesday) */
  function dayLabel(day) { var t = new Date(); t.setHours(12, 0, 0, 0); var d = new Date(day + 'T12:00:00'), n = Math.round((t - d) / 864e5); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }); }
  function done(p) { return (p.habits_done || 0) + (p.steps_done || 0) + (p.todos_done || 0) + (p.quits_clean || 0); }
  function total(p) { return (p.habits_total || 0) + (p.steps_total || 0) + (p.todos_total || 0) + (p.quits_total || 0); }
  function summary(p) { return done(p) >= total(p) && total(p) ? 'Full day' : done(p) + ' of ' + total(p); }

  // ---------- screens ----------
  function hdr(title, right) { return '<header class="fd-hd"><h1>' + title + '</h1>' + (right || '') + '</header>'; }
  function gate(err) {
    root.innerHTML = hdr('Feed') + '<section class="fd-gate"><div class="fd-gbars"><i style="flex:1"></i></div>' +
      '<h2>Keep each other going</h2><p>Pick one focus habit. Each day you check it off, your tree grows and posts to your friends, like Day 22 of 66. Never what it is, or anything else on your list. You can make it private or turn it off any time.</p>' +
      '<button type="button" class="fd-apple" data-a="apple">' + I.apple + 'Sign in with Apple</button><p class="fd-err">' + esc(err || '') + '</p>' +
      '<p class="fd-fine">By signing in you agree to the <a href="/legal/terms.html#friends" style="color:#EBC976">Terms</a>, including the Friends rules: no hateful, harassing or sexual content. See the <a href="/legal/privacy.html#friends" style="color:#EBC976">Privacy Policy</a> for what’s shared.</p><p class="fd-fine">Only needed for Friends. Everything else in Kaizen keeps working without an account.</p></section>';
  }
  function pickName(err, val) {
    var given = FR.ls.get('kzfr.given', '') || '';
    var sug = val != null ? val : String(given).toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 20);
    root.innerHTML = hdr('Your username') + '<section class="fd-gate"><p>This is how friends find you. 3 to 20 letters, numbers, dots or underscores.</p>' +
      '<div class="fd-search" style="margin:0 0 8px"><span style="color:#8E8E93;font-size:18px">@</span><input id="fd-u" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" value="' + esc(sug) + '" placeholder="yourname"><span id="fd-uok" style="font-size:13px;font-weight:600"></span></div>' +
      '<label class="kzfr-lab" for="fd-dn">Name friends see</label><input id="fd-dn" class="kzfr-in" maxlength="40" value="' + esc(given) + '" placeholder="Your first name">' +
      '<p class="fd-err">' + esc(err || '') + '</p><button type="button" class="fd-cta" data-a="mkname" style="margin-top:14px">Continue</button></section>';
    var u = document.getElementById('fd-u'), ok = document.getElementById('fd-uok'), t = 0;
    var check = function () { var v = u.value.trim().toLowerCase(); u.value = v.replace(/[^a-z0-9._]/g, ''); v = u.value; clearTimeout(t);
      if (!/^[a-z0-9._]{3,20}$/.test(v)) { ok.textContent = ''; return; }
      if (!FR.clean(v)) { ok.textContent = 'Not allowed'; ok.style.color = '#FF6961'; return; }
      t = setTimeout(function () { A.usernameFree(v).then(function (f) { if (u.value === v) { ok.textContent = f ? 'Free' : 'Taken'; ok.style.color = f ? '#30D158' : '#FF6961'; } }).catch(function () {}); }, 300); };
    u.addEventListener('input', check); check();
  }
  // Dec 21: which tree a post shows. Yours come from this phone. A friend's comes with the post when the server knows it, otherwise the oak.
  var treeMap = {};
  function treeOf(p, mine) {
    if (!mine && p.user_id !== (FR.me() || state.prof || {}).id) return treeMap[p.id] || 'oak';
    var l = []; try { l = (JSON.parse(localStorage.getItem('kz_water') || '{}').trees || []); } catch (e) {} for (var i = l.length - 1; i >= 0; i--) if (l[i].start <= p.day && (!l[i].end || l[i].end >= p.day)) return l[i].sp; return treeMap[p.id] || 'oak';
  }
  function climb(p) {
    var d = Math.max(1, Math.min(66, p.k66_day)), CP = [7, 11, 22, 33, 44, 55], g = '', SUN = function (k) { var t = Math.max(0, Math.min(1, (k - 1) / 65)), S = [[110, 240, 255], [36, 178, 255], [26, 104, 240], [28, 54, 158]], p = t * 3, i = Math.min(2, Math.floor(p)), f = p - i, a = S[i], b = S[i + 1]; return a.map(function (v, j) { return Math.round(v + (b[j] - v) * f); }); };   // Dec 13 · the founder: sunset squares
    for (var i = 1; i <= 66; i++) {
      var c = SUN(i).join(','), hc = SUN(i).map(function (v, j) { return Math.round(v + ([200, 248, 255][j] - v) * .25); }).join(',');
      var cls = (i === d ? 'now' : '') + (i > d && i === 66 ? ' top' : '') + (i > d && CP.indexOf(i) >= 0 ? ' cp' : '');
      g += '<i class="' + cls + '"' + (i <= d ? ' style="--kc:rgb(' + c + ');--kh:rgb(' + hc + ');--kr:' + c + ';background:rgb(' + c + ');animation-delay:' + Math.min(i, 40) * 12 + 'ms"' : '') + '></i>';
    }
    var O = window.KZOAK, sp = treeOf(p);
    var also = [];   // Dec 11 · the founder: the post is only the 66 (one habit at a time), no "Also today" counts
    return { cp: false, html: '<p class="fd-cl-k">Focus Habit</p><div class="fd-cl-d"><b>Day ' + d + '</b><span>of 66</span></div><div class="fd-oak"><img src="' + O.img(d, sp, true) + '" width="150" height="131" loading="lazy" decoding="async" alt="' + O.say(d) + '" style="transform:scale(' + O.scale(d) + ')"></div><div class="fd-cl-g" aria-label="Day ' + d + ' of 66">' + g + '</div>' +
      (also.length ? '<div class="fd-cl-a">Also today: ' + also.join(', ') + '</div>' : '') };
  }
  var AUTO_T = /^(Day \d+ of 66|Locked in today|Everything done today)$/;
  function postCard(p, mine) {
    var who = mine ? 'You' : esc(p.display_name || p.username);
    var chips = '';
    if (p.streak > 1 && !p.k66_day) chips += '<span class="fd-chip">' + p.streak + ' day streak</span>';   // Dec 11: a 66 post shows only the climb
    var cl = p.k66_day ? climb(p) : null;
    if (p.visibility === 'private') chips += '<span class="fd-chip">Only you</span>';
    // Dec 13 · the founder: no Nudge. The like sits on the right and shows how many likes the post has; liking adds one.
    // Dec 14 · the founder: you can like your own post too. Same like button for every post.
    var acts = '<div class="fd-acts"><button type="button" class="fd-pill fd-like' + (p.my_cheer ? ' on' : '') + '" data-a="cheer" data-id="' + p.id + '" aria-pressed="' + !!p.my_cheer + '" aria-label="Like, ' + (p.cheers || 0) + '">' + I.cheer + '<b class="fd-lc">' + (p.cheers || 0) + '</b></button></div>';
    return '<article class="fd-card' + (cl ? ' fd-climb' : '') + '" data-post="' + p.id + '"><div class="fd-top"><button type="button" class="fd-av" data-a="prof" data-u="' + p.user_id + '" style="border:0">' + initial(mine ? state.prof : p) + '</button><div class="t" data-a="prof" data-u="' + p.user_id + '"><b>' + who + '</b><small>' + esc(ago(p.created_at, p.day)) + (p.k66_day ? '' : ' · ' + summary(p)) + '</small></div>' +
      (cl && cl.cp ? '<span class="fd-cl-cp">' + (p.k66_day >= 66 ? 'Summit' : 'Checkpoint') + '</span>' : '') + '<button type="button" class="fd-more" aria-label="More" data-a="pmenu" data-id="' + p.id + '" data-u="' + p.user_id + '" data-mine="' + (mine ? 1 : 0) + '">⋯</button></div>' +
      (cl ? (p.title && !AUTO_T.test(p.title) ? '<p class="fd-title">' + esc(p.title) + '</p>' : '') + (p.note ? '<p class="fd-note">' + esc(p.note) + '</p>' : '') + cl.html
        : '<p class="fd-title">' + esc(p.title) + '</p>' + (p.note ? '<p class="fd-note">' + esc(p.note) + '</p>' : '') + FR.bars(p)) + (chips ? '<div class="fd-chips">' + chips + '</div>' : '') + acts + '</article>';
  }
  // ---------- Dec 11 · the founder: the social side is one habit at a time (the Focus Habit) ----------
  function lsj(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
  function my66() {   // is a 66 running? (Today keeps both of these up to date)
    var k = lsj('kz_k66', null), s = FR.snapshot();
    if (k && k.run) return { day: (s && s.k66_live && s.k66_day) || 0, today: !!(s && s.k66_today) };
    if (s && s.k66_live && !(k && k.runs)) return { day: s.k66_day || 0, today: !!s.k66_today };
    return null;
  }
  function ok66(g) { return !!(g && !g.archived && (g.quit || g.kind === 'quit' || g.kind === 'daily')); }
  function go66(pick) {   // over to Today: it starts the picked one, or opens the 66 picker
    try { localStorage.setItem('kz_open66', JSON.stringify({ at: Date.now(), pick: pick || '' })); } catch (e) {}
    var a = document.createElement('a'); a.href = '/'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
  }
  function ghost() {
    var g = '', CP = [7, 11, 22, 33, 44, 55];
    for (var i = 1; i <= 66; i++) g += '<i class="' + (i === 1 ? 'f' : i === 66 ? 'top' : '') + '"></i>';   // Dec 11 · the founder: only day 1 and the summit (checkpoints on an 11-wide grid read as a stray column)
    return '<article class="fd-ghost"><div class="fd-top"><div class="fd-av">' + initial(state.prof) + '</div><div class="t"><b>You</b><small>Nothing planted yet</small></div></div>' +
      '<div class="fd-oak"><img src="' + window.KZOAK.src(0, true) + '" width="150" height="131" alt="' + window.KZOAK.say(0) + '"></div>' +
      '<p>Pick one habit to focus on. Check it off each day. Your tree grows and posts itself.</p><button type="button" class="fd-go66" data-a="go66">Plant my seed</button></article>';
  }
  var s66open = false;
  function maybeS66() {   // shown the first time you open Feed, and again the first time after a 66 ends
    if (s66open || my66() || document.querySelector('.fd-ly, .fd-s66')) return;
    var k = lsj('kz_k66', null) || {}, runs = k.runs || [], lastEnd = runs.length ? String(runs[runs.length - 1].end || '') : '', seen = FR.ls.get('kzfr.s66seen', null);
    if (seen && !(lastEnd && lastEnd >= seen)) return;
    var d = new Date(), key = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    FR.ls.set('kzfr.s66seen', lastEnd && lastEnd >= key ? lastEnd + '~' : key);
    s66(runs.length > 0);
  }
  function s66(again) {
    s66open = true;
    var gs = (lsj('kz_goals', []) || []).filter(ok66), pick = gs[0] ? gs[0].id : '';
    var rows = gs.map(function (g) { return '<button type="button" data-p="' + esc(g.id) + '" class="' + (g.id === pick ? 'on' : '') + '"><span><b>' + esc(g.name) + '</b><small>' + (g.quit || g.kind === 'quit' ? 'Quit · checks in from 9 PM' : 'Daily habit') + '</small></span><i></i></button>'; }).join('');
    var el = document.createElement('div'); el.className = 'fd-s66'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Focus Habit');
    el.innerHTML = '<button type="button" class="x" data-s="x" aria-label="Close">×</button><div class="k">Focus Habit</div><h2>' + (again ? 'Ready for<br>the next one?' : 'One habit.<br>One tree.') + '</h2>' +
      '<p class="lead">Don’t change everything. Pick one habit and focus on it. Friends see your tree, never what the habit is.</p>' +
      '<div class="st"><div><b>1</b><span>Pick one habit or quit</span></div><div><b>2</b><span>Check in once a day</span></div><div><b>3</b><span>It posts. Friends cheer.</span></div></div>' +
      '<p class="cap">Your one thing</p>' + (rows ? '<div class="ls">' + rows + '</div>' : '<div class="none">Make a habit or a quit on Today first. Then come back and plant your seed.</div>') +
      '<div class="ft"><button type="button" class="go" data-s="go">' + (rows ? 'Start today' : 'Go to Today') + '</button><button type="button" class="no" data-s="x">Not now</button></div>';
    document.body.appendChild(el); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    var close = function () { el.classList.remove('in'); post({ type: 'pageScroll', on: true }); setTimeout(function () { el.remove(); s66open = false; }, 300); };
    el.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-p],[data-s]'); if (!b) return;
      if (b.hasAttribute('data-p')) { pick = b.getAttribute('data-p'); [].forEach.call(el.querySelectorAll('[data-p]'), function (x) { x.classList.toggle('on', x === b); }); try { post({ type: 'tapFeel' }); } catch (er) {} return; }
      if (b.getAttribute('data-s') === 'x') { close(); return; }
      close(); go66(rows ? pick : '');
    });
  }
  // back on Feed (tab switch or the page waking up): redraw, so a 66 you just started replaces the empty climb
  ['kzfront', 'kzactive', 'pageshow'].forEach(function (ev) { window.addEventListener(ev, function () { if (root && root.querySelector('.fd-wrap') && !root.querySelector('.fd-skel') && !document.querySelector('.fd-ly') && state.feed) { root.classList.add('fd-still'); try { main(); } catch (e) {} } }); });   // Dec 12 · the founder ("glitchy going tab to tab"): coming back to Feed redraws without replaying the cards' entrance (that replay faded every card in over itself)
  function main() {
    var reqs = (state.inbox.requests || []).length;
    var right = '<button type="button" class="fd-ib" aria-label="Find friends" data-a="find">' + I.add + '</button>' +
      '<button type="button" class="fd-ib" aria-label="Activity" data-a="inbox">' + I.bell + (reqs ? '<span class="dot">' + reqs + '</span>' : '') + '</button>' +
      '<button type="button" class="fd-av" aria-label="You" data-a="me" style="border:0">' + initial(state.prof) + '</button>';
    var h = '';
    var snap = FR.snapshot(), today = snap && snap.day, posted = state.feed.some(function (p) { return p.user_id === (FR.me() || {}).id && p.day === today; });
    var auto = FR.ls.get('kzfr.auto', true) !== false;
    // Dec 11 · the founder: one habit at a time. With a 66 running you see when it posts (or edit it); without one, your own empty climb.
    var m6 = my66(), tailNote = '';
    if (!m6) h += ghost();
    else if (posted) { var mp = state.feed.filter(function (x) { return x.user_id === (FR.me() || {}).id && x.day === today; })[0], pd = (mp && mp.k66_day) || m6.day;
      h += '<div class="fd-postme"><div class="t"><b>Today is posted</b><small>' + (pd ? 'Day ' + pd + ' of 66 · ' : '') + 'add a title or a note</small></div><button type="button" class="fd-ok" data-a="postday">Edit</button></div>'; }
    // Dec 14 · the founder: this one is grey text floating at the bottom of the feed, not a card on top
    else if (auto || !m6.today) tailNote = '<p class="fd-fine" style="margin:18px 0 0">Posts when you check off your focus habit. Day ' + ((m6.day || 0) + (m6.today ? 0 : 1)) + ' is next.</p>';
    else h += '<div class="fd-postme"><div class="t"><b>Day ' + m6.day + ' of 66 is done</b><small>Share it with your friends</small></div><button type="button" class="fd-ok" data-a="postday">Post</button></div>';
    (state.inbox.requests || []).slice(0, 3).forEach(function (r) { h += '<div class="fd-req"><div class="fd-av">' + initial(r) + '</div><div class="t"><b>' + esc(r.display_name || r.username) + '</b><small>@' + esc(r.username) + ' wants to be friends</small></div><button type="button" class="fd-ok" data-a="accept" data-u="' + r.id + '">Accept</button><button type="button" class="fd-no" data-a="ignore" data-u="' + r.id + '">Not now</button></div>'; });
    if (!state.feed.length) {
      h += '<div class="fd-empty"><h2>No posts yet</h2><p>' + ((state.inbox.friends || []).length ? 'Your friends haven’t posted in the last 14 days.' : 'Find people by username, or invite a friend from your contacts.') + '</p>' +
        '<button type="button" class="fd-wide" data-a="find">Find by username</button><button type="button" class="fd-wide" data-a="invite">Invite a friend</button><p class="fd-fine">Your tree shows up here each day you check off your focus habit.</p></div>'; h += tailNote;
    } else {
      var last = '';
      state.feed.forEach(function (p) { var dl = dayLabel(p.day); if (dl !== last) { h += '<p class="fd-day">' + esc(dl) + '</p>'; last = dl; } h += postCard(p, p.user_id === (FR.me() || {}).id); });
      h += tailNote + '<p class="fd-fine" style="margin:' + (tailNote ? '4px' : '18px') + ' 0 0">The feed shows the last 14 days.</p>';
    }
    root.innerHTML = hdr('Feed', right) + '<section class="fd-wrap">' + h + '</section>';
    setTimeout(maybeS66, 450);
  }
  function loading() { root.innerHTML = hdr('Feed') + '<section class="fd-wrap"><div class="fd-skel"></div><div class="fd-skel"></div></section>'; }

  // ---------- layers ----------
  function layer(title, body, cls) {
    var el = document.createElement('div'); el.className = 'fd-ly ' + (cls || '');
    el.innerHTML = '<div class="fd-lh"><button type="button" class="fd-ib" aria-label="Back" data-a="back">' + I.back + '</button><h2>' + esc(title) + '</h2><span class="sp"></span></div><div class="fd-lb">' + body + '</div>';
    document.body.appendChild(el); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    return el;
  }
  function closeLayer(el) { if (!el) return; el.classList.remove('in'); setTimeout(function () { el.remove(); if (!document.querySelector('.fd-ly')) post({ type: 'pageScroll', on: true }); }, 320); }
  function relBtn(r) {
    if (r.rel === 'friends') return '<span class="st fd-stg">Friends</span>';
    if (r.rel === 'sent') return '<span class="st fd-stg">Requested</span>';
    if (r.rel === 'asked') return '<button type="button" class="fd-ok" data-a="accept" data-u="' + r.id + '">Accept</button>';
    return '<button type="button" class="fd-ok" data-a="add" data-u="' + r.id + '">Add</button>';
  }
  function find() {
    var el = layer('Find friends', '<div class="fd-wrap"><div class="fd-search">' + I.search + '<input id="fd-q" placeholder="Search by username" autocomplete="off" autocapitalize="none" spellcheck="false"></div>' +
      '<button type="button" class="fd-inv" data-a="invite">' + I.msg + '<span class="t"><b>Invite a friend</b><small>Send a friend your username in iMessage</small></span></button>' +
      '<div id="fd-res"></div><p class="fd-fine">Friends only see your counts, never what your habits or goals are called.</p></div>', 'find');
    var q = el.querySelector('#fd-q'), res = el.querySelector('#fd-res'), t = 0, n = 0;
    q.addEventListener('input', function () {
      clearTimeout(t); var v = q.value.trim(); if (v.length < 2) { res.innerHTML = ''; return; }
      var my = ++n; t = setTimeout(function () {
        A.search(v).then(function (rows) { if (my !== n) return; rows = rows || [];
          res.innerHTML = rows.length ? rows.map(function (r) { return '<div class="fd-row" data-row="' + r.id + '"><div class="fd-av">' + initial(r) + '</div><div class="t" data-a="prof" data-u="' + r.id + '"><b>' + esc(r.display_name || r.username) + '</b><small>@' + esc(r.username) + '</small></div>' + relBtn(r) + '</div>'; }).join('') : '<p class="fd-fine">No one with that username.</p>';
        }).catch(function () { res.innerHTML = '<p class="fd-fine">Couldn’t search. Check your connection.</p>'; });
      }, 250);
    });
    setTimeout(function () { try { q.focus(); } catch (e) {} }, 350);
  }
  // Dec 14 · the founder: a friend request has to show up when you open Activity. It opens with what we have and fills in fresh.
  function setBell() { var b = root && root.querySelector('[data-a="inbox"]'); if (!b) return; var n = ((state.inbox || {}).requests || []).length, d = b.querySelector('.dot'); if (n) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = String(n); } else if (d) d.remove(); }
  function freshInbox() { return A.inbox().then(function (ib) { if (ib) { state.inbox = ib; setBell(); } return state.inbox; }); }
  FR.freshInbox = freshInbox;
  function inbox() {
    var el = layer('Activity', inboxBody(), 'inbox');
    freshInbox().then(function () { var lb = el.isConnected && el.querySelector('.fd-lb'); if (lb) lb.innerHTML = inboxBody(); }).catch(function () {});
  }
  setInterval(function () { if (!document.hidden && root && root.querySelector('.fd-wrap') && FR.me && FR.me()) freshInbox().catch(function () {}); }, 45000);
  ['kzfront', 'kzactive', 'pageshow'].forEach(function (ev) { window.addEventListener(ev, function () { if (root && root.querySelector('.fd-wrap')) freshInbox().catch(function () {}); }); });
  function inboxBody() {
    var ib = state.inbox, h = '<div class="fd-wrap">';
    var meU = (state.prof || {}).username; if (meU && ib.reactions) ib = Object.assign({}, ib, { reactions: ib.reactions.filter(function (r) { return r.username !== meU; }) });   // your own likes don't show here
    if ((ib.requests || []).length) { h += '<p class="fd-day">Friend requests</p>'; ib.requests.forEach(function (r) { h += '<div class="fd-req"><div class="fd-av">' + initial(r) + '</div><div class="t"><b>' + esc(r.display_name || r.username) + '</b><small>@' + esc(r.username) + '</small></div><button type="button" class="fd-ok" data-a="accept" data-u="' + r.id + '">Accept</button><button type="button" class="fd-no" data-a="ignore" data-u="' + r.id + '">Not now</button></div>'; }); }
    h += '<p class="fd-day">On your posts</p>';
    h += (ib.reactions || []).length ? ib.reactions.map(function (r) { return '<div class="fd-row"><div class="fd-av">' + esc((r.username || '?').charAt(0).toUpperCase()) + '</div><div class="t"><b>@' + esc(r.username) + '</b><small>' + (r.kind === 'cheer' ? 'Liked' : 'Nudged') + ' your ' + esc(dayLabel(r.day).toLowerCase() === 'today' ? 'day today' : dayLabel(r.day)) + '</small></div><span class="st">' + esc(ago(r.at)) + '</span></div>'; }).join('') : '<p class="fd-fine" style="text-align:left">Cheers and nudges from friends show up here.</p>';
    h += '<p class="fd-day">Friends · ' + (ib.friends || []).length + '</p>' + ((ib.friends || []).length ? ib.friends.map(function (f) { return '<div class="fd-row" data-a="prof" data-u="' + f.id + '"><div class="fd-av">' + initial(f) + '</div><div class="t"><b>' + esc(f.display_name || f.username) + '</b><small>@' + esc(f.username) + '</small></div><span class="st">›</span></div>'; }).join('') : '<p class="fd-fine" style="text-align:left">No friends yet.</p>');
    return h + '</div>';
  }
  function weekCols(posts) {
    var t = new Date(); t.setHours(12, 0, 0, 0); var cols = '', labs = '', max = 1, vals = [], tot = 0;
    for (var i = 6; i >= 0; i--) { var d = new Date(t - i * 864e5), k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); var p = posts.filter(function (x) { return x.day === k; })[0]; var v = p ? done(p) : 0; vals.push(v); tot += v; max = Math.max(max, v); labs += '<span' + (i === 0 ? ' style="color:#fff;font-weight:700"' : '') + '>' + 'SMTWTFS'.charAt(d.getDay()) + '</span>'; }
    vals.forEach(function (v) { cols += '<i class="' + (v ? 'on' : '') + '" style="height:' + Math.max(4, Math.round(v / max * 100)) + '%"></i>'; });
    return { html: '<div class="fd-cols">' + cols + '</div><div class="fd-cl">' + labs + '</div>', total: tot };
  }
  // Dec 12 · the founder: tap "Friends N" on a profile to see who they are friends with (your own, or a friend's; the server checks)
  function friendsList(uid) {
    post({ type: 'tapFeel' });
    var el = layer('Friends', '<div class="fd-wrap"><div class="fd-skel"></div></div>', 'flist');
    // Dec 12 · the founder (Hevy's followers screen): a search box on top, and on your own list an × to remove someone
    var meId = (state.prof || FR.me() || {}).id, own = uid === meId;
    A.friends(uid).then(function (rows) {
      var b = el.querySelector('.fd-lb');
      if (rows == null) { b.innerHTML = '<div class="fd-wrap"><p class="fd-fine">Become friends to see who they’re friends with.</p></div>'; return; }
      b.innerHTML = '<div class="fd-wrap">' + (rows.length > 0 ? '<input type="search" class="fd-fsearch" placeholder="Search username" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" aria-label="Search friends">' : '') + (rows.length ? rows.map(function (r) {
        return '<div class="fd-row" data-q="' + esc((r.username + ' ' + (r.display_name || '')).toLowerCase()) + '"><div class="fd-av" data-a="prof" data-u="' + r.id + '">' + initial(r) + '</div><div class="t" data-a="prof" data-u="' + r.id + '"><b>' + esc(r.display_name || r.username) + '</b><small>@' + esc(r.username) + '</small></div>' + (r.rel === 'me' ? '<span class="st">You</span>' : relBtn(r)) +
          (own && r.rel === 'friends' ? '<button type="button" class="fd-fx" data-a="fx" data-u="' + r.id + '" data-n="' + esc(r.username) + '" aria-label="Remove @' + esc(r.username) + '">×</button>' : '') + '</div>';
      }).join('') + '<p class="fd-fine fd-fnone" hidden>No one by that name.</p>' : '<p class="fd-fine" style="text-align:left">No friends yet.</p>') + '</div>';
      var q = b.querySelector('.fd-fsearch');
      if (q) q.addEventListener('input', function () {
        var v = q.value.trim().toLowerCase().replace(/^@/, ''), any = false;
        [].forEach.call(b.querySelectorAll('.fd-row[data-q]'), function (r) { var on = !v || r.getAttribute('data-q').indexOf(v) >= 0; r.hidden = !on; if (on) any = true; });
        var n = b.querySelector('.fd-fnone'); if (n) n.hidden = any;
      });
    }).catch(function () { var b = el.querySelector('.fd-lb'); if (b) b.innerHTML = '<div class="fd-wrap"><p class="fd-fine">Can’t load friends. Check your connection.</p></div>'; });
  }
  var pcache = {};
  function profile(uid) {
    // Dec 13 · the founder ("take away the loading skeleton to the profile page"): a profile you've opened before (and your own,
    // saved after the Feed loads) draws at once from the last copy, then quietly updates if anything changed.
    var myId = (FR.me() || state.prof || {}).id, own = uid === myId, cached = pcache[uid] || (own ? FR.ls.get('kzfr.myprof', null) : null);
    if (cached && cached.id !== uid) cached = null;
    var el = layer('', cached ? '' : '<div class="fd-wrap"><div class="fd-skel"></div></div>', 'prof');
    var draw = function (p) {
      if (!p) { el.querySelector('.fd-lb').innerHTML = '<p class="fd-fine">This profile isn’t available.</p>'; return; }
      el.querySelector('.fd-lh h2').textContent = '@' + p.username;
      var mine = p.rel === 'me';
      if (mine) { var sp = el.querySelector('.fd-lh .sp'); if (sp) sp.outerHTML = '<button type="button" class="fd-ib" aria-label="Profile settings" data-a="pset">' + I.cog + '</button>'; }
      // Dec 14 · the founder: on a friend's profile, Remove friend / Report / Block open from ⋯ at the top right (not "See more")
      else if (p.rel === 'friends') { var sp2 = el.querySelector('.fd-lh .sp'); if (sp2) sp2.outerHTML = '<button type="button" class="fd-ib fd-dots" aria-label="More" data-a="umenu" data-u="' + p.id + '"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg></button>'; }
      // Dec 11 · the founder: laid out like Hevy (big avatar, labels over numbers), Me's chart card (same glow, bars and W / M / 6M / 1Y),
      // a You vs them comparison on friends' profiles, the Focus Habit grid, and recent days.
      var posts = p.posts || [], hist = p.history || [], k = (posts.filter(function (x) { return x.k66_day; })[0] || {}).k66_day;
      var p0 = posts[0], streak = p0 && (dayLabel(p0.day) === 'Today' || dayLabel(p0.day) === 'Yesterday') ? (p0.streak || 0) : 0;
      var h = '<div class="fd-pf"><div class="who"><div class="fd-av">' + initial(p) + '</div><div class="fd-who2"><h3>' + esc(p.display_name || p.username) + '</h3>' +
        '<div class="fd-stats"><span>Days posted<b>' + (p.total_days != null ? p.total_days : posts.length) + '</b></span>' + ((true) ? '<span role="button" tabindex="0" class="fd-fl" data-a="flist" data-u="' + p.id + '" aria-label="See friends">Friends<b>' + (p.friends || 0) + '</b></span>' : '<span>Friends<b>' + (p.friends || 0) + '</b></span>') + '<span>Streak<b>' + streak + '</b></span></div></div></div>';
      if (p.rel === 'friends' || mine) {
        h += '<div class="fd-mc" data-hist="1"></div>';
        if (!mine) h += '<p class="fd-sec">Comparison</p><button type="button" class="fd-cmp" data-a="compare" data-u="' + p.id + '"><span class="av2"><i>' + initial(state.prof || FR.ls.get('kzfr.profile', null) || {}) + '</i><i>' + initial(p) + '</i></span><b>Compare this week</b><span class="ch">›</span></button>';
        if (k) { var g = ''; for (var i = 1; i <= 66; i++) { var on = i <= k, cp = [7, 11, 22, 33, 44, 55, 66].indexOf(i) >= 0, col = (window.KZSUN || (window.KZSUN = function (k) { var t = Math.max(0, Math.min(1, (k - 1) / 65)), S = [[110, 240, 255], [36, 178, 255], [26, 104, 240], [28, 54, 158]], p = t * 3, i = Math.min(2, Math.floor(p)), f = p - i, a = S[i], b = S[i + 1]; return a.map(function (v, j) { return Math.round(v + (b[j] - v) * f); }); }))(i), hcol = col.map(function (v, j) { return Math.round(v + ([200, 248, 255][j] - v) * .25); }); g += '<i class="' + (on ? 'on' : '') + (cp ? ' cp' : '') + '"' + (on ? ' style="--kc:rgb(' + col + ');--kh:rgb(' + hcol + ');--kr:' + col + ';background:rgb(' + col + ')"' : '') + '></i>'; }
          h += '<p class="fd-sec">Focus Habit</p><div class="fd-k66"><div class="hd"><b>Day ' + k + '</b><span>of 66</span></div><div class="fd-oak"><img src="' + window.KZOAK.img(k, treeOf(posts.filter(function (x) { return x.k66_day; })[0] || {}, mine), true) + '" width="150" height="131" alt="' + window.KZOAK.say(k) + '" style="transform:scale(' + window.KZOAK.scale(k) + ')"></div><div class="g">' + g + '</div></div>'; }
        h += '<p class="fd-sec">Recent days</p>' + (posts.length ? posts.map(function (x) {
          var parts = [['Habits', x.habits_done, x.habits_total], ['Goals', x.steps_done, x.steps_total], ['To-dos', x.todos_done, x.todos_total], ['Quits', x.quits_clean, x.quits_total]].filter(function (q) { return q[2] > 0; }).map(function (q) { return q[0] + ' ' + q[1] + '/' + q[2]; }).join(' · ');
          return '<div class="fd-rd"><div class="t"><b>' + esc(dayLabel(x.day)) + '</b><small>' + esc(x.title) + (parts ? ' · ' + parts : '') + '</small></div><span>' + done(x) + ' of ' + (x.habits_total + x.steps_total + x.todos_total + (x.quits_total || 0)) + '</span></div>'; }).join('') : '<p class="fd-fine" style="text-align:left">No posts in the last 14 days.</p>');
      } else {
        // Dec 14 · the founder: the action and Block or report sit side by side as glass buttons (Add is gold glass, Requested is plain glass)
        var act = p.rel === 'sent' ? '<button type="button" class="fd-gb" disabled>Requested</button>' : p.rel === 'asked' ? '<button type="button" class="fd-gb gold" data-a="accept" data-u="' + p.id + '">Accept request</button>' : '<button type="button" class="fd-gb gold" data-a="add" data-u="' + p.id + '">Add friend</button>';
        h += '<div class="fd-empty" style="padding:20px 0"><p>Become friends to see each other’s days.</p><div class="fd-gbs">' + act +
          '<button type="button" class="fd-gb red" data-a="umenu" data-u="' + p.id + '">Block or report</button></div></div>';
      }
      el.querySelector('.fd-lb').innerHTML = h + '</div>';
      var mc = el.querySelector('.fd-mc'); if (mc) chart(mc, hist, 'W', 'all');
    };
    var shown = '';
    if (cached) { try { shown = JSON.stringify(cached); draw(cached); } catch (e) { shown = ''; } }
    A.profile(uid).then(function (p) {
      if (p) { pcache[uid] = p; if (own) FR.ls.set('kzfr.myprof', p); }
      var sig = ''; try { sig = JSON.stringify(p); } catch (e) {}
      if (shown && sig === shown) return;
      draw(p);
    }).catch(function () { if (!shown) el.querySelector('.fd-lb').innerHTML = '<p class="fd-fine">Couldn’t load. Check your connection.</p>'; });
  }
  // ---- the chart card (Me's look): W = this week by day, M = this month by day, 6M = 26 weeks, 1Y = 12 months ----
  var MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function dk(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function hv(row, f) { return f === 'hab' ? row[1] : f === 'goal' ? row[3] : f === 'todo' ? row[5] : row[1] + row[3] + row[5] + (row[7] || 0); }
  function buckets(hist, R, f) {
    var by = {}; hist.forEach(function (r) { by[r[0]] = r; });
    var t = new Date(); t.setHours(12, 0, 0, 0); var out = [];
    var sum = function (a, b) { var v = 0, n = 0; for (var d = new Date(a); d <= b; d = new Date(d.getTime() + 864e5)) { var r = by[dk(d)]; if (r) { v += hv(r, f); n++; } } return [v, n]; };
    if (R === 'W') { var m = new Date(t); m.setDate(t.getDate() - ((t.getDay() + 6) % 7)); for (var i = 0; i < 7; i++) { var d = new Date(m.getTime() + i * 864e5), r = by[dk(d)]; out.push({ v: r ? hv(r, f) : 0, n: r ? 1 : 0, lab: 'MTWTFSS'[i], cur: dk(d) === dk(t), fut: d > t, name: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i] }); } }
    else if (R === 'M') { var last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); for (var i2 = 1; i2 <= last; i2++) { var d2 = new Date(t.getFullYear(), t.getMonth(), i2, 12), r2 = by[dk(d2)]; out.push({ v: r2 ? hv(r2, f) : 0, n: r2 ? 1 : 0, lab: (i2 === 1 || i2 % 7 === 1) ? String(i2) : '', cur: i2 === t.getDate(), fut: d2 > t, name: MS[t.getMonth()] + ' ' + i2 }); } }
    else if (R === '6M') { var wk = new Date(t); wk.setDate(t.getDate() - ((t.getDay() + 6) % 7)); for (var i3 = 25; i3 >= 0; i3--) { var a = new Date(wk.getTime() - i3 * 7 * 864e5), b = new Date(a.getTime() + 6 * 864e5), sv = sum(a, b > t ? t : b); out.push({ v: sv[0], n: sv[1], lab: a.getDate() <= 7 ? MS[a.getMonth()] : '', cur: i3 === 0, fut: false, name: 'Week of ' + MS[a.getMonth()] + ' ' + a.getDate() }); } }
    else { for (var i4 = 11; i4 >= 0; i4--) { var a4 = new Date(t.getFullYear(), t.getMonth() - i4, 1, 12), b4 = new Date(t.getFullYear(), t.getMonth() - i4 + 1, 0, 12), s4 = sum(a4, b4 > t ? t : b4); out.push({ v: s4[0], n: s4[1], lab: MS[a4.getMonth()].charAt(0), cur: i4 === 0, fut: false, name: MS[a4.getMonth()] }); } }
    return out;
  }
  function chart(el, hist, R, f) {
    var bs = buckets(hist, R, f), max = 1, best = -1, tot = 0, days = 0;
    bs.forEach(function (b, i) { tot += b.v; days += b.n; if (b.v > max) max = b.v; if (b.v > 0 && (best < 0 || b.v > bs[best].v)) best = i; });
    var when = { W: 'this week', M: 'this month', '6M': 'in 6 months', '1Y': 'this year' }[R];
    var seg = ['W', 'M', '6M', '1Y'].map(function (r) { return '<button type="button" data-r="' + r + '"' + (r === R ? ' class="on"' : '') + '>' + r + '</button>'; }).join('');
    var chips = [['all', 'All'], ['hab', 'Habits'], ['goal', 'Goals'], ['todo', 'To-dos']].map(function (c) { return '<button type="button" data-f="' + c[0] + '"' + (c[0] === f ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join('');
    var bars = bs.map(function (b, i) { var cls = b.fut ? 'fut' : i === best ? 'hi' : b.cur ? 'td' : ''; return '<i data-bi="' + i + '" class="' + cls + '" style="height:' + (b.fut ? 4 : Math.max(4, Math.round(b.v / max * 100))) + '%;animation-delay:' + Math.min(i * 18, 400) + 'ms"><span>' + b.lab + '</span></i>'; }).join('');
    el.innerHTML = '<div class="hd"><div><b>' + tot + ' done</b><em>' + when + '</em></div><div class="seg">' + seg + '</div></div><div class="ch">' + chips + '</div><div class="bars' + (bs.length > 12 ? ' many' : '') + '">' + bars + '</div>' +
      '<div class="sum"><span><b>' + days + '</b>days posted</span><span><b>' + (best >= 0 ? esc(bs[best].name) : '–') + '</b>' + (best >= 0 ? 'best · ' + bs[best].v + ' done' : 'best') + '</span></div>';
    // Dec 12 · the founder (Hevy): tap a bar and the header shows that bar; tap it again (or anywhere else on the chart) to go back
    var sel = -1, hb = el.querySelector('.hd b'), he = el.querySelector('.hd em'), bw = el.querySelector('.bars');
    var pick = function (i) {
      sel = (i === sel || i < 0 || bs[i].fut) ? -1 : i;
      [].forEach.call(bw.children, function (x, j) { x.classList.toggle('sel', j === sel); }); bw.classList.toggle('pick', sel >= 0);
      hb.textContent = (sel >= 0 ? bs[sel].v : tot) + ' done'; he.textContent = sel >= 0 ? (R === 'W' ? 'on ' + bs[sel].name : bs[sel].name) : when;
      if (sel >= 0) post({ type: 'tapFeel' });
    };
    el.onclick = function (e) { var bi = e.target.closest('[data-bi]'); if (bi) { e.stopPropagation(); pick(+bi.getAttribute('data-bi')); return; } if (sel >= 0 && !e.target.closest('[data-r],[data-f]')) { pick(-1); return; }
      var r = e.target.closest('[data-r]'), c = e.target.closest('[data-f]'); if (r) { e.stopPropagation(); chart(el, hist, r.getAttribute('data-r'), f); } else if (c) { e.stopPropagation(); chart(el, hist, R, c.getAttribute('data-f')); } };
  }
  // ---- You vs them, this week ----
  function compare(uid) {
    var el = layer('This week', '<div class="fd-wrap"><div class="fd-skel"></div></div>', 'cmp');
    var meId = (state.prof || FR.me() || {}).id;
    Promise.all([A.profile(meId), A.profile(uid)]).then(function (r) {
      var a = r[0] || {}, b = r[1] || {}, wa = buckets(a.history || [], 'W', 'all'), wb = buckets(b.history || [], 'W', 'all');
      var ta = wa.reduce(function (s, x) { return s + x.v; }, 0), tb = wb.reduce(function (s, x) { return s + x.v; }, 0), mx = 1;
      wa.concat(wb).forEach(function (x) { if (x.v > mx) mx = x.v; });
      // Dec 14 · the founder: the comparison looks like a head to head. Both pictures with a glowing VS, who's ahead,
      // a tug of war bar for the week, and each day as mirrored bars (you to the left in white, them to the right in gold).
      var da = wa.filter(function (x) { return x.n; }).length, db = wb.filter(function (x) { return x.n; }).length;
      var lead = ta === tb ? 'Tied' : (ta > tb ? 'You lead' : '@' + esc(b.username || '') + ' leads');
      var share = (ta + tb) ? Math.round(ta / (ta + tb) * 100) : 50;
      var side = function (pp, t, d, cls, ahead) { return '<div class="hs ' + cls + (ahead ? ' up' : '') + '"><div class="ring"><div class="fd-av">' + initial(pp) + '</div></div>' + (ahead ? '<span class="crown">Ahead</span>' : '') + '<b>' + t + '</b><small>' + (pp.rel === 'me' ? 'You' : '@' + esc(pp.username || '')) + '</small><em>' + d + (d === 1 ? ' day' : ' days') + ' active</em></div>'; };
      var rows = wa.map(function (x, i) { var y = wb[i], fut = x.fut;
        return '<div class="mr' + (fut ? ' fut' : '') + (x.cur ? ' now' : '') + '"><span class="n l">' + (fut ? '' : x.v) + '</span><div class="bl"><i style="width:' + (fut ? 0 : Math.round(x.v / mx * 100)) + '%"></i></div><em>' + x.lab + '</em><div class="br"><i style="width:' + (y.fut ? 0 : Math.round(y.v / mx * 100)) + '%"></i></div><span class="n r">' + (fut ? '' : y.v) + '</span></div>'; }).join('');
      el.querySelector('.fd-lb').innerHTML = '<div class="fd-wrap fd-h2h"><div class="hero"><div class="glow"></div>' + side(a, ta, da, 'me', ta > tb) + '<div class="vs"><span>VS</span></div>' + side(b, tb, db, 'th', tb > ta) + '</div>' +
        '<div class="tug"><div class="lab"><span>You</span><b>' + lead + '</b><span>@' + esc(b.username || '') + '</span></div><div class="bar"><i class="a" style="width:' + share + '%"></i><i class="b" style="width:' + (100 - share) + '%"></i><span class="knob" style="left:' + share + '%"></span></div></div>' +
        '<div class="mir"><div class="hd"><span>You</span><span>This week</span><span>@' + esc(b.username || '') + '</span></div>' + rows + '</div>' +
        '<p class="fd-fine">Counts only. Nobody sees what anyone’s habits are called.</p></div>';
    }).catch(function () { el.querySelector('.fd-lb').innerHTML = '<p class="fd-fine">Couldn’t load. Check your connection.</p>'; });
  }
  function settings() {
    var p = state.prof || {}, ask = FR.ls.get('kzfr.ask', true) !== false;
    layer('Profile settings', '<div class="fd-wrap"><div class="fd-set">' +
      '<div><div class="t"><b>@' + esc(p.username) + '</b><small>' + esc(p.display_name || '') + '</small></div><button type="button" class="fd-link" data-a="editname">Edit</button></div></div>' +
      '<div class="fd-set"><div><div class="t"><b>Post my day automatically</b><small>Your focus habit posts each day you check it off. Only your tree and the day, like Day 22 of 66.</small></div><button type="button" class="fd-sw" role="switch" aria-checked="' + (FR.ls.get('kzfr.auto', true) !== false) + '" data-a="sw-auto"></button></div>' +
      '<div><div class="t"><b>Private account</b><small>Your posts are only visible to you. Turn it off to share your days with friends.</small></div><button type="button" class="fd-sw" role="switch" aria-checked="' + (FR.ls.get('kzfr.private', false) === true) + '" data-a="sw-priv"></button></div>' +
      '<div><div class="t"><b>Show my Focus Habit</b><small>Friends only see your progress, like Day 40 of 66. Never what the habit is called.</small></div><button type="button" class="fd-sw" role="switch" aria-checked="' + (p.show_66 !== false) + '" data-a="sw-66"></button></div></div>' +
      '<p class="fd-fine" style="text-align:left;margin:0 4px 18px">Friends see counts only. The names of your habits, goals and to-dos never leave your phone. The feed shows the last 14 days.</p>' +
      '<div class="fd-set"><div><button type="button" class="fd-link" data-a="signout">Sign out of profile</button></div><div><button type="button" class="fd-link red" data-a="delacct">Delete my profile</button></div></div>' +
      '<p class="fd-fine" style="text-align:left;margin:0 4px">Deleting removes your username, posts, friends and cheers from our server. Your habits and journal stay on this phone. <a href="/legal/privacy.html" style="color:#EBC976">Privacy</a> · <a href="/legal/terms.html" style="color:#EBC976">Terms</a></p></div>', 'set');
  }
  function menu(items) {
    var el = document.createElement('div'); el.className = 'fd-menu';
    el.innerHTML = '<div class="c"><div class="g">' + items.map(function (it, i) { return '<button type="button" data-i="' + i + '"' + (it.red ? ' class="red"' : '') + '>' + esc(it.t) + '</button>'; }).join('') + '</div><button type="button" class="cx" data-i="x">Cancel</button></div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b && e.target !== el) return; el.remove(); var i = b ? b.getAttribute('data-i') : 'x'; if (i !== 'x' && items[+i]) items[+i].f(); });
  }

  // ---------- data ----------
  // Dec 11 · fortified: one refresh at a time (taps that ask again while one is out run once more after it, never in
  // parallel, so an old answer can't overwrite a new one); the last feed is cached so the tab opens instantly; a quiet
  // refresh that fails keeps what you're looking at instead of swapping it for an error screen.
  var rf = null, rfAgain = false, apTry = '';
  function refresh(quiet) {
    if (rf) { rfAgain = true; return rf; }
    if (!quiet) loading();
    rf = Promise.all([A.feed(), A.inbox()]).then(function (r) {
      state.feed = r[0] || []; if (A.trees) A.trees(state.feed.filter(function (p) { return p.k66_day; }).map(function (p) { return p.id; })).then(function (t) { var ch = 0; (t || []).forEach(function (x) { if (treeMap[x.id] !== x.tree) { treeMap[x.id] = x.tree; ch = 1; } }); if (ch) main(); }).catch(function () {}); state.inbox = r[1] || { requests: [], friends: [], reactions: [] };
      // Dec 11: today posts by itself when the Feed opens too (if something is done and it isn't up yet), then shows up here
      var sn = FR.snapshot(), myId = (FR.me() || state.prof || {}).id;
      if (FR.autoPost && FR.ls.get('kzfr.auto', true) !== false && sn && FR.doneCount(sn) > 0 && !state.feed.some(function (p) { return p.user_id === myId && p.day === sn.day; }) && apTry !== sn.day) {
        apTry = sn.day; FR.autoPost(sn); setTimeout(function () { refresh(true); }, 5200); }
      // Dec 14 b · the founder: today's post is up but the 66 isn't checked off any more: it comes down
      else if (FR.undoDay && sn && sn.k66_live && !sn.k66_today && state.feed.some(function (p) { return p.user_id === myId && p.day === sn.day; }) && apTry !== 'u' + sn.day) {
        apTry = 'u' + sn.day; FR.undoDay(sn.day); setTimeout(function () { refresh(true); }, 2500); }
      try { FR.ls.set('kzfr.feedcache', { uid: (state.prof || {}).id, feed: state.feed.slice(0, 60), inbox: state.inbox, at: Date.now() }); } catch (e) {}
      main();
      // Dec 13: keep your own profile ready so it opens with no placeholder
      try { var mid = (FR.me() || state.prof || {}).id; if (mid && !pcache[mid]) A.profile(mid).then(function (p) { if (p && p.id === mid) { pcache[mid] = p; FR.ls.set('kzfr.myprof', p); } }).catch(function () {}); } catch (e) {}
    }).catch(function () {
      if (quiet && document.querySelector('.fd-wrap .fd-card, .fd-wrap .fd-empty, .fd-wrap .fd-postme')) { toast('Couldn’t refresh. Check your connection.'); return; }
      root.innerHTML = hdr('Feed') + '<section class="fd-wrap"><div class="fd-empty"><h2>Can’t reach Friends</h2><p>Check your connection and try again.</p><button type="button" class="fd-wide" data-a="retry">Try again</button></div></section>';
    }).then(function () { rf = null; if (rfAgain) { rfAgain = false; return refresh(true); } });
    return rf;
  }
  function fromCache(uid) { var c = FR.ls.get('kzfr.feedcache', null); if (!c || c.uid !== uid || !c.feed) return false; state.feed = c.feed; state.inbox = c.inbox || state.inbox; main(); return true; }
  function boot() {
    A.session().then(function (u) {
      if (!u) return gate();
      var cached = FR.ls.get('kzfr.profile', null); if (cached && cached.id === u.id) { state.prof = cached; if (!fromCache(u.id)) loading(); }
      return A.myProfile().then(function (p) { state.prof = p; if (!p) return pickName();
        try { var pn = JSON.parse(localStorage.getItem('kzfr.pendname') || 'null'); localStorage.removeItem('kzfr.pendname'); if (pn && pn !== p.display_name && FR.clean(pn)) A.updateProfile({ display_name: pn }).then(function (q) { state.prof = q; }).catch(function () {}); } catch (e) {}   // Dec 15: a name changed on Me goes to your account
        return refresh(!!cached); });
    }).catch(function () { var c = FR.ls.get('kzfr.profile', null); if (c) { state.prof = c; refresh(); } else gate(); });
  }

  // Dec 13 · the founder: the Add friends sheet, invite link and QR live in their own file and borrow these
  FR.fd = { layer: layer, closeLayer: closeLayer, profile: profile, state: state, toast: toast, initial: initial, refresh: function (q) { return refresh(q); }, I: I, root: root };
  // ---------- taps ----------
  var lastTap = { k: '', t: 0 }, rq = {};
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'); if (!a) return; var w = a.getAttribute('data-a'), uid = a.getAttribute('data-u'), id = a.getAttribute('data-id');
    if (/^(find|inbox|me|prof|mypage|postday|editname|retry|invite|pmenu|umenu|signout|delacct|ignore)$/.test(w)) { var tk = w + '|' + (uid || id || ''), now = Date.now(); if (lastTap.k === tk && now - lastTap.t < 600) return; lastTap = { k: tk, t: now }; }   // Dec 11: double taps open one screen
    if (w === 'apple') { a.disabled = true; A.signIn().then(boot).catch(function (x) { if (x && x.apple === 'canceled') { a.disabled = false; return; } gate((x && x.message) || 'Sign in didn’t finish. Try again.'); }); return; }
    if (w === 'mkname') {
      var u = document.getElementById('fd-u').value.trim().toLowerCase(), dn = document.getElementById('fd-dn').value.trim();
      if (!/^[a-z0-9._]{3,20}$/.test(u)) return pickName('3 to 20 letters, numbers, dots or underscores.', u);
      if (!FR.clean(u) || !FR.clean(dn)) return pickName('That name isn’t allowed. Please pick another.', u);
      a.disabled = true;
      A.usernameFree(u).then(function (f) { if (!f) throw { message: 'That username is taken.' }; return state.prof ? A.updateProfile({ username: u, display_name: dn }) : A.createProfile(u, dn); })
        .then(function (p) { state.prof = p; closeLayer(document.querySelector('.fd-ly.set')); refresh(); })
        .catch(function (x) { pickName((x && x.message) || 'Couldn’t save. Try again.', u); });
      return;
    }
    if (w === 'retry') return boot();
    if (w === 'find') return FR.addFriends ? FR.addFriends() : find();   // Dec 13 · the founder: one Add friends sheet (search, invite link, QR, requests)
    if (w === 'inbox') return inbox();
    if (w === 'me') return profile((FR.me() || state.prof || {}).id);   // Dec 11 · the founder: your profile, as friends see it (settings in its cog)
    if (w === 'pset') return settings();
    if (w === 'compare') return compare(uid);
    if (w === 'go66') return go66('');   // Dec 11: your empty climb's button opens the 66 picker on Today
    if (w === 'back') return closeLayer(a.closest('.fd-ly'));
    if (w === 'prof' && uid) return profile(uid);
    if (w === 'flist' && uid) return friendsList(uid);
    if (w === 'fx' && uid) { var nm = a.getAttribute('data-n') || ''; return menu([{ t: 'Remove @' + nm, red: true, f: function () { A.remove(uid).then(function () { var row = a.closest('.fd-row'); if (row) row.remove(); toast('Removed'); refresh(true); }).catch(function () { toast('Couldn’t remove. Try again.'); }); } }]); }
    if (w === 'mypage') return profile((FR.me() || {}).id);
    if (w === 'postday') return FR.postSheet(FR.snapshot(), function (ok) { if (ok) { toast('Posted'); refresh(true); } });
    if (w === 'invite') {
      var text = 'Add me on Kaizen so we can keep each other going 💪\nhttps://kaizengrow.app/add/?u=' + encodeURIComponent((state.prof || {}).username || '');   // Dec 13 · the founder: one-tap invite link
      if (FR.native()) post({ type: 'friendInvite', text: text }); else if (navigator.share) navigator.share({ text: text }).catch(function () {}); else toast('Invite works in the Kaizen app');
      return;
    }
    if (w === 'add' && uid) { a.disabled = true; A.addFriend(uid).then(function (r) { a.outerHTML = a.classList.contains('fd-gb') ? '<button type="button" class="fd-gb" disabled>' + (r === 'friends' ? 'Friends' : 'Requested') + '</button>' : '<span class="st fd-stg">' + (r === 'friends' ? 'Friends' : 'Requested') + '</span>'; post({ type: 'tapFeel' }); if (r === 'friends') refresh(true); }).catch(function (x) { a.disabled = false; toast((x && x.message) || 'Couldn’t send'); }); return; }
    if (w === 'accept' && uid) { a.disabled = true; A.accept(uid).then(function () { toast('You’re friends now'); post({ type: 'tapFeel' }); refresh(true); var ly = a.closest('.fd-ly'); if (ly && ly.classList.contains('prof')) { closeLayer(ly); profile(uid); } else if (ly) closeLayer(ly); }).catch(function () { a.disabled = false; toast('Couldn’t accept'); }); return; }
    if (w === 'ignore' && uid) { A.remove(uid).then(function () { refresh(true); var ly = a.closest('.fd-ly'); if (ly) { closeLayer(ly); } }); return; }
    if ((w === 'cheer' || w === 'nudge') && id) {
      // Dec 12 · the founder: a nudge is a one-time tap. The button flashes white for the tap and goes back to dark; it's sent once per post.
      if (w === 'nudge') { a.classList.remove('flash'); void a.offsetWidth; a.classList.add('flash'); setTimeout(function () { a.classList.remove('flash'); }, 260); post({ type: 'tapFeel' });
        var pn = state.feed.filter(function (x) { return x.id === id; })[0]; if (pn && pn.my_nudge) return; if (pn) { pn.my_nudge = true; pn.nudges = (pn.nudges || 0) + 1; }
        A.react(id, 'nudge', true).catch(function () { if (pn) { pn.my_nudge = false; pn.nudges = Math.max(0, pn.nudges - 1); } toast('Couldn’t send'); }); return; }
      var on = !a.classList.contains('on'); a.classList.toggle('on', on); a.setAttribute('aria-pressed', String(on)); post({ type: 'tapFeel' });
      var p = state.feed.filter(function (x) { return x.id === id; })[0]; if (p) { p['my_' + w] = on; p[w + 's'] = Math.max(0, (p[w + 's'] || 0) + (on ? 1 : -1)); var c = a.querySelector('.fd-lc'); if (c && w === 'cheer') { c.textContent = String(p.cheers || 0); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); a.setAttribute('aria-label', 'Like, ' + (p.cheers || 0)); } }
      var key = id + '|' + w, q = rq[key] || (rq[key] = { sent: !on, want: on, t: 0, busy: false }); q.want = on; clearTimeout(q.t);
      q.t = setTimeout(function flush() {
        if (q.busy || q.want === q.sent) return; q.busy = true; var goal = q.want;
        A.react(id, w, goal).then(function () { q.sent = goal; }).catch(function () { q.want = q.sent; var b = document.querySelector('[data-a="' + w + '"][data-id="' + id + '"]'); if (b) b.classList.toggle('on', q.sent); toast('Couldn’t send'); })
          .then(function () { q.busy = false; if (q.want !== q.sent) flush(); });
      }, 350); return;
    }
    if (w === 'pmenu') {
      if (a.getAttribute('data-mine') === '1') return menu([{ t: 'Delete this post', red: true, f: function () { A.deletePost(id).then(function () { toast('Deleted'); refresh(true); }); } }]);
      return menu([{ t: 'See profile', f: function () { profile(uid); } }, { t: 'Report this post', red: true, f: function () { A.report(uid, id, 'post').then(function () { toast('Thanks. We’ll review it within 24 hours.'); }); } }, { t: 'Block', red: true, f: function () { A.block(uid).then(function () { toast('Blocked'); refresh(true); }); } }]);
    }
    if (w === 'umenu' && uid) return menu([{ t: 'Remove friend', f: function () { A.remove(uid).then(function () { toast('Removed'); closeLayer(document.querySelector('.fd-ly.prof')); refresh(true); }); } },
      { t: 'Report', red: true, f: function () { A.report(uid, null, 'profile').then(function () { toast('Thanks. We’ll review it within 24 hours.'); }); } },
      { t: 'Block', red: true, f: function () { A.block(uid).then(function () { toast('Blocked'); [].forEach.call(document.querySelectorAll('.fd-ly'), closeLayer); refresh(true); }); } }]);
    if (w === 'sw-priv') { var pv = a.getAttribute('aria-checked') !== 'true'; a.setAttribute('aria-checked', String(pv)); FR.ls.set('kzfr.private', pv); return; }
    if (w === 'sw-auto') { var av = a.getAttribute('aria-checked') !== 'true'; a.setAttribute('aria-checked', String(av)); FR.ls.set('kzfr.auto', av); if (av && FR.autoPost) { FR.ls.set('kzfr.autosent', ''); FR.autoPost(FR.snapshot()); } return; }
    if (w === 'sw-ask') { var v = a.getAttribute('aria-checked') !== 'true'; a.setAttribute('aria-checked', String(v)); FR.ls.set('kzfr.ask', v); return; }
    if (w === 'sw-66') { var v2 = a.getAttribute('aria-checked') !== 'true'; a.setAttribute('aria-checked', String(v2)); A.updateProfile({ show_66: v2 }).then(function (p) { state.prof = p; }).catch(function () { a.setAttribute('aria-checked', String(!v2)); toast('Couldn’t save'); }); return; }
    if (w === 'editname') { closeLayer(a.closest('.fd-ly')); return pickName('', (state.prof || {}).username); }
    if (w === 'signout') return menu([{ t: 'Sign out of profile', red: true, f: function () { A.signOut().then(function () { [].forEach.call(document.querySelectorAll('.fd-ly'), closeLayer); state = { prof: null, feed: [], inbox: { requests: [], friends: [], reactions: [] } }; gate(); }); } }]);
    if (w === 'delacct') return menu([{ t: 'Delete my profile', red: true, f: function () { A.deleteAccount().then(function () { [].forEach.call(document.querySelectorAll('.fd-ly'), closeLayer); FR.ls.set('kzfr.profile', null); gate(); toast('Your profile is deleted'); }).catch(function () { toast('Couldn’t delete. Try again.'); }); } }]);
  });
  // Dec 11: Feed is the tab in front once you touch it (daily pop-ups on the other tabs wait until you leave Feed)
  var fm = 0; document.addEventListener('touchstart', function () { var n = Date.now(); if (n - fm < 1500) return; fm = n; try { localStorage.setItem('kz_front', 'feed|' + n); } catch (e) {} }, { passive: true, capture: true });
  // coming back to the tab refreshes quietly
  document.addEventListener('visibilitychange', function () { if (!document.hidden && state.prof && !document.querySelector('.fd-ly')) refresh(true); });
  // Dec 15 · signing in during setup happens on Today; the Feed tab (built earlier) leaves its sign-in screen when you come to it
  ['kzfront', 'pageshow'].forEach(function (ev) { window.addEventListener(ev, function () { if (root && root.querySelector('[data-a="apple"]')) boot(); }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && root && root.querySelector('[data-a="apple"]')) boot(); });
  window.KZtabReselect = function () { var ly = document.querySelectorAll('.fd-ly'); if (ly.length) { [].forEach.call(ly, closeLayer); return true; } return false; };
  boot();

  // ---------- the tour's Feed step (11 of 11). The finger already pressed the Feed tab; this card explains it. ----------
  function tourStage() { try { return JSON.parse(localStorage.getItem('kz_tourstage')); } catch (e) { return null; } }
  function setStage(v) { try { if (v == null) localStorage.removeItem('kz_tourstage'); else localStorage.setItem('kz_tourstage', JSON.stringify(v)); } catch (e) {} }
  function tour() {
    if (tourStage() !== 'feed' || document.querySelector('.fd-tour')) return;
    var ts = document.createElement('style'); ts.textContent =
      '.fd-tour{position:fixed;inset:0;z-index:150;background:rgba(0,0,0,.55);opacity:0;transition:opacity .3s}.fd-tour.on{opacity:1}' +
      '.fd-tour .c{position:absolute;left:16px;right:16px;bottom:calc(var(--tabh,84px) + 18px);padding:18px 18px 14px;border-radius:22px;background:rgba(36,36,40,.96);-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.45);transform:translateY(10px);transition:transform .35s cubic-bezier(.2,.8,.2,1)}' +
      '.fd-tour.on .c{transform:none}.fd-tour .tp{display:flex;justify-content:space-between;align-items:center}.fd-tour .n{font-size:12.5px;font-weight:600;color:#EBC055}' +
      '.fd-tour h3{margin:10px 0 6px;font-size:20px}.fd-tour p{margin:0;color:#C7C7CC;font-size:15px;line-height:1.4}' +
      '.fd-tour .ft{display:flex;align-items:center;justify-content:space-between;margin-top:16px}.fd-tour .dots{display:flex;gap:4px}.fd-tour .dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.22)}.fd-tour .dots i.on{width:16px;background:#EBC055}' +
      '.fd-tour button{height:38px;padding:0 18px;border:0;border-radius:999px;font:600 15px ' + FONT + '}.fd-tour .sk{background:none;color:rgba(235,235,245,.6);padding:0 4px}.fd-tour .bk{background:rgba(255,255,255,.1);color:#fff;margin-right:8px}.fd-tour .nx{background:#EBC055;color:#000;min-width:84px}';
    document.head.appendChild(ts);
    var el = document.createElement('div'); el.className = 'fd-tour'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Quick tour');
    var dots = ''; for (var i = 0; i < 7; i++) dots += '<i' + (i === 5 ? ' class="on"' : '') + '></i>';
    el.innerHTML = '<div class="c"><div class="tp"><span class="n">6 of 6</span><button type="button" class="sk" data-t="skip">Skip tour</button></div><h3>Your Feed</h3><p>Friends see your tree grow here, but never the names of your habits, goals or to-dos.</p>' +
      '<div class="ft"><div class="dots">' + dots + '</div><div><button type="button" class="bk" data-t="back">Back</button><button type="button" class="nx" data-t="next">Next</button></div></div></div>';
    document.body.appendChild(el); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return; var w = b.getAttribute('data-t');
      if (el.__used) return; el.__used = 1;   /* Polish · one tap per card: a second tap during its fade sent the tour on twice */
      post({ type: 'tapFeel' });
      el.classList.remove('on'); setTimeout(function () { el.remove(); }, 300);
      /* Polish · Feed rests once it is off screen and its timers wait, so the card is removed right then (it faded out in front of you on your next visit) */
      var off = function () { if (!document.hidden) return; document.removeEventListener('visibilitychange', off); el.remove(); }; document.addEventListener('visibilitychange', off);
      if (w === 'skip') { setStage(null); try { localStorage.setItem('kz_tourdone', JSON.stringify('skip')); } catch (x) {} post({ type: 'tour', on: false }); return; }
      if (w === 'next') { setStage('back'); var nat = false; try { nat = !!window.webkit.messageHandlers.kaizen; } catch (x) {} if (nat) post({ type: 'tourMove', i: 0, stage: 'back', finger: false }); else location.href = '/'; return; }
      /* Polish · Back goes to Journal (step 11), which opens from Me: the app switches to Me and opens Journal there. It used to
         load Journal inside the Feed tab, so Your Feed came back instead. */
      if (w === 'back') { setStage('plan'); try { localStorage.removeItem('kz_tppast_plan'); } catch (x) {} var nat2 = false; try { nat2 = !!window.webkit.messageHandlers.kaizen; } catch (x) {} if (nat2) post({ type: 'tourMove', i: 1, stage: 'plan', finger: false }); else location.href = '/pages/plan'; }
    });
  }
  setTimeout(tour, 350);
  // Polish · the app hands Feed its step when the finger's press lands (no waiting for the next look at storage)
  window.KZtourArrive = function (st) { setStage(st); post({ type: 'tour', on: true }); tour(); return 1; };
  // Dec 11 · the founder: the Feed tab is built ahead of time, so opening it doesn't reload the page; check the tour stage often (a cheap read)
  setInterval(function () { if (!document.hidden) tour(); }, 700);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(tour, 200); });
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfont-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder picked "Warm": Manrope for page titles, section headings and big numbers. Everything you read
     (rows, notes, buttons) stays in the iPhone's own font. */
  if (window.__kzfont) return; window.__kzfont = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var sel = ['h1', 'h2', 'h3', '.kz-htitle b', '.kz-label', '.kz-sheet-title', '.kze-num b', '.kze-mn', '.kzmg3-r', '.kz-g1stats b',
    '.fd-cl-d b', '.fd-ghost .d b', '.fd-cmpv .cc b', '.kztm-over .kztm-t', '.kzbd-gh h3', '.kzbp-n', '.kzbp-up b', '.kzmc-hd b', '.kzmc-sum b', '.kzg-dayrow b'];
  var st = document.createElement('style'); st.id = 'kzfont-1212';
  st.textContent = "@font-face{font-family:'Manrope';src:url('/fonts/manrope-var.woff2') format('woff2');font-weight:200 800;font-display:swap}" +
    ':root{--kz-display:Manrope,-apple-system,system-ui,sans-serif}' +
    sel.map(function (s) { return S + s; }).join(',') + '{font-family:var(--kz-display)!important;letter-spacing:-.015em}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfdlook-1212c ==== */ ;try{(function(){
  /* Dec 12 · the founder: the post's chart fills the card (22 across, 3 rows), no "65 to the summit", and done squares are glass
     with no white outline */
  if (window.__kzfdlook) return; window.__kzfdlook = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style');
  st.textContent =
    S + '.fd-cl-s{display:none!important}' +
    S + '.fd-cl-g{max-width:none!important;width:100%!important;grid-template-columns:repeat(22,minmax(0,1fr))!important;gap:3px!important;margin-top:14px!important}' +
    S + '.fd-cl-g i{border-radius:3px!important}' +
    S + '.fd-cl-g i[style*="background"]{background-image:linear-gradient(160deg,rgba(255,255,255,.38) 0%,rgba(255,255,255,.08) 50%,rgba(0,0,0,.12) 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 1px rgba(0,0,0,.25),0 0 8px rgba(235,192,85,.25)!important}' +
    S + '.fd-cl-g i.now{box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 1px rgba(0,0,0,.25),0 0 8px rgba(235,192,85,.25)!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzfdsq-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: the 66 Day Challenge on profiles looks like the one on Today (Ember squares),
     and the profile and post menus (Remove friend, Report, Block, Cancel) are glass pills like "Export my data first". */
  if (window.__kzfdsq) return; window.__kzfdsq = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var G = 'background:linear-gradient(180deg,#323235 0%,#232326 55%,#1D1D20 100%)!important;background-color:#232326!important;border:1px solid rgba(255,255,255,.13)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.4),0 2px 8px rgba(0,0,0,.45)!important';
  var st = document.createElement('style'); st.id = 'kzfdsq-1212';
  st.textContent =
    S + '.fd-k66 .g{gap:4px!important;margin-top:14px!important}' +
    S + '.fd-k66 .g i{border-radius:5px!important;background:#232326!important;box-shadow:none!important;transition:background .35s,box-shadow .35s}' +
    S + '.fd-k66 .g i.on{background:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;background-image:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;box-shadow:0 0 calc(3px + var(--kzi,5) * 2.2px) rgba(var(--kr,255,150,56),.7)!important;opacity:1!important}' +
    S + '.fd-menu .c{padding:8px 16px calc(14px + env(safe-area-inset-bottom))!important}' +
    S + '.fd-menu .g{background:none!important;border-radius:0!important;overflow:visible!important;margin:0!important;display:flex!important;flex-direction:column!important;gap:10px!important}' +
    S + '.fd-menu button{' + G + ';border-radius:999px!important;height:54px!important;color:#fff!important;-webkit-text-fill-color:#fff!important;font-weight:600!important}' +
    S + '.fd-menu button.red{color:#FF453A!important;-webkit-text-fill-color:#FF453A!important}' +
    S + '.fd-menu .cx{margin-top:10px!important;font-weight:700!important}' +
    // Dec 12: the "Not climbing yet" card's squares match Today's 66 card (day 1 softly pulses like today's square there)
    // Dec 12 · the founder: the squares in Feed posts stay small (one post never fills the screen) but look like Today's: Ember
    S + '.fd-cl-g{gap:4px!important}' +
    S + '.fd-cl-g i{border-radius:4px!important;background:#232326!important;box-shadow:none!important}' +
    S + '.fd-cl-g i[style*="background"],' + S + '.fd-cl-g i.on{background:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;background-image:linear-gradient(0deg,var(--kh,#FFB84A),var(--kc,#FF8A2E))!important;box-shadow:0 0 calc(2px + var(--kzi,5) * 1.6px) rgba(var(--kr,255,150,56),.7)!important;opacity:1!important}' +
    S + '.fd-ghost .g i{border-radius:5px!important;background:#232326!important;box-shadow:none!important}' +
    S + '.fd-ghost .g i.f{box-shadow:inset 0 0 0 1.5px rgba(235,192,85,.45)!important;animation:kzfdEmb 1.6s ease-in-out infinite!important}' +
    S + '.fd-ghost .g i.top{box-shadow:inset 0 0 0 1.5px rgba(217,180,74,.7)!important}' +
    '@keyframes kzfdEmb{0%,100%{box-shadow:inset 0 0 0 1.5px rgba(235,192,85,.4)}50%{box-shadow:inset 0 0 0 1.5px #EBC055,0 0 10px rgba(235,192,85,.5)}}' +
    S + '.fd-av,' + S + '.fd-cmp .av2 i{position:relative!important;overflow:hidden!important}' +
    '.fd-avi{position:absolute;inset:0;border-radius:inherit;background:center/cover no-repeat;display:none;pointer-events:none}.fd-avi.on{display:block}' +
    S + '.fd-pf .kzav-me{overflow:visible!important;cursor:pointer}' +
    S + '.fd-pf .kzav-me .fd-avi{border-radius:50%}' +
    S + '.fd-pf .kzav-me::after{content:"";position:absolute;right:-2px;bottom:-2px;width:26px;height:26px;border-radius:50%;background:#2C2C2E url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M4 8h3l2-3h6l2 3h3v11H4z%27/%3E%3Ccircle cx=%2712%27 cy=%2713%27 r=%273.5%27/%3E%3C/svg%3E") center/15px no-repeat;box-shadow:0 0 0 3px #000}';
  (document.head || document.documentElement).appendChild(st);
  function ember() {
    [].forEach.call(document.querySelectorAll('.fd-k66 .g, .fd-cl-g'), function (g) {
      var cells = g.children, last = -1, i;
      var isOn = function (c) { return c.classList.contains('on') || /background/.test(c.getAttribute('style') || ''); };
      for (i = 0; i < cells.length; i++) if (isOn(cells[i])) last = i;
      for (i = 0; i < cells.length; i++) { var c = cells[i], v = isOn(c) ? String(Math.max(0, 5 - (last - i))) : ''; if (c.style.getPropertyValue('--kzi') !== v) { if (v) c.style.setProperty('--kzi', v); else c.style.removeProperty('--kzi'); } }
    });
  }
  var raf = 0;
  new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (document.querySelector('.fd-k66, .fd-cl-g')) ember(); }); }).observe(document.documentElement, { childList: true, subtree: true });
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzptr-1214 ==== */ ;try{(function(){
  return;   // Dec 20 · the founder: no pull down to refresh anywhere (it also listened to every touch while scrolling)

  /* Dec 14 · the founder: pulling down at the top of the Feed shows a reload spinner and gets new posts. */
  if (window.__kzptr) return; window.__kzptr = 1;
  var FR = window.KZFR; if (!FR) return;
  var st = document.createElement('style'); st.textContent =
    '.kzptr{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 2px);z-index:90;width:32px;height:32px;margin-left:-16px;background:none;border:0;' +
    'display:flex;align-items:center;justify-content:center;opacity:0;transform:translateY(-30px) scale(.6);pointer-events:none}' +
    '.kzptr svg{width:20px;height:20px;fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round}' +
    '.kzptr.go svg{animation:kzptrs .8s linear infinite}@keyframes kzptrs{to{transform:rotate(360deg)}}' +
    '.kzptr.back{transition:opacity .25s,transform .3s cubic-bezier(.2,.9,.25,1)}' +
    '#fd.kzptr-back{transition:transform .3s cubic-bezier(.2,.9,.25,1)}';
  document.head.appendChild(st);
  var ind = document.createElement('div'); ind.className = 'kzptr'; ind.setAttribute('aria-hidden', 'true');
  ind.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9" /></svg>';
  document.body.appendChild(ind);
  var y0 = null, d = 0, busy = false, MAX = 120, GO = 70;
  function root() { return (FR.fd && FR.fd.root) || document.getElementById('fd'); }
  function open() { return document.querySelector('.fd-ly.in, .fd-menu, .fd-s66') || !document.querySelector('.fd-wrap'); }
  function paint(p, rot) {
    var r = root(); if (r) r.style.transform = p ? 'translateY(' + p + 'px)' : '';
    var k = Math.min(1, p / GO); ind.style.opacity = String(k); ind.style.transform = 'translateY(' + (p * .3 - 20 + 20 * k) + 'px) scale(' + (.6 + .4 * k) + ')';
    ind.querySelector('svg').style.transform = busy ? '' : 'rotate(' + rot + 'deg)';
  }
  function settle(to) { var r = root(); if (r) { r.classList.add('kzptr-back'); setTimeout(function () { r.classList.remove('kzptr-back'); }, 320); } ind.classList.add('back'); setTimeout(function () { ind.classList.remove('back'); }, 320); paint(to, 0); }
  document.addEventListener('touchstart', function (e) {
    if (busy || e.touches.length !== 1 || (window.scrollY || document.documentElement.scrollTop) > 0 || open()) { y0 = null; return; }
    var t = e.target; if (t.closest && t.closest('.fd-ly, input, textarea')) { y0 = null; return; }
    y0 = e.touches[0].clientY; d = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (y0 == null || busy) return;
    var dy = e.touches[0].clientY - y0;
    if (dy <= 0 || (window.scrollY || 0) > 0) { if (d) { d = 0; paint(0, 0); } return; }
    if (e.cancelable) e.preventDefault();
    d = Math.min(MAX, dy * .5); paint(d, d * 4); ind.classList.add('go');   // Dec 15 · the founder: it spins the whole time it shows, however far you pull
    if (d >= GO && !ind.dataset.hit) { ind.dataset.hit = 1; try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tapFeel' }); } catch (x) {} }
    if (d < GO) delete ind.dataset.hit;
  }, { passive: false });
  function end() {
    if (y0 == null) return; y0 = null; delete ind.dataset.hit;
    if (d < GO || !FR.fd || !FR.fd.refresh) { d = 0; settle(0); setTimeout(function () { if (!busy && !d) ind.classList.remove('go'); }, 340); return; }
    busy = true; ind.classList.add('go'); settle(48); var t0 = Date.now();
    Promise.resolve(FR.fd.refresh(true)).catch(function () {}).then(function () {
      setTimeout(function () { busy = false; d = 0; settle(0); setTimeout(function () { if (!busy && !d) ind.classList.remove('go'); }, 340); }, Math.max(0, 650 - (Date.now() - t0)));
    });
  }
  document.addEventListener('touchend', end, { passive: true });
  document.addEventListener('touchcancel', end, { passive: true });
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzfrglass-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder: Add is gold glass, Requested is glass, Block or report is glass (side by side on a profile). */
  if (window.__kzfrg) return; window.__kzfrg = 1;
  var S = 'html body:not(' + Array(722).join('#Q') + ') ';
  var GOLD = 'background:linear-gradient(160deg,rgba(235,202,120,.34),rgba(235,192,85,.2) 55%,rgba(212,171,68,.16))!important;color:#EBD08E!important;-webkit-text-fill-color:#EBD08E!important;border:1px solid rgba(235,197,102,.55)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 2px rgba(0,0,0,.25),0 6px 16px rgba(235,192,85,.12)!important';
  var GL = 'background:linear-gradient(160deg,rgba(255,255,255,.13),rgba(255,255,255,.05) 60%,rgba(255,255,255,.03))!important;color:#F2F2F5!important;-webkit-text-fill-color:#F2F2F5!important;border:1px solid rgba(255,255,255,.15)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 2px rgba(0,0,0,.25),0 4px 12px rgba(0,0,0,.32)!important';
  var F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var css = [
    S + '.fd-gbs{display:flex;gap:10px;margin:18px 0 0}',
    S + '.fd-gb{flex:1 1 0;min-width:0;height:48px;border-radius:15px;font:700 15px ' + F + ';white-space:nowrap;padding:0 10px;' + GL + '}',
    S + '.fd-gb.gold{' + GOLD + '}',
    S + '.fd-gb.red{color:#FF7A70!important;-webkit-text-fill-color:#FF7A70!important}',
    S + '.fd-gb[disabled]{opacity:1}',
    S + '.fd-ok[data-a="add"],' + S + '.kzi-acc[data-k="add"]{' + GOLD + '}',
    S + '.fd-ok[data-a="add"]{height:34px;padding:0 14px;border-radius:11px;font:800 13px ' + F + '}',
    S + '.fd-stg,' + S + '.kzi-st:not(.on){display:inline-flex;align-items:center;height:34px;padding:0 12px!important;border-radius:11px;font:700 13px ' + F + ';' + GL + '}',
    S + '.fd-fl{cursor:pointer}',
    S + '.kzav-has{background:transparent!important;border-color:transparent!important}',
    S + '.kzav-has > .fd-avi{inset:-1px!important}',
    S + '.fd-h2h .hero{position:relative;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;padding:22px 12px 20px;margin:4px 0 14px;border-radius:26px;overflow:hidden;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.025) 60%);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 10px 30px rgba(0,0,0,.4)}',
    S + '.fd-h2h .glow{position:absolute;inset:0;pointer-events:none;background:radial-gradient(60% 90% at 0% 50%,rgba(255,255,255,.10),transparent 70%),radial-gradient(60% 90% at 100% 50%,rgba(235,192,85,.18),transparent 70%)}',
    S + '.fd-h2h .hs{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0}',
    S + '.fd-h2h .ring{width:84px;height:84px;border-radius:50%;padding:3px;box-sizing:border-box;background:linear-gradient(160deg,#fff,#9a9aa2)}',
    S + '.fd-h2h .th .ring{background:linear-gradient(160deg,#FFE27A,#EBC055 50%,#B8862E)}',
    S + '.fd-h2h .up .ring{box-shadow:0 0 22px rgba(255,255,255,.35)}' ,
    S + '.fd-h2h .th.up .ring{box-shadow:0 0 22px rgba(235,192,85,.55)}',
    S + '.fd-h2h .ring .fd-av{width:100%!important;height:100%!important;border:3px solid #0B0B0C!important;box-sizing:border-box!important;font-size:30px!important;position:relative}',
    S + '.fd-h2h .crown{position:absolute;top:-8px;left:50%;transform:translateX(-50%);font:800 10px -apple-system,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;padding:3px 8px;border-radius:99px;color:#111;background:linear-gradient(160deg,#fff,#d9d9e0)}',
    S + '.fd-h2h .th .crown{background:linear-gradient(160deg,#FFE27A,#EBC055)}',
    S + '.fd-h2h .hs b{margin-top:10px;font:800 40px/1 -apple-system,system-ui,sans-serif;letter-spacing:-.03em;color:#fff}',
    S + '.fd-h2h .th b{color:#EBC055}',
    S + '.fd-h2h .hs small{margin-top:4px;font:700 14px -apple-system,system-ui,sans-serif;color:#fff;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    S + '.fd-h2h .hs em{margin-top:2px;font:500 12px -apple-system,system-ui,sans-serif;font-style:normal;color:#8E8E93}',
    S + '.fd-h2h .vs span{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;font:900 15px -apple-system,system-ui,sans-serif;letter-spacing:.04em;color:#fff;background:radial-gradient(circle at 35% 30%,rgba(255,214,74,.55),rgba(255,106,48,.25) 60%,rgba(0,0,0,.2));border:1px solid rgba(255,190,90,.6);box-shadow:0 0 18px rgba(255,150,50,.45),inset 0 1px 0 rgba(255,255,255,.35)}',
    S + '.fd-h2h .tug{margin:0 2px 18px}',
    S + '.fd-h2h .tug .lab{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;font:600 12px -apple-system,system-ui,sans-serif;color:#8E8E93}',
    S + '.fd-h2h .tug .lab b{font:800 14px -apple-system,system-ui,sans-serif;color:#fff}',
    S + '.fd-h2h .tug .bar{position:relative;display:flex;height:12px;border-radius:99px;background:#1C1C1E;overflow:visible}',
    S + '.fd-h2h .tug .bar i{display:block;height:100%}',
    S + '.fd-h2h .tug .bar i.a{border-radius:99px 0 0 99px;background:linear-gradient(90deg,#9a9aa2,#fff);box-shadow:0 0 10px rgba(255,255,255,.35)}',
    S + '.fd-h2h .tug .bar i.b{border-radius:0 99px 99px 0;background:linear-gradient(90deg,#EBC055,#FFA82E);box-shadow:0 0 10px rgba(235,192,85,.45)}',
    S + '.fd-h2h .tug .knob{position:absolute;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:linear-gradient(160deg,#fff,#d9d9e0);box-shadow:0 0 0 3px #0B0B0C,0 2px 6px rgba(0,0,0,.5)}',
    S + '.fd-h2h .mir{padding:14px 12px 10px;border-radius:22px;background:#111113;border:1px solid rgba(255,255,255,.07)}',
    S + '.fd-h2h .mir .hd{display:grid;grid-template-columns:1fr auto 1fr;margin:0 0 8px;font:700 12px -apple-system,system-ui,sans-serif;color:#8E8E93}',
    S + '.fd-h2h .mir .hd span:nth-child(2){text-align:center;color:#fff}.fd-h2h .mir .hd span:last-child{text-align:right}',
    S + '.fd-h2h .mr{display:grid;grid-template-columns:22px 1fr 26px 1fr 22px;align-items:center;gap:6px;height:30px}',
    S + '.fd-h2h .mr em{font:700 12px -apple-system,system-ui,sans-serif;font-style:normal;text-align:center;color:#8E8E93}',
    S + '.fd-h2h .mr.now em{color:#fff}',
    S + '.fd-h2h .mr .bl,' + S + '.fd-h2h .mr .br{height:10px;border-radius:99px;background:#1C1C1E;display:flex;overflow:hidden}',
    S + '.fd-h2h .mr .bl{justify-content:flex-end}',
    S + '.fd-h2h .mr .bl i{display:block;height:100%;border-radius:99px;background:linear-gradient(270deg,#fff,#9a9aa2)}',
    S + '.fd-h2h .mr .br i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#EBC055,#FFA82E)}',
    S + '.fd-h2h .mr .n{font:700 12px -apple-system,system-ui,sans-serif;color:#fff;font-variant-numeric:tabular-nums}',
    S + '.fd-h2h .mr .n.l{text-align:left}.fd-h2h .mr .n.r{text-align:right;color:#EBC055}',
    S + '.fd-h2h .mr.fut{opacity:.35}',
    S + '.fd-dots svg{width:20px;height:20px;fill:#fff!important;stroke:none!important}',
    S + '.fd-dots svg circle{fill:#fff!important;stroke:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzfrg-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
