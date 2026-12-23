/* ==== kzfocus-1221 ==== Dec 21 · The Focus page: tap the tree on Today and it opens into the whole challenge. Change tree and Change focus live here.
   It is drawn in its own shadow root, so the old add-on styles and page watchers never touch it. Still pictures, no live blurs. */
(function () {
  var K = window.KZ; if (!K || K.openFocus) return;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var calm = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var BACK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  var INFO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>';
  var FIRE = '<svg viewBox="0 0 32 40" width="20" height="25" aria-hidden="true"><defs><linearGradient id="f" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E0361A"/><stop offset=".55" stop-color="#EBC055"/><stop offset="1" stop-color="#FFD24D"/></linearGradient></defs><path fill="url(#f)" d="M16 1c1.500 7 11 11 11 22.500C27 32 22 39 16 39S5 32 5 24.500C5 18 9 15.500 10 10c2.500 1.500 4 4 4 6.500C16.500 13 17 7 16 1z"/></svg>';
  var CSS = ':host{all:initial;position:fixed;inset:0;z-index:2147482000;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;-webkit-text-size-adjust:inherit;text-size-adjust:inherit}*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}' +
    '.bg{position:absolute;inset:0;background:#000}.v{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:calc(env(safe-area-inset-top) + 8px) 20px calc(env(safe-area-inset-bottom) + 28px);background:#000}.v.clear{background:none}.v{scrollbar-width:none}.v::-webkit-scrollbar{display:none}' +
    '.top{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;min-height:44px}.top button{width:44px;height:44px;border-radius:22px;display:grid;place-items:center;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.04));box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}.top h1{font-size:17px;font-weight:600;text-align:center}' +
    '.hab{margin:14px 0 0;font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-.01em;text-align:center;overflow-wrap:anywhere}' +
    '.tree{position:relative;width:280px;max-width:100%;margin:10px auto 0}.tree img{position:absolute;left:0;bottom:0;width:100%;height:245px;object-fit:contain;transform-origin:50% 96%;transition:opacity .4s ease}' +
    '.sp{text-align:center;font-size:20px;font-weight:700;margin-top:4px}.lv{text-align:center;font-size:15px;color:rgba(235,235,245,.6);margin-top:2px}' +
    '.day{text-align:center;margin-top:18px;font-size:17px;color:rgba(235,235,245,.6)}.day b{font-size:34px;font-weight:800;color:#fff;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.nx{text-align:center;font-size:15px;color:rgba(235,235,245,.75);margin-top:2px}' +
    '.card{margin-top:14px;padding:16px;border-radius:22px;background:linear-gradient(160deg,rgba(255,255,255,.075),rgba(255,255,255,.025));box-shadow:inset 0 0 0 1px rgba(255,255,255,.1)}.two{display:grid;grid-template-columns:1fr 1fr}.two>div+div{box-shadow:-1px 0 0 rgba(255,255,255,.1);padding-left:16px}' +
    '.k{font-size:15px;color:rgba(235,235,245,.6)}.n{display:flex;align-items:center;gap:6px;white-space:nowrap;font-size:22px;font-weight:700;margin-top:3px;font-variant-numeric:tabular-nums}.n.grey svg{filter:grayscale(1) brightness(.75)}.n.grey{color:rgba(235,235,245,.6)}' +
    '.pail{display:flex;align-items:center;gap:16px}.pail p{font-size:15px;color:rgba(235,235,245,.6);margin-top:2px;line-height:1.35}.pail b{font-size:20px;font-weight:700}.kz-pail{flex:none}' +
    '.grid{display:grid;grid-template-columns:repeat(14,1fr);gap:4px}.grid i{aspect-ratio:1;border-radius:5px;background:#232326}.grid i.on{background:linear-gradient(180deg,var(--kh),var(--kc))}.grid i.now{background:#1C1C1E;box-shadow:inset 0 0 0 2px #fff}.ax{display:flex;justify-content:space-between;margin-top:9px;font-size:13px;color:rgba(235,235,245,.6)}' +
    '.go{display:block;width:100%;min-height:52px;margin-top:20px;padding:12px 16px;border-radius:18px;font-size:17px;font-weight:700;color:#FFF7E0;background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26));box-shadow:inset 0 0 0 1px rgba(255,222,140,.65),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)}.q{display:block;width:100%;min-height:48px;margin-top:6px;font-size:16px;font-weight:600;color:rgba(235,235,245,.75)}.go:active,.q:active,.top button:active,.pk:active,.rw:active{opacity:.7}.q[disabled]{color:rgba(235,235,245,.35)}.note{text-align:center;font-size:15px;color:rgba(235,235,245,.6);margin-top:2px}' +
    'h2{font-size:20px;font-weight:700;margin:26px 0 8px}h2:first-of-type{margin-top:18px}.lg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px 4px}.pk{display:block;width:100%;padding:6px 2px 8px;border-radius:16px;text-align:center}.pk img{display:block;width:100%;height:auto;aspect-ratio:240/210;object-fit:contain}.pk span{display:block;font-size:14px;font-weight:600;line-height:1.25;margin-top:4px;overflow-wrap:anywhere}.pk em{display:block;font-style:normal;font-size:14px;color:rgba(235,235,245,.6);margin-top:1px;font-variant-numeric:tabular-nums}.pk.no{opacity:.34}.pk.me{box-shadow:inset 0 0 0 1.5px #EBC055}.pk.me em{color:#EBC055}' +
    '.sub{font-size:16px;line-height:1.4;color:rgba(235,235,245,.75);text-align:center;margin-top:12px}.rw{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:54px;padding:12px 2px;text-align:left;font-size:17px;font-weight:500;overflow-wrap:anywhere}.rw+.rw{box-shadow:0 -1px 0 rgba(255,255,255,.08)}.rw svg{flex:none;transform:scaleX(-1);opacity:.45}.list{padding:2px 16px}' +
    '.pail>div,.pail>span{flex:1;min-width:0}.pail p{display:block}.pail>.sd{flex:none;width:48px;display:grid;place-items:center}button.full{width:100%;text-align:left;background:radial-gradient(90% 140% at 12% 50%,rgba(235,192,85,.34),rgba(235,192,85,.07));box-shadow:inset 0 0 0 1px rgba(235,192,85,.55)}button.full:active{opacity:.7}.info{flex:none;width:44px;height:44px;display:grid;place-items:center;color:rgba(235,235,245,.6)}div.rw b{flex:none;font-variant-numeric:tabular-nums}' +
    '.st{display:grid;grid-template-columns:1fr 1fr;gap:18px 8px;margin-top:14px;text-align:center}.st img{display:block;width:100%;height:auto}.st b{display:block;font-size:16px;font-weight:600;margin-top:4px}.st em{font-style:normal;font-size:14px;color:rgba(235,235,245,.6)}' +
    ':focus-visible{outline:2px solid #EBC055;outline-offset:2px}';
  var base = '', host = null, root = null, from = null, back = null, view = '', pickId = null, scr = 0;
  var $ = function (s) { return root && root.querySelector(s); };

  function data() {
    var w = K.water.state(), t = w.tree, s = K.get('k66', null) || {};
    if (!t && s.runs && s.runs.length) { var r = s.runs[s.runs.length - 1]; if (r.won) t = w.trees.filter(function (x) { return x.goal === r.goal && x.start === r.start; })[0] || null; }
    return t ? { w: w, t: t, n: t.day, fire: t.state === 'growing' ? K.water.fire(t.goal, true) : null } : null;
  }
  var ROOM = [92, 132, 166, 176, 208, 234, 245];   // room each stage needs, so a seed doesn't sit under a big gap
  function room(n) { return ' style="height:' + ROOM[window.KZOAK.stage(n)] + 'px"'; }
  function top(title, label) { return '<div class="top"><button type="button" data-a="back" aria-label="' + label + '">' + BACK + '</button><h1>' + title + '</h1><i></i></div>'; }
  function pailLine(w) { return w.held ? 'Your full watering can counts tomorrow.' : w.dayDone ? 'That\'s all the water for today.' : w.spareCount ? 'A full watering can may bring a new tree.' : 'Your next full watering can brings a tree.'; }
  function within(n) { return n <= 1 ? 'Your next full watering can brings one.' : 'One is guaranteed within ' + n + ' fills.'; }
  function days(n) { return n === 1 ? '1 day' : n + ' days'; }
  function main(d) {
    var O = window.KZOAK, n = d.n, nx = O.next(n), w = d.w, f = d.fire, L = K.water.level(d.t.sp), cells = '', k, live = d.t.state === 'growing', out = !w.spareCount;
    for (k = 1; k <= 66; k++) cells += '<i' + (k <= n ? ' class="on" style="' + window.KZ66C(k) + '"' : k === n + 1 && live ? ' class="now"' : '') + '></i>';
    return top('Focus Habit', 'Back to Today') + '<p class="hab">' + esc(d.t.name) + '</p>' +
      '<div class="tree"' + room(n) + ' role="img" aria-label="' + esc(K.water.name(d.t.sp)) + '. ' + O.say(n) + '"><img src="' + O.img(n, d.t.sp) + '" alt="" style="transform:scale(' + O.scale(n) + ')"></div>' +
      '<p class="sp">' + esc(K.water.name(d.t.sp)) + '</p><p class="lv">' + (L ? L.name : '') + '</p>' +
      '<p class="day"><b>Day ' + n + '</b> of 66</p><p class="nx">' + (nx ? days(nx.left) + ' to ' + nx.name : 'Your tree is fully grown.') + '</p>' +
      (f ? '<section class="card two"><div><p class="k">Streak</p><p class="n' + (f.state === 'lit' ? '' : ' grey') + '">' + FIRE + '<span>' + days(f.n) + '</span></p></div><div><p class="k">Best streak</p><p class="n"><span>' + days(f.best) + '</span></p></div></section>' : '') +
      (w.ready.length ? '<button type="button" class="card pail full" data-a="open">' + (w.ready[0].kind === 'surprise' ? '<span class="sd">' + window.KZSEED(36) + '</span>' : window.KZPAIL(100, 48)) + '<span><b>' + (w.ready[0].kind === 'surprise' ? 'A surprise tree' : 'You got a tree drop') + '</b><p>Tap to spin.</p></span></button>' : '') +
      '<section class="card pail">' + window.KZPAIL(w.bucket, 48) + '<div><b>' + w.bucket + ' of ' + K.water.oz(w.size) + '</b><p>' + pailLine(w) + '</p></div><button type="button" class="info" data-a="odds" aria-label="How water and trees work">' + INFO + '</button></section>' +
      '<section class="card"><div class="grid" aria-hidden="true">' + cells + '</div><div class="ax" aria-hidden="true"><span>Day 1</span><span>Day 66</span></div></section>' +
      (live ? '<button type="button" class="go" data-a="trees">Change tree</button><button type="button" class="q" data-a="focus"' + (out ? ' disabled' : '') + '>Change focus</button>' + (out ? '<p class="note">Fill your watering can to get a tree.</p>' : '')
        : '<button type="button" class="go" data-a="new"' + (out ? ' disabled' : '') + '>Start a new focus habit</button>' + (out ? '<p class="note">Fill your watering can to get a tree.</p>' : ''));
  }
  function trees(d) {   // a tree you don't own is dimmed and can't be tapped
    return top('Change tree', 'Back') + '<p class="sub">Your day count stays the same.</p>' + d.w.settings_levels.map(function (l) {
      return '<h2>' + l.name + '</h2><div class="lg">' + l.trees.map(function (sp) {
        var me = sp === d.t.sp, c = d.w.spares[sp] || 0, nm = K.water.name(sp), im = '<img src="' + window.KZOAK.img(66, sp, true) + '" alt="" loading="lazy" decoding="async" width="240" height="210"><span>' + esc(nm) + '</span>';
        if (me) return '<div class="pk me" role="img" aria-label="' + esc(nm) + ', growing now' + (c ? ', ' + c + ' more' : '') + '">' + im + '<em>Growing' + (c ? ' · x' + c : '') + '</em></div>';
        return c ? '<button type="button" class="pk" data-tree="' + sp + '" aria-label="Use ' + esc(nm) + ', you have ' + c + '">' + im + '<em>x' + c + '</em></button>' : '<div class="pk no" role="img" aria-label="' + esc(nm) + ', ' + (d.w.got[sp] ? 'none left to plant' : 'locked') + '">' + im + '<em>' + (d.w.got[sp] ? 'Unlocked · x0' : 'Locked') + '</em></div>';
      }).join('') + '</div>';
    }).join('');
  }
  function pct(x) { return Math.round(x * 100) + '%'; }
  function odds(d) {   // the real numbers, read from the settings file, so this page can never be wrong
    var S = K.water.settings, W = S.water, D = S.drop, row = function (a, b) { return '<div class="rw"><span>' + a + '</span><b>' + b + '</b></div>'; };
    return top('How it works', 'Back') + '<h2>Water</h2><section class="card list">' + row('Focus habit', K.water.oz(W.focus)) + row('Goal', K.water.oz(W.goal)) + row('Habit or quit', K.water.oz(W.habit)) + row('To-do, first ' + W.todosPerDay + ' a day', K.water.oz(W.todo)) + row('Most in one day', K.water.oz(W.dayMax)) + '</section>' +
      '<h2>Chance of a tree</h2><section class="card list">' + row('Each full watering can', pct(D.chance)) + row('After ' + D.sureAfterMisses + ' full cans with no tree', '100%') + row('A full can with no spare trees', '100%') + row('Each focus check-off', pct(D.surprise)) + '</section><p class="sub">You can get one tree a day at most.</p>' +
      '<h2>Which tree</h2><section class="card list">' + S.levels.map(function (l) { return row(l.name, l.odds + '%'); }).join('') + '</section><p class="sub">Every tree in a level has the same chance.</p><p class="sub">Trees and water can never be bought.</p>';
  }
  function stages() {   // every stage of one tree
    var O = window.KZOAK, sp = pickId, L = K.water.level(sp), w = K.water.state(), c = w.spares[sp] || 0;
    return top(esc(K.water.name(sp)), 'Back') + '<p class="sub">' + (L ? L.name : '') + (c ? ' · x' + c : w.got[sp] ? '' : ' · Locked') + '</p><div class="st">' + O.at.concat([55]).sort(function (a, b) { return a - b; }).map(function (n) {
      return '<div role="img" aria-label="' + O.name(n) + ', day ' + n + '"><img src="' + O.img(n, sp, true) + '" alt="" loading="lazy" decoding="async" width="240" height="210"><b>' + (n === 55 ? 'Almost full' : O.name(n)) + '</b><em>Day ' + n + '</em></div>'; }).join('') + '</div>';
  }
  function habits(d) {
    var l = (K.goals() || []).filter(function (g) { return g.id !== d.t.goal && (g.quit || g.kind === 'quit' || g.kind === 'daily'); });
    return top('Change focus', 'Back') + (l.length ? '<p class="sub">Which habit do you want to focus on?</p><section class="card list">' + l.map(function (g) { return '<button type="button" class="rw" data-hab="' + esc(g.id) + '"><span>' + esc(g.name) + '</span>' + BACK + '</button>'; }).join('') + '</section>' : '<p class="sub">Add another habit on Today first.</p>');
  }
  function sure(d) {
    var g = K.goals().filter(function (x) { return x.id === pickId; })[0]; if (!g) return habits(d); var short = K.water.name(d.t.sp).replace(/^English /, '');
    return top('Change focus', 'Back') + '<div class="tree"' + room(d.n) + '><img src="' + window.KZOAK.img(d.n, d.t.sp) + '" alt="" style="transform:scale(' + window.KZOAK.scale(d.n) + ')"></div><p class="hab">' + esc(g.name) + '</p><p class="sub">This ' + esc(short) + ' stays at day ' + d.n + '. Starting over uses 1 new tree.</p>' +
      '<button type="button" class="go" data-a="sure">Start over</button><button type="button" class="q" data-a="back">Keep my focus</button>';
  }
  function html() { if (view === 'odds') return odds(); if (view === 'stages') return stages(); var d = data(); if (!d) return ''; d.w.settings_levels = K.water.settings.levels; return view === 'trees' ? trees(d) : view === 'focus' ? habits(d) : view === 'sure' ? sure(d) : main(d); }
  function show(v, dir) {   // moves between the page and its two lists
    var h, old = $('.v'), el = document.createElement('div'); if (view === '' && old) scr = old ? old.scrollTop : 0; view = v; h = html(); if (!h) return close();
    el.className = 'v'; el.innerHTML = h; root.appendChild(el); if (v === '') el.scrollTop = scr;
    if (old) { if (dir && !calm() && el.animate) { (dir > 0 ? el : old).animate(dir > 0 ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateX(100%)' }], { duration: 300, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' }).onfinish = function () { old.remove(); }; if (dir < 0) root.insertBefore(el, old); setTimeout(function () { old.remove(); }, 420); } else old.remove(); }
    var b = el.querySelector('.top button'); if (b && dir) b.focus({ preventScroll: true });
  }
  function refresh() { if (!host) return; var v = $('.v:last-of-type'), y = v ? v.scrollTop : 0, h = html(); if (!h) return close(); if (v && v.__h !== h) { v.innerHTML = h; v.__h = h; v.scrollTop = y; } }

  function open(img, v, arg) {
    if (host || !K.water) return; view = base = v || ''; if (arg) pickId = arg; if (!v && !data()) return;
    from = img || null; back = document.activeElement; host = document.createElement('div'); host.id = 'kzfp'; host.setAttribute('role', 'dialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', 'Focus Habit');
    root = host.attachShadow({ mode: 'open' }); root.innerHTML = '<style>' + CSS + '</style><div class="bg"></div>'; document.body.appendChild(host);
    show(base); post({ type: 'pageScroll', on: false }); post({ type: 'haptic', n: 1 }); K.track && K.track('kz_focus_open');
    root.addEventListener('click', tap); root.addEventListener('touchstart', down, { passive: true }); root.addEventListener('touchend', up, { passive: true });
    if (!calm() && host.animate) { if (base) host.animate([{ opacity: 0, transform: 'translateX(28%)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' }); else fly(false); } var b = $('.top button'); if (b) b.focus({ preventScroll: true });
  }
  // the tree itself travels from the card to the page. Only transform and opacity move.
  function fly(out, done) {
    var im = $('.tree img'), v = $('.v'), a = from && from.isConnected && from.getClientRects().length ? from.getBoundingClientRect() : null, b = im && im.getBoundingClientRect(), O = { duration: out ? 280 : 400, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'both' }, dir = out ? 'reverse' : 'normal';
    v.classList.add('clear'); var end = function () { if (done) done(); else if (v) v.classList.remove('clear'); };
    [].forEach.call(v.children, function (c) { if (!c.classList.contains('tree')) c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: out ? 160 : 300, delay: out ? 0 : 90, easing: 'ease-out', fill: 'both', direction: dir }); });
    if (a && b && b.width && !(out && v.scrollTop > 200)) { var s = im.style.transform || 'none', z = a.width / b.width, bx = b.left + b.width / 2, by = b.top + b.height * .96, ax = a.left + a.width / 2, ay = a.top + a.height * .96; im.animate([{ transform: 'translate(' + (ax - bx) + 'px,' + (ay - by) + 'px) scale(' + z + ') ' + s }, { transform: s }], Object.assign({ direction: dir }, O)); }
    var g = $('.bg').animate([{ opacity: 0 }, { opacity: 1 }], { duration: out ? 280 : 260, easing: 'ease-out', fill: 'both', direction: dir }); setTimeout(end, out ? 290 : 420);
  }
  function close() {
    if (!host) return; var h = host, end = function () { h.remove(); if (host === h) { host = root = null; } post({ type: 'pageScroll', on: true }); if (back && back.isConnected) try { back.focus({ preventScroll: true }); } catch (e) {} };
    if (h.__out) return; h.__out = 1; if (view === '' && !calm() && h.animate && $('.tree')) fly(true, end); else if (!calm() && h.animate) { h.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(28%)' }], { duration: 200, easing: 'ease-in', fill: 'both' }); setTimeout(end, 200); } else end();
  }
  function goBack() { if (view === base) close(); else show(view === 'sure' ? 'focus' : '', -1); }
  var x0 = -1, y0 = 0; function down(e) { var t = e.touches[0]; x0 = t.clientX < 28 ? t.clientX : -1; y0 = t.clientY; } function up(e) { var t = e.changedTouches[0]; if (x0 >= 0 && t.clientX - x0 > 70 && Math.abs(t.clientY - y0) < 80) goBack(); x0 = -1; }
  function tell() { ['kz:k66', 'kz:changed'].forEach(function (n) { document.dispatchEvent(new CustomEvent(n)); }); }
  function tap(e) {
    var b = e.target.closest('button'); if (!b || b.disabled || (host && host.__out)) return; var a = b.getAttribute('data-a'), sp = b.getAttribute('data-tree'), h = b.getAttribute('data-hab');
    if (a === 'back') { post({ type: 'tick' }); return goBack(); }
    if (a === 'open') return openBucket(b);
    if (a === 'trees' || a === 'focus' || a === 'odds') { post({ type: 'tick' }); return show(a, 1); }
    if (a === 'new') { close(); setTimeout(function () { var o = document.querySelector('.kze [data-k66-open]'); if (o) o.click(); }, 320); return; }
    if (h) { post({ type: 'tick' }); pickId = h; return show('sure', 1); }
    if (sp) { if (K.water.changeTree(sp)) { post({ type: 'haptic', n: 2 }); show('', -1); tell(); } return; }
    if (a === 'sure') { b.disabled = true; if (K.water.changeFocus(pickId)) { post({ type: 'haptic', n: 2 }); show('', -1); var v = $('.v'); if (v) v.scrollTop = 0; tell(); } else show(''); }
  }
  document.addEventListener('keydown', function (e) { if (host && !drop && e.key === 'Escape') { e.stopPropagation(); goBack(); } }, true);
  document.addEventListener('kz:water', refresh); window.addEventListener('pagehide', function () { if (host) { host.remove(); host = root = null; } });
  K.openFocus = open;

  // ---------- opening the bucket ----------
  // The rules save the tree before this draws anything, so closing the app halfway never changes the answer.
  var drop = null;
  var DCSS = ':host{all:initial;position:fixed;inset:0;z-index:2147482500;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;text-align:center;-webkit-text-size-adjust:inherit}*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}' +
    '.w{position:absolute;inset:0;overflow-y:auto;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 20px) 24px calc(env(safe-area-inset-bottom) + 24px)}' +
    '.s{position:relative;width:300px;max-width:100%;height:262px;flex:none}.s img{position:absolute;left:0;bottom:0;width:100%;height:262px;object-fit:contain;transform-origin:50% 96%}.g{position:absolute;left:50%;top:46%;width:300px;height:300px;margin:-150px;border-radius:50%;background:radial-gradient(circle,rgba(235,192,85,.95),rgba(235,192,85,.3) 38%,rgba(235,192,85,0) 70%)}.c{position:absolute;left:50%;bottom:31px;width:40px;height:40px;margin-left:-20px;fill:none;stroke:#FFF0C2;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:40}' +
    '.p{display:grid;place-items:center;height:150px}h1{font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-top:18px}.l{font-size:17px;color:rgba(235,235,245,.75);margin-top:6px;line-height:1.4}.t{display:inline-block;margin-top:14px;padding:7px 16px;border-radius:18px;font-size:17px;font-weight:700;color:#EBC055;background:rgba(235,192,85,.14);box-shadow:inset 0 0 0 1px rgba(235,192,85,.42)}' +
    'button{font:inherit;border:0;cursor:pointer;width:100%;max-width:345px;min-height:52px;margin-top:30px;border-radius:18px;font-size:17px;font-weight:700;color:#FFF7E0;background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26));box-shadow:inset 0 0 0 1px rgba(255,222,140,.65),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4)}button:active{opacity:.7}button:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '.wh{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 16px) 0 calc(env(safe-area-inset-bottom) + 20px)}.wb{position:relative;width:100%;height:400px;margin:-75px 0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(90deg,transparent,#000 16%,#000 84%,transparent)}.wr{position:absolute;left:50%;top:75px;height:250px;display:flex;will-change:transform}' +
    '.ti{position:relative;flex:none;width:150px;height:250px;transform:scale(.74);opacity:.6}.ti::before{content:"";position:absolute;left:50%;top:50%;width:230px;height:230px;margin:-115px;border-radius:50%;background:radial-gradient(circle,var(--c),transparent 66%);opacity:.34;transition:opacity .4s}.ti::after{content:"";position:absolute;left:50%;bottom:34px;width:58px;height:4px;margin-left:-29px;border-radius:2px;background:var(--c)}.ti img{position:absolute;left:0;top:56px;width:150px;height:131px;object-fit:contain}' +
    '.wh.hit .ti{transition:transform .45s cubic-bezier(.3,1.3,.5,1),opacity .35s}.wh.hit .ti:not(.me){opacity:0!important}.wh.hit .me{transform:scale(1.3)!important;opacity:1!important}.wh.hit .me::before{opacity:.8}' +
    '.wp{position:absolute;left:50%;width:20px;height:13px;margin-left:-10px;fill:#fff;filter:drop-shadow(0 2px 4px rgba(0,0,0,.7));transition:opacity .3s}.wx{position:relative;display:flow-root;width:100%;flex:none}.wx .wp.u{top:-12px}.wx .wp.d{bottom:-12px;transform:rotate(180deg)}.wh.hit .wp{opacity:0}' +
    '.wn{font-size:34px;font-weight:800;letter-spacing:-.02em;margin-top:38px;line-height:1.15;color:var(--rc)}.wo{display:flex;flex-wrap:wrap;justify-content:center;gap:9px 16px;margin:22px 20px 0;max-width:330px;font-size:15px;font-weight:500;color:rgba(235,235,245,.75)}.wo span{display:inline-flex;align-items:center;gap:7px;white-space:nowrap}.wo i{width:9px;height:9px;border-radius:50%}@media (max-height:600px){.wn{font-size:26px;margin-top:24px}.wo{margin-top:12px}}';
  // Dec 22 · the founder: "I want the spinning to look more like PackDraw". A strip of trees slides past the middle, ticks, slows down and stops.
  // The rules already picked the tree. The others in the strip are drawn with the real chances, so nothing is staged.
  var RC = ['#A9B4C6', '#3DD27A', '#3FA9FF', '#A873FF', '#FFC94A'], TW = 150, WIN = 44;
  function anyTree(not) { var lv = K.water.settings.levels, x, i, sp, n = 0; do { x = Math.random() * 100; i = 0; while (i < lv.length - 1 && x >= lv[i].odds) { x -= lv[i].odds; i++; } sp = lv[i].trees[Math.floor(Math.random() * lv[i].trees.length)]; } while (sp === not && n++ < 4); return { i: i, sp: sp }; }
  var ac = null;
  function click(v) {   // one short wooden tick, only when the app's sounds are on
    if (!K.get('sound', 1)) return; try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = ac || K._ac || (K._ac = new C()); if (ac.state === 'suspended') ac.resume(); var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(420, t + .025); g.gain.setValueAtTime(.05 + .05 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .045); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .05); } catch (e) {}
  }
  function spin(R, lvl, live, then, sp) {   // live() says whether it should still be running
    var L = [], k, T = 5800, lv = K.water.settings.levels, E = function (t) { return 1 - Math.pow(1 - t, 3); }, d = document.createElement('div'), off = (Math.random() - .5) * TW * .66;
    for (k = 0; k < WIN + 4; k++) L.push(k === WIN ? { i: lvl, sp: sp } : anyTree(k === WIN + 1 ? sp : k ? L[k - 1].sp : ''));
    d.className = 'wh'; d.style.setProperty('--rc', RC[L[1].i]); var P = '<path d="M10 13L.8 1.600A1 1 0 0 1 1.600 0h16.800a1 1 0 0 1 .8 1.600z"/></svg>';
    d.innerHTML = '<div class="wx"><div class="wb"><div class="wr">' + L.map(function (x, j) { return '<div class="ti' + (j === WIN ? ' me' : '') + '" data-l="' + x.i + '" style="--c:' + RC[x.i] + '"><img src="' + window.KZOAK.img(66, x.sp, j !== WIN) + '" alt="" decoding="async"></div>'; }).join('') + '</div></div><svg class="wp u" viewBox="0 0 20 13" aria-hidden="true">' + P + '<svg class="wp d" viewBox="0 0 20 13" aria-hidden="true">' + P + '</div><p class="wn">' + lv[L[1].i].name + '</p><div class="wo">' + lv.map(function (l, j) { return '<span><i style="background:' + RC[j] + '"></i>' + l.name + ' ' + l.odds + '%</span>'; }).join('') + '</div>';
    R.querySelector('.w').appendChild(d); var q = function (s) { return d.querySelector(s); }, tl = d.querySelectorAll('.ti'), X = function (c) { return 'translate3d(' + (-c).toFixed(2) + 'px,0,0)'; }, from = TW * 1.5, end = TW * (WIN + .5) + off, home = TW * (WIN + .5), ks = [], j, lit = [];
    for (j = 0; j <= 120; j++) ks.push({ transform: X(from + (end - from) * E(j / 120)) });
    // the closer to the middle, the bigger and brighter
    function focus(c) { var a = Math.max(0, Math.floor(c / TW) - 2), b = Math.min(tl.length - 1, a + 4), n; lit.forEach(function (x) { if (x < a || x > b) { tl[x].style.transform = ''; tl[x].style.opacity = ''; } }); lit = []; for (n = a; n <= b; n++) { var u = Math.max(0, 1 - Math.abs((n + .5) * TW - c) / (TW * 1.05)); u = u * u * (3 - 2 * u); tl[n].style.transform = 'scale(' + (.74 + .44 * u).toFixed(3) + ')'; tl[n].style.opacity = (.6 + .4 * u).toFixed(3); lit.push(n); } }
    focus(from); d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out', fill: 'backwards' }); var an = q('.wr').animate(ks, { duration: T, delay: 320, easing: 'linear', fill: 'both' }), last = 1, at = 0, cur = -1;
    function land() {
      if (!live()) return; d.classList.add('hit'); post({ type: 'land' }); q('.wn').animate([{ transform: 'none' }, { transform: 'scale(1.16)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.4,.5,1)' });
      setTimeout(function () { if (!live()) return; d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'ease-in', fill: 'both' }); then(); setTimeout(function () { d.remove(); }, 240); }, 950);
    }
    (function step() {
      if (!live() || !d.isConnected) return; var t = Math.max(0, Math.min(1, ((an.currentTime || 0) - 320) / T)), c = from + (end - from) * E(t), n = Math.floor(c / TW);
      focus(c); if (L[n].i !== cur) { cur = L[n].i; q('.wn').textContent = lv[cur].name; d.style.setProperty('--rc', RC[cur]); }
      if (n !== last) { last = n; var now = performance.now(); if (now - at > 48) { at = now; post({ type: 'pick' }); click(t); window.__kzTicks = (window.__kzTicks || 0) + 1; } }
      if (t < 1) return requestAnimationFrame(step);
      // stopped a little off center: one soft slide to the middle
      var s2 = q('.wr').animate([{ transform: X(end) }, { transform: X(home) }], { duration: 380, delay: 160, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both' }); s2.onfinish = function () { focus(home); land(); };
      (function f2() { if (s2.playState === 'finished' || !live() || !d.isConnected) return; var v = Math.max(0, Math.min(1, ((s2.currentTime || 0) - 160) / 380)); v = v * v * (3 - 2 * v); focus(end + (home - end) * v); requestAnimationFrame(f2); })();
    })();
    return d;
  }
  function openBucket(src) {
    if (drop || !K.water) return; var r = K.water.open(); if (!r) return;
    var h = drop = document.createElement('div'), sp = r.sp, L = sp && K.water.level(sp), nm = sp && K.water.name(sp), i = L ? K.water.settings.levels.indexOf(L) : 0, still = calm() || !h.animate, runs = [], done = false, t0 = Date.now();
    h.id = 'kzdrop'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', sp ? 'A new tree' : 'Your watering can'); var R = h.attachShadow({ mode: 'open' });
    var size = .62 + i * .17, tag = r.isNew ? 'New' : 'x' + (r.count || 1);   // rarer trees get a bigger glow, nothing else changes
    R.innerHTML = '<style>' + DCSS + '</style><div class="w">' + (sp ? '<div class="s"><i class="g" style="background:radial-gradient(circle,' + RC[i] + ',transparent 68%);transform:scale(' + size + ');opacity:' + (.3 + i * .09).toFixed(2) + '"></i><img class="a" src="' + window.KZOAK.img(0, sp) + '" alt=""><svg class="c" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 6l-3 7 6 5-5 6 4 8"/></svg><img class="b" src="' + window.KZOAK.img(66, sp) + '" alt=""></div><div class="x" role="status"><h1>' + esc(nm) + '</h1><p class="l">' + L.name + '</p><span class="t">' + tag + '</span></div>'
      : '<div class="p">' + window.KZPAIL(100, 110) + '</div><div class="x" role="status"><h1>No tree this time.</h1><p class="l">' + within(r.sureWithin) + '</p></div>') + '<button type="button">Done</button></div>';
    document.body.appendChild(h); post({ type: 'pageScroll', on: false });
    var q = function (s) { return R.querySelector(s); }, an = function (s, k, d, w, e) { var x = q(s).animate(k, { duration: d, delay: w || 0, easing: e || 'ease-out', fill: 'both' }); runs.push(x); return x; }, buzzed = 0, buzz = function () { if (!buzzed) { buzzed = 1; post({ type: 'haptic', n: sp ? 2 : 1 }); } };
    var end = function () { if (done) return; done = true; var wd = R.querySelector('.wh'); if (wd) wd.remove(); if (sp) hide(false); runs.forEach(function (x) { try { x.finish(); } catch (e) {} }); if (sp) { if (q('.a')) q('.a').remove(); if (q('.c')) q('.c').remove(); } else { var w = q('.kz-pw'); w.style.transition = 'none'; w.style.transform = 'translateY(21px)'; } buzz(); };
    var bt = q('button'); bt.focus({ preventScroll: true });
    if (still) end();
    else {
      an('.w', [{ opacity: 0 }, { opacity: 1 }], 220); var go = function () {
        if (done || drop !== h) return;
        if (sp) {
          q('.a').remove(); q('.c').remove();
          an('.g', [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(' + size + ')', opacity: (.3 + i * .09).toFixed(2) }], 600, 0, 'cubic-bezier(.2,.8,.3,1)'); an('.b', [{ transform: 'scale(.65)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], 620, 0, 'cubic-bezier(.2,.9,.25,1)');
          an('.x', [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 320, 380); setTimeout(buzz, 200);
        } else { q('.kz-pw').style.transitionDuration = '.6s'; setTimeout(function () { if (!done) q('.kz-pw').style.transform = 'translateY(21px)'; }, 260); an('.x', [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 320, 620); setTimeout(buzz, 620); }
        an('button', [{ opacity: 0 }, { opacity: 1 }], 300, sp ? 560 : 850).onfinish = end;
      };
      if (sp) { ['.x', 'button', '.b', '.g'].forEach(function (s) { q(s).style.opacity = '0'; }); var im = q('.b'), wait = setTimeout(ready, 600); im.decode ? im.decode().then(ready, ready) : ready(); } else go();
    }
    function hide(on) { ['.s', '.x', 'button'].forEach(function (s) { q(s).style.visibility = on ? 'hidden' : ''; }); }
    function ready() { clearTimeout(wait); if (h.__go) return; h.__go = 1; ['.x', 'button', '.b'].forEach(function (s) { q(s).style.opacity = ''; }); if (q('.g')) q('.g').style.opacity = (.3 + i * .09).toFixed(2); hide(true); spin(R, i, function () { return !done && drop === h; }, function () { hide(false); go(); }, sp); }
    var shut = function () { K.water.close(r.id); drop = null; if (!host) post({ type: 'pageScroll', on: true }); var fin = function () { h.remove(); document.dispatchEvent(new CustomEvent('kz:water')); if (src && src.isConnected) try { src.focus({ preventScroll: true }); } catch (e) {} }; if (still) fin(); else { h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: 'both' }); setTimeout(fin, 180); } };
    R.addEventListener('click', function (e) { if (!done) { if (Date.now() - t0 > 150) { if (h.__go !== 1 && sp && !still) ready(); end(); } return; } if (e.target.closest('button')) shut(); });
    h.__shut = function () { if (!done) end(); else shut(); };
  }
  K.openBucket = openBucket;

  // ---------- "You got a tree drop" ----------
  // Once per drop, after the rain, never over another window. Later leaves the bucket glowing where it always waits.
  var ask = null, askT = 0, said = '';
  function clear() { return !document.hidden && !drop && !host && !ask && !document.querySelector('.kztour, .kzw, .kzvn, .kz-qcard, .kzlm, .kzr6d, .kzsw-back, [role="dialog"][aria-modal="true"]:not([hidden])'); }
  function soon(ms) { clearTimeout(askT); askT = setTimeout(look, ms); }
  function look() {
    var W = K.water, s; if (!W || !W.state || !document.getElementById('kzt2') && !document.getElementById('kzgrow')) return; if (document.getElementById('kzgrow')) return;
    var wet = Date.now() - (window.__kzRainAt || 0); if (wet < 2300) return soon(2350 - wet);
    try { s = W.state(); } catch (e) { return; } var r = s.ready[0], seen = K.get('dropseen', '');
    if (!r) { var n = s.none; if (n && n.day === W.today() && K.get('dropnone', '') !== n.id) { if (!clear()) return soon(1200); K.set('dropnone', n.id); if (K.toast) K.toast('Your watering can is full, but no tree this time.'); } return; }
    if (r.id === seen || r.given) return; if (!clear()) return soon(1200); K.set('dropseen', r.id); pop(r);
  }
  function pop(r) {
    var h = ask = document.createElement('div'); h.id = 'kzgot'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-modal', 'true'); h.setAttribute('aria-label', 'You got a tree drop'); var R = h.attachShadow({ mode: 'open' });
    R.innerHTML = '<style>:host{all:initial;position:fixed;inset:0;z-index:2147482400;display:grid;place-items:center;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;text-align:center;-webkit-text-size-adjust:inherit}*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}.b{position:absolute;inset:0;background:rgba(0,0,0,.62)}.c{position:relative;width:min(300px,calc(100vw - 48px));padding:26px 20px 12px;border-radius:30px;background:linear-gradient(165deg,rgba(58,58,64,.97),rgba(24,24,27,.98));box-shadow:inset 0 0 0 1px rgba(255,255,255,.13),0 24px 60px rgba(0,0,0,.6)}' +
      '.i{position:relative;display:grid;place-items:center;height:96px}.i::before{content:"";position:absolute;width:170px;height:170px;border-radius:50%;background:radial-gradient(circle,rgba(63,169,255,.42),rgba(63,169,255,0) 68%)}.i>*{position:relative}h1{font-size:22px;font-weight:700;letter-spacing:-.01em;line-height:1.2;margin-top:14px}p{font-size:16px;line-height:1.35;color:rgba(235,235,245,.7);margin-top:6px}button{font:inherit;display:block;width:100%;border:0;cursor:pointer;background:none;color:rgba(235,235,245,.7);min-height:48px;font-size:17px;font-weight:500}.go{margin-top:20px;min-height:52px;border-radius:18px;font-weight:600;' + (window.KZGOLD || '') + '}button:active{opacity:.7}button:focus-visible{outline:2px solid #fff;outline-offset:2px}</style>' +
      '<div class="b"></div><div class="c"><div class="i">' + (r.kind === 'surprise' ? window.KZSEED(64) : window.KZPAIL(100, 84)) + '</div><h1>You got a tree drop</h1><p>Spin to see which tree it is.</p><button type="button" class="go">Spin</button><button type="button" class="no">Later</button></div>';
    document.body.appendChild(h); post({ type: 'pageScroll', on: false }); post({ type: 'land' }); var keep = setInterval(function () { window.__kzRainAt = Date.now() - 1500; }, 400);   // Day complete waits
    if (!calm() && h.animate) { R.querySelector('.b').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220 }); R.querySelector('.c').animate([{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'scale(1.03)', offset: .65 }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'ease-out' }); }
    R.querySelector('.go').focus({ preventScroll: true });
    var off = function (go) { if (ask !== h) return; ask = null; clearInterval(keep); if (go) { h.remove(); var b = document.querySelector('.kze-open'); openBucket(b); hold(); return; } post({ type: 'pageScroll', on: true }); if (h.animate && !calm()) h.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' }); setTimeout(function () { h.remove(); }, 160); };
    h.__shut = function () { off(false); }; R.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) off(b.classList.contains('go')); else if (e.target.classList.contains('b')) off(false); });
  }
  function hold() { if (!drop) return; window.__kzRainAt = Date.now() - 1500; setTimeout(hold, 400); }
  document.addEventListener('kz:water', function () { soon(500); }); addEventListener('load', function () { soon(1800); }); document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(1500); });
  document.addEventListener('keydown', function (e) { if (ask && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); ask.__shut(); } }, true);
  document.addEventListener('keydown', function (e) { if (drop && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); drop.__shut(); } }, true);
})();
