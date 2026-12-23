/* ==== kzq-1028.js ==== */
;try {
/* Oct 28 · replaces kzq-1024c.js: check-off taps skip the click re-scan (smoothness).
   Oct 24 · One pop-up at a time (bug fix). On launch the quote card, an unlock reveal, a streak milestone and the tree
   welcome could all open together and pile on top of each other (the quote card covered the unlock's buttons).
   This keeps the first one that opened in front and holds the others back (hidden, untouchable) until it closes,
   then shows the next. It never opens or closes anything itself. */
(function () {
  if (window.__kzq) return; window.__kzq = 1;
  var SEL = '.kz-qcard, .kz-reveal, .kz-qmodal, .kz-p3, .kz-p4, .kzc-over, .kz-twelcome, .kz66-over', order = [], obs = [], tick = 0, raf = 0;
  var open = function (e) { // our own hold (visibility) is ignored here on purpose
    if (!e.isConnected || e.hidden || e.classList.contains('out')) return false;
    return getComputedStyle(e).display !== 'none';
  };
  function scan() {
    raf = 0;
    var now = Array.prototype.filter.call(document.querySelectorAll(SEL), open);
    order = order.filter(function (e) { return now.indexOf(e) > -1; });
    now.forEach(function (e) { if (order.indexOf(e) < 0) order.push(e); });
    order.forEach(function (e, i) { if (i) e.setAttribute('data-kzq-wait', ''); else e.removeAttribute('data-kzq-wait'); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-kzq-wait]'), function (e) { if (order.indexOf(e) < 1) e.removeAttribute('data-kzq-wait'); });
    if (order.length) document.body.classList.add('kz-noscroll'); // a closing pop-up unlocks scrolling even when another is still up
    watch();
    if (order.length > 1 && !tick) tick = setInterval(function () { soon(); if (order.length < 2) { clearInterval(tick); tick = 0; } }, 400);
  }
  function soon() { if (!raf) raf = requestAnimationFrame(scan); }
  function watch() {
    Array.prototype.forEach.call(document.querySelectorAll(SEL), function (e) {
      if (e.__kzq) return; e.__kzq = 1;
      var m = new MutationObserver(soon); m.observe(e, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] }); obs.push(m);
    });
  }
  function start() {
    // Oct 28: only a pop-up coming or going re-scans (the falling leaves and toasts added to the page did it on every check-off)
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var L = [ms[i].addedNodes, ms[i].removedNodes];
        for (var j = 0; j < 2; j++) for (var k = 0; k < L[j].length; k++) { var n = L[j][k]; if (n.nodeType === 1 && (n.matches(SEL) || (n.firstElementChild && n.querySelector(SEL)))) { soon(); return; } }
      }
    }).observe(document.body, { childList: true });
    document.addEventListener('click', function (e) {
      // Oct 28 (smoothness): a check-off tap doesn't re-scan (a pop-up it opens is a new element, which the body watcher
      // already sees); re-scanning meant two style recalcs in the middle of the check-off animation
      var t = e.target; if (t && t.closest && t.closest('.kz-check, .kzq-chk, [data-kzq-pid], [data-tdo], .kz-pcheck, [data-k66="check"]')) return;
      setTimeout(soon, 0); setTimeout(soon, 260);
    }, true);
    soon(); // first check on the next frame, so it never forces an extra layout while the page is still loading
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztoday-1024e.js ==== */
;try {
/* Oct 24 · Today, option A "Grove on top" (the founder). The Grove replaced the single tree, so Today shows the grove:
   - a "Your grove" card under the title: every goal's own tree, watered (checked off today) or thirsty; tap → Grove tab
   - "N of M trees watered" + bar
   - each goal row gets its tree as a thumbnail
   - the old single-tree card (sky picture, water, "grew today"), the "Your trees" strip and the visitors are hidden
   - Quote of the day / Today's question move to the bottom
   Nothing is deleted from the page: old parts are hidden only after this has built (html.kz-tA), so if anything here
   fails, Today stays exactly as it was. Header (every page): the streak replaces water, the visitor feed button goes.
   Styles: kztoday-1024e.css */
(function () {
  var K = window.KZ; if (!K || K.__kztA) return; K.__kztA = 1;
  var de = document.documentElement;
  de.classList.add('kz-hA'); // header: streak instead of water, no visitor feed (CSS)
  var page = document.getElementById('kz-today-s1'); if (!page) return;
  if (!K.grow || !K.groveImg) return; // needs the Grove
  var esc = K.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var hero, prog, sig = '', raf = 0;
  var tk = function () { return K.key(K.today()); };
  var src = function (w) { return K.groveImg(w.sp, w.key); };
  var h = function (w, box) { return Math.round(box * (0.34 + 0.66 * w.scale)); };

  function data() {
    var gs = (K.goals ? K.goals() : []) || [], k = tk();
    return gs.map(function (g) { var w = K.grow(g.id); return { g: g, w: w, done: !!(K.isDone && K.isDone(g.id, k)) }; });
  }
  function paint() {
    raf = 0;
    var L = data(), s = JSON.stringify(L.map(function (x) { return [x.g.id, x.g.name, x.w.day, x.w.key, x.w.sp, x.done]; }));
    if (s !== sig) {
      sig = s;
      if (!L.length) { hero.hidden = true; prog.hidden = true; }
      else {
        hero.hidden = false; prog.hidden = false;
        var many = L.length > 4;
        hero.innerHTML = '<span class="kzt-hh"><span>Your grove</span><b>Open ›</b></span><span class="kzt-ground" aria-hidden="true"></span>' +
          '<span class="kzt-row' + (many ? ' many' : '') + '">' + L.map(function (x) {
            return '<span class="kzt-tree' + (x.done ? ' on' : '') + '"><span class="kzt-art"><img src="' + src(x.w) + '" alt="" style="height:' + h(x.w, 104) + 'px" decoding="async"></span>' +
              '<b>' + esc(x.g.name) + '</b><em>Day ' + x.w.day + ' · ' + (x.done ? 'Watered' : 'Thirsty') + '</em></span>';
          }).join('') + '</span>';
        hero.setAttribute('aria-label', 'Your grove: ' + L.map(function (x) { return x.g.name + ', day ' + x.w.day + ', ' + (x.done ? 'watered today' : 'not checked off yet'); }).join('; ') + '. Open the Grove.');
        var n = L.filter(function (x) { return x.done; }).length, left = L.length - n;
        prog.innerHTML = '<span class="kzt-pl"><b>' + n + ' of ' + L.length + (L.length === 1 ? ' tree' : ' trees') + ' watered</b><em>' + (left ? left + ' left' : 'All done today') + '</em></span>' +
          '<span class="kzt-bar" role="progressbar" aria-label="Trees watered today" aria-valuemin="0" aria-valuemax="' + L.length + '" aria-valuenow="' + n + '"><i style="width:' + Math.round(100 * n / L.length) + '%"></i></span>';
        prog.classList.toggle('all', !left);
      }
    }
    thumbs(L);
  }
  // each goal row on Today gets its own tree
  function thumbs(L) {
    var by = {}; L.forEach(function (x) { by[x.g.id] = x; });
    Array.prototype.forEach.call(page.querySelectorAll('.kz-goal[data-goal]'), function (row) {
      var x = by[row.getAttribute('data-goal')]; if (!x) return;
      var u = src(x.w), t = row.querySelector(':scope > .kzt-th');
      if (t && t.dataset.u === u) return;
      if (!t) { t = document.createElement('span'); t.className = 'kzt-th'; t.setAttribute('aria-hidden', 'true'); var body = row.querySelector(':scope > .kz-gbody'); row.insertBefore(t, body || row.firstChild); }
      row.classList.add('kzt-has'); t.dataset.u = u; t.innerHTML = '<img src="' + u + '" alt="" style="height:' + h(x.w, 40) + 'px" decoding="async">';
    });
  }
  function soon() { if (!raf) raf = requestAnimationFrame(paint); }

  function setup() {
    var title = page.querySelector('.kzp-title'), groups = page.querySelector('.kz-tgroups'); if (!title || !groups) return;
    hero = document.createElement('a'); hero.className = 'kzt-hero'; hero.href = '/pages/profile';
    prog = document.createElement('div'); prog.className = 'kzt-prog';
    var daily = page.querySelector('.kz-dailyrow');
    title.parentNode.insertBefore(hero, title.nextSibling); title.parentNode.insertBefore(prog, hero.nextSibling);
    try { paint(); } catch (e) { hero.remove(); prog.remove(); return; }
    // Quote of the day / Today's question: to the bottom, under the lists
    if (daily) { var man = page.querySelector('.kz-manage'); if (man && man.parentNode) man.parentNode.insertBefore(daily, man); else groups.parentNode.insertBefore(daily, groups.nextSibling); daily.classList.add('kzt-dailylow'); }
    de.classList.add('kz-tA');
    new MutationObserver(soon).observe(groups, { childList: true, subtree: true });
    ['kz:step', 'kz:changed', 'kz:goals', 'kz:sync'].forEach(function (ev) { document.addEventListener(ev, soon); });
    window.addEventListener('pageshow', soon);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { sig = ''; soon(); } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kz66-1102.js ==== */
;try {
/* Nov 2 · replaces kz66-1030.js. the founder: "make it so you get a shield when you hit a checkpoint, make those in cahoots with each other". Shields now come from the checkpoints on the climb: reaching one (check-off 7, 11, 22, 33, 44, 55) earns one (still hold 2), instead of every 7 check-offs. */
/* Oct 30 · replaces kz66-1029b.js. A Kaizen 66 habit that only runs on some days (Weekdays, picked days; kzdays-1030) skips
   its off days: they're logged 'o', never a miss, never spend a shield, and don't break "in a row". "Day 66 lands on" counts
   only the habit's days. Checking it off on an off day still counts as a check-off. */
/* Oct 29 b · replaces kz66-1029.js: the Today invite said "66 days in a row", which the pause-not-reset rule no longer means. */
/* Oct 29 · Kaizen 66, "pause, not reset" (the founder: "it shouldn't reset"). Replaces kz66-1024f.js.
   One goal, 66 check-offs. A missed day doesn't count and the run waits: you're still on the same Day N tomorrow.
   You finish on your 66th check-off. Shields (one per 7 check-offs, hold 2) are a bonus: a shield covers a miss so your
   in-a-row streak keeps going; it doesn't add a day. A run only ends by finishing, switching goals or "End this run".
   This matches "Why 66 days?": missing a day didn't undo anyone's progress (Lally et al. 2010).
   Same data as before: kz_k66 = { run: {goal, start} | null, runs: [{goal, start, end, days, shields, won}], seen, off }.
   Runs that ended under the old rule stay in history as they were. evalRun adds: miss (days missed), streak (in a row now),
   best (best in a row this run), log[k] = 'c' | 's' | 'm'; end66 is the earliest finish if you don't miss again.
   Styles: kz66-1024f.css + kz66-1029.css */
(function () {
  var K = window.KZ; if (!K || K.__k66) return; K.__k66 = 1;
  var LEN = 66, CAMPS = [7, 11, 22, 33, 44, 55], MAXSH = 2;
  var esc = K.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var buzz = function (n) { post({ type: 'haptic', n: n || 1 }); };
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var D = function (k) { return new Date(k + 'T00:00:00'); };
  var fmt = function (k) { var d = D(k); return MON[d.getMonth()] + ' ' + d.getDate(); };
  var fmtLong = function (k) { var d = D(k); return DAYS[d.getDay()] + ', ' + MON[d.getMonth()] + ' ' + d.getDate(); };
  var tk = function () { return K.key(K.today()); };
  var plus = function (k, n) { return K.key(K.addDays(D(k), n)); };

  function store() { var s = K.get('k66', null); if (!s || typeof s !== 'object') s = {}; s.runs = s.runs || []; s.seen = s.seen || {}; if (!('run' in s)) s.run = null; return s; }
  function save(s) { K.set('k66', s); try { document.dispatchEvent(new CustomEvent('kz:k66')); } catch (e) {} }
  function goal(id) { var gs = (K.goals ? K.goals() : []) || []; for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i]; return null; }
  function done(id, k) { return !!(K.isDone && K.isDone(id, k)); }
  function tree(id) { try { var w = K.grow(id); return { src: K.groveImg(w.sp, w.key), species: w.species, day: w.day, scale: w.scale }; } catch (e) { return null; } }

  // Walk the run day by day. Today is never a miss until it's over. A miss never ends the run.
  function evalRun(r) {
    var t = tk(), out = { goal: r.goal, start: r.start, end66: plus(r.start, LEN - 1), covered: 0, sh: 0, used: 0, miss: 0, streak: 0, best: 0, log: {}, state: 'live' };
    if (r.start > t) { out.state = 'pending'; out.day = 0; return out; }
    var k = r.start, since = 0, guard = 0, G = goal(r.goal), off = function (d) { try { return !!(G && K.offDay && K.offDay(G, d)); } catch (e) { return false; } };
    var earn = function () {};   // Dec 6 · the founder: shields removed. A miss is just a miss (it never ended the run anyway)   // out.covered already counts this check-off
    while (k < t && guard++ < 5000) {
      if (done(r.goal, k)) { out.covered++; out.streak++; out.log[k] = 'c'; earn(); }
      else if (off(k)) { out.log[k] = 'o'; }
      else if (out.sh > 0) { out.sh--; out.used++; out.log[k] = 's'; }
      else { out.miss++; out.streak = 0; out.log[k] = 'm'; }
      if (out.streak > out.best) out.best = out.streak;
      if (out.covered >= LEN) { out.state = 'won'; out.end = k; return out; }
      k = plus(k, 1);
    }
    out.todayDone = done(r.goal, t);
    if (out.todayDone) { out.covered++; out.streak++; out.log[t] = 'c'; earn(); if (out.streak > out.best) out.best = out.streak; if (out.covered >= LEN) { out.state = 'won'; out.end = t; return out; } }
    out.day = out.todayDone ? out.covered : out.covered + 1;
    var need = LEN - out.covered, dd = out.todayDone ? plus(t, 1) : t, g2 = 0; out.end66 = dd;
    while (need > 0 && g2++ < 2000) { if (!off(dd)) { need--; out.end66 = dd; } dd = plus(dd, 1); }
    return out;
  }

  // The run's state can change only by a new day or a check-off: settle it (end or win) and queue the one-time moment.
  function settle() {
    var s = store();
    if (!s.run) return null;
    if (!goal(s.run.goal)) { s.runs.push({ goal: s.run.goal, start: s.run.start, end: tk(), days: 0, removed: 1 }); s.run = null; save(s); return null; }
    var e = evalRun(s.run);
    if (e.state === 'won') {
      var w = { goal: s.run.goal, start: s.run.start, end: e.end, days: LEN, shields: e.used, won: 1 };
      s.runs.push(w); s.run = null; s.pending = { kind: 'won', rec: w }; save(s); return null;
    }
    return e;
  }
  function startFor(id) { return tk(); }   // Dec 9 · runs start today; today's check-in is Day 1
  // Dec 11 · the founder: only a habit or a quit can be the Focus Habit, not a goal
  function ok66(g) { return !!(g && (g.quit || g.kind === 'quit' || g.kind === 'daily')); }
  function start(id) {
    var s = store(); if (s.run || !ok66(goal(id))) return;
    if (K.water && !K.water.canStart()) { if (K.toast) K.toast('Fill your watering can to get a tree.'); return; }
    s.run = { goal: id, start: startFor(id) }; s.pending = null; save(s); buzz(2);
    if (K.track) try { K.track('kz_k66_start', { today: s.run.start === tk() }); } catch (e) {}
    paintAll();
  }
  function giveUp() { var s = store(); if (!s.run) return; var e = evalRun(s.run); s.runs.push({ goal: s.run.goal, start: s.run.start, end: tk(), days: e.covered || 0, shields: e.used || 0, won: 0, quit: 1 }); s.run = null; save(s); paintAll(); }
  K.k66 = { state: function () { var s = store(); return { run: s.run ? evalRun(s.run) : null, runs: s.runs }; }, start: start };

  // ---------- full-screen layers (start sheet, the run ending, Day 66) ----------
  var layer = null;
  function open(html, cls) {
    close(true);
    layer = document.createElement('div'); layer.className = 'kz66-over ' + cls; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true');
    layer.innerHTML = '<div class="kz66-in">' + html + '</div>';
    document.body.appendChild(layer); document.body.classList.add('kz-noscroll'); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (layer) layer.classList.add('on'); }); });
    var f = layer.querySelector('[data-k66-focus]') || layer.querySelector('button'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
  function close(now) {
    if (!layer) return; var l = layer; layer = null; l.classList.remove('on'); l.classList.add('out');
    document.body.classList.remove('kz-noscroll'); setTimeout(function () { post({ type: 'pageScroll', on: true }); }, 200);
    setTimeout(function () { l.remove(); }, now ? 0 : 260);
  }
  var X = '<button type="button" class="kz66-x" data-k66="close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  var SHIELD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 2.8v5.8c0 4.8-3.2 8.9-7.5 10.4-4.3-1.5-7.5-5.6-7.5-10.4V5.3z"/></svg>';
  var pick = null;
  function sheet(pre) {
    var gs = ((K.goals ? K.goals() : []) || []).filter(ok66);
    if (!gs.length) { if (window.KZnotice) window.KZnotice('Add a habit or a quit first', 'The Focus Habit is for something you do every day. Make a habit or a quit, then start it here.'); return; }
    var okId = function (id) { return id && gs.some(function (g) { return g.id === id; }); };
    pick = okId(pre) ? pre : (okId(pick) ? pick : gs[0].id);
    var rows = gs.map(function (g) { var t = tree(g.id);
      return '<button type="button" class="kz66-g' + (g.id === pick ? ' sel' : '') + '" data-k66-pick="' + esc(g.id) + '" aria-pressed="' + (g.id === pick) + '"><span class="kz66-gt">' + (t ? '<img src="' + t.src + '" alt="">' : '') + '</span><b>' + esc(g.name) + '</b><i aria-hidden="true"></i></button>'; }).join('');
    var st = startFor(pick), today = st === tk();
    open(X + '<div class="kz66-hd"><span class="kz66-num" aria-hidden="true">66</span><h2>Kaizen 66</h2><p>One goal. 66 check-offs.<br>Miss a day and the run waits for you.</p></div>' +
      '<p class="kz66-cap">Pick your goal</p><div class="kz66-list">' + rows + '</div>' +
      '<p class="kz66-cap">The rules</p><ul class="kz66-rules">' +
      '<li><i class="c" aria-hidden="true"></i><span>Check it off every day you can. Your 66th check-off finishes it.</span></li>' +
      '<li><i class="t" aria-hidden="true"></i><span>Miss a day and that day doesn’t count. Nothing resets: you pick up on the same day.</span></li></ul>' +   /* Dec 21: shields are gone (Dec 6), so their rule is too */
      '<div class="kz66-foot"><button type="button" class="kz66-go" data-k66="start" data-k66-focus>' + startLabel(st) + '</button>' +
      '<p data-k66-end>' + endLabel(st) + '</p></div>', 'kz66-sheet');
  }
  function startLabel(st) { return st === tk() ? (pick && done(pick, tk()) ? 'Start today · Day 1 is done' : 'Start today') : 'Start tomorrow · ' + esc(fmtLong(st).replace(/^(\w{3})\w*/, '$1')); }
  function endLabel(st) { return 'Without a miss, Day 66 lands on ' + esc(fmtLong(plus(st, LEN - 1))); }
  // Oct 24 fix: picking a goal only moves the selection and updates the start/end lines (it used to rebuild the
  // whole screen, which faded it out and back in: the flicker)
  function choose(id) {
    if (!ok66(goal(id))) return;
    if (!layer || !layer.classList.contains('kz66-sheet')) { sheet(id); return; }
    pick = id;
    Array.prototype.forEach.call(layer.querySelectorAll('[data-k66-pick]'), function (b) { var on = b.getAttribute('data-k66-pick') === id; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', String(on)); });
    var st = startFor(id), go = layer.querySelector('[data-k66="start"]'), en = layer.querySelector('[data-k66-end]');
    if (go) go.innerHTML = startLabel(st); if (en) en.innerHTML = endLabel(st);
    post({ type: 'tick' });
  }
  function moment() {
    var s = store(), p = s.pending; if (!p || layer) return;
    if (document.querySelector('.kz-qcard, .kz-reveal:not([hidden]), .kz-p3, .kz-p4, .kz-twelcome, #kz-welcome:not([hidden])')) { setTimeout(moment, 1500); return; } // after the other pop-ups
    var r = p.rec, g = goal(r.goal) || { name: 'Your goal' }, t = tree(r.goal);
    var art = '<div class="kz66-art' + (p.kind === 'won' ? ' won' : '') + '"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="102" class="tr"/><circle cx="110" cy="110" r="102" class="pr" stroke-dasharray="' + (641 * Math.min(1, r.days / LEN)).toFixed(0) + ' 641" transform="rotate(-90 110 110)"/></svg>' +
      '<span class="kz66-scene"><i></i>' + (t ? '<img src="' + t.src + '" alt="">' : '') + '</span>' + (p.kind === 'won' ? '<b class="kz66-pill">66 / 66</b>' : '') + '</div>';
    if (p.kind === 'won') {
      open('<p class="kz66-tag gold">Kaizen 66 · complete</p>' + art + '<h2 class="kz66-h">' + esc(g.name) + '<br>is a habit now.</h2><p class="kz66-p">66 check-offs. Its tree wears a gold badge in your Grove for good.</p>' +
        '<div class="kz66-stats"><span><b>66</b><small>days</small></span><span><b class="bl">' + (r.shields || 0) + '</b><small>' + ((r.shields || 0) === 1 ? 'shield used' : 'shields used') + '</small></span><span><b class="sm">' + esc(fmt(r.start)) + '–' + esc(fmt(r.end)) + '</b><small>' + D(r.end).getFullYear() + '</small></span></div>' +
        '<div class="kz66-foot"><button type="button" class="kz66-alt" data-k66="again" data-k66-focus>Start another Kaizen 66</button></div>', 'kz66-won');
      buzz(2);
    } else {
      var n = r.days || 0, sp = t ? t.species : 'tree';
      open('<p class="kz66-tag">Kaizen 66</p>' + art + '<h2 class="kz66-h">' + (n >= 3 ? n + ' days. That’s real.' : 'This run ended early.') + '</h2>' +
        '<p class="kz66-p">You missed ' + esc(DAYS[D(r.end).getDay()]) + ' with no shield left, so this run ended at Day ' + n + '. Your ' + esc(sp) + ' keeps all its growth.</p>' +
        '<div class="kz66-rows"><span><em>Best run</em><b class="g">' + best() + (best() === 1 ? ' day' : ' days') + '</b></span><span><em>' + esc(g.name) + '</em><b class="ok">' + (t ? 'Day ' + t.day + ' · kept' : 'kept') + '</b></span><span><em>Next run</em><b>first shield after 7 days</b></span></div>' +
        '<div class="kz66-foot"><button type="button" class="kz66-go" data-k66="restart" data-k66-focus>' + (goal(r.goal) && startFor(r.goal) === tk() ? 'Start again today' : 'Start Day 1 tomorrow') + '</button><button type="button" class="kz66-alt q" data-k66="later">Not now</button></div>', 'kz66-break');
    }
    s.pending = null; s.seen[p.kind + ':' + r.goal + ':' + r.start] = tk(); save(s);
  }
  function best() { return store().runs.reduce(function (m, r) { return Math.max(m, r.days || 0); }, 0); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-k66], [data-k66-pick], [data-k66-open]'); if (!b) { if (layer && e.target === layer) close(); return; }
    if (b.hasAttribute('data-k66-open')) { e.preventDefault(); sheet(b.getAttribute('data-k66-open') || null); return; }
    if (b.hasAttribute('data-k66-pick')) { choose(b.getAttribute('data-k66-pick')); return; }
    var a = b.getAttribute('data-k66'), s = store();
    if (a === 'close' || a === 'later') close();
    else if (a === 'start') { if (pick) { close(); start(pick); } }
    else if (a === 'again') { close(); setTimeout(function () { sheet(null); }, 280); }
    else if (a === 'restart') { var last = s.runs[s.runs.length - 1]; close(); if (last && goal(last.goal)) start(last.goal); }
    else if (a === 'check') { var r = s.run, c = r && document.querySelector('.kz-check[data-kz-done="' + (window.CSS && CSS.escape ? CSS.escape(r.goal) : r.goal) + '"]'); if (c) c.click(); else if (r && K.toggleDone && !done(r.goal, tk())) { K.toggleDone(r.goal); document.dispatchEvent(new CustomEvent('kz:changed')); } }
    else if (a === 'hide') { s.off = tk(); save(s); paintAll(); }
    else if (a === 'quit') { if (b.dataset.sure) giveUp(); else { b.dataset.sure = '1'; b.textContent = 'Tap again to end this run'; setTimeout(function () { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'End this run'; } }, 3500); } }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && layer) close(); });

  // ---------- Today: the run card, or a small invite ----------
  function ring(pct, size, sw) { var r = (size - sw) / 2, C = 2 * Math.PI * r; return '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="tr" stroke-width="' + sw + '"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="pr" stroke-width="' + sw + '" stroke-dasharray="' + (C * Math.max(0.01, Math.min(1, pct))).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>'; }
  function leftToday() { var n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); var mins = Math.max(1, Math.round((m - n) / 6e4)); return Math.floor(mins / 60) + ' h ' + (mins % 60) + ' m left today'; }
  function todayCard() {
    var page = document.getElementById('kz-today-s1'); if (!page) return;
    var s = store(), e = s.run ? settle() : null, box = page.querySelector('.kz66-card');
    s = store();
    var gs = (K.goals ? K.goals() : []) || [];
    var html = '', cls = '';
    if (s.run && e) {
      var g = goal(s.run.goal), t = tree(s.run.goal);
      if (e.state === 'pending') {
        cls = 'pend';
        html = '<div class="kz66-top"><span class="kz66-lbl">Kaizen 66</span></div><div class="kz66-mid"><div class="kz66-ring">' + ring(0, 104, 8) + '<span class="kz66-scene sm"><i></i>' + (t ? '<img src="' + t.src + '" alt="">' : '') + '</span></div>' +
          '<div class="kz66-txt"><span>' + esc(g.name) + '</span><b>Starts tomorrow</b><em>Check it off ' + esc(fmtLong(s.run.start).split(',')[0]) + ' for Day 1</em></div></div>';
      } else {
        var strip = '', k0 = plus(tk(), -9);
        for (var i = 0; i < 10; i++) { var k = plus(k0, i), v = e.log[k]; strip += '<i class="' + (k < s.run.start ? 'pre' : v === 'c' ? 'c' : v === 's' ? 's' : v === 'm' ? 'm' : k === tk() ? 'now' : 'pre') + '"></i>'; }
        var shields = '<span class="kz66-sh" role="img" aria-label="' + e.sh + ' of 2 shields">' + [0, 1].map(function (j) { return '<i class="' + (j < e.sh ? 'on' : '') + '">' + SHIELD + '</i>'; }).join('') + '<em>' + (e.sh === 1 ? '1 shield' : e.sh + ' shields') + '</em></span>';
        var left = LEN - e.day;
        html = '<div class="kz66-top"><span class="kz66-lbl">Kaizen 66</span>' + shields + '</div>' +
          '<div class="kz66-mid"><div class="kz66-ring">' + ring((e.todayDone ? e.day : e.day - 1) / LEN, 104, 8) + '<span class="kz66-scene sm"><i></i>' + (t ? '<img src="' + t.src + '" alt="">' : '') + '</span></div>' +
          '<div class="kz66-txt"><span>' + esc(g.name) + '</span><b>Day ' + e.day + '</b><em>' + (left > 0 ? left + ' to go' : 'Last one') + (e.streak > 1 ? ' · ' + e.streak + ' in a row' : '') + '</em></div></div>' +
          '<div class="kz66-strip" role="img" aria-label="Last 10 days">' + strip + '</div>' +
          (e.todayDone ? '<button type="button" class="kz66-go ok" data-k66="check" aria-label="Day ' + e.day + ' done. Tap to undo.">Day ' + e.day + ' done</button>'
            : '<button type="button" class="kz66-go" data-k66="check">Check off Day ' + e.day + '</button><p class="kz66-left">' + leftToday() + '</p>');
      }
    } else if (gs.length && s.off !== tk() && !(s.off && s.off > plus(tk(), -7))) {
      cls = 'invite';
      html = '<button type="button" class="kz66-inv" data-k66-open=""><span class="kz66-num sm" aria-hidden="true">66</span><span class="kz66-it"><b>Kaizen 66</b><em>One habit. One mountain. 66 days.</em></span><span class="kz66-start">Start</span></button><button type="button" class="kz66-hide" data-k66="hide" aria-label="Hide for a week"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    }
    if (!html) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('section'); box.setAttribute('aria-label', 'Kaizen 66'); var hero = page.querySelector('.kzt-hero'), title = page.querySelector('.kzp-title'); var at = hero || (title && title.nextSibling); if (at) at.parentNode.insertBefore(box, at); else page.insertBefore(box, page.firstChild); }
    box.className = 'kz66-card ' + cls;
    if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
  }

  // ---------- goal page: start / status / past runs ----------
  function goalPage() {
    var page = document.getElementById('kz-goalpage'); if (!page) return;
    var id = new URLSearchParams(location.search).get('id'); if (!id || !goal(id)) return;
    var s = store(), e = s.run ? settle() : null; s = store();
    var box = page.querySelector('.kz66-gp'); if (!box) { box = document.createElement('section'); box.className = 'kz66-gp'; box.setAttribute('aria-label', 'Kaizen 66'); var a = page.querySelector('.kzg-goal') || page.querySelector('.kz-g1stats'); if (a && a.parentNode) a.parentNode.insertBefore(box, a.nextSibling); else page.appendChild(box); }
    var mine = s.runs.filter(function (r) { return r.goal === id && !r.removed; }), html = '<h3>Kaizen 66</h3>';
    if (s.run && s.run.goal === id && e) html += '<p class="kz66-st"><b>' + (e.state === 'pending' ? 'Starts ' + esc(fmtLong(s.run.start)) : 'Day ' + (e.covered || 0) + ' of 66') + '</b><span>' + (e.state === 'pending' ? 'Check it off that day for Day 1' : (e.streak > 1 ? e.streak + ' in a row · ' : '') + e.sh + (e.sh === 1 ? ' shield' : ' shields') + ' · Day 66 ' + esc(fmt(e.end66)) + ' without a miss') + '</span></p><button type="button" class="kz66-quit" data-k66="quit">End this run</button>';
    else if (s.run) html += '<p class="kz66-st"><span>Another habit is your focus habit right now. One at a time.</span></p>';
    else html += '<button type="button" class="kz66-go" data-k66-open="' + esc(id) + '">Start with this ' + (K.isQuit && K.isQuit(goal(id)) || goal(id).quit ? 'quit' : 'habit') + '</button>';   /* Dec 21 · QA 9 */
    if (mine.length) html += '<ul class="kz66-hist">' + mine.slice().reverse().map(function (r, i) { return '<li><span>Run ' + (mine.length - i) + ' · ' + esc(fmt(r.start)) + '</span><b class="' + (r.won ? 'g' : '') + '">' + (r.won ? '66 ✓' : (r.days || 0) + (r.days === 1 ? ' day' : ' days')) + '</b></li>'; }).join('') + '</ul>';
    if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
  }

  // ---------- Grove: a gold badge on the run's tree ----------
  function grove() {
    var trees = document.querySelectorAll('a.kzg-tree'); if (!trees.length) return;
    var s = store(), live = s.run ? s.run.goal : null, won = {}; s.runs.forEach(function (r) { if (r.won) won[r.goal] = 1; });
    Array.prototype.forEach.call(trees, function (a) {
      var m = /[?&]id=([^&]+)/.exec(a.getAttribute('href') || ''), id = m ? decodeURIComponent(m[1]) : null; if (!id) return;
      var kind = won[id] ? 'won' : id === live ? 'live' : '', b = a.querySelector('.kz66-badge');
      if (!kind) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'kz66-badge'; b.setAttribute('aria-hidden', 'true'); a.appendChild(b); }
      b.className = 'kz66-badge ' + kind; b.textContent = kind === 'won' ? '66 ✓' : '66';
    });
  }

  var raf = 0;
  function paintAll() { raf = 0; try { todayCard(); } catch (e) {} try { goalPage(); } catch (e) {} try { grove(); } catch (e) {} try { moment(); } catch (e) {} }
  function soon() { if (!raf) raf = requestAnimationFrame(paintAll); }
  function boot() {
    if (store().run) settle();
    paintAll();
    ['kz:step', 'kz:changed', 'kz:goals', 'kz:sync', 'kz:k66'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(soon, 30); }); });
    window.addEventListener('pageshow', soon);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (store().run) settle(); soon(); } });
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kz66-card, .kz66-gp, .kz66-over')) continue; soon(); return; } }).observe(main, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztweak-1026k.js ==== */
;try {
/* Oct 26 k (from j): the Reminders X is placed where the sheet will land (its layout box, not its sliding image) and only
   fades in once the sheet has landed, so it never drifts up the screen.
   Oct 26 j · the founder's night list (behaviour; styles in kztweak-1026k.css).
   3 · Done today: completed rows always show their day dots (a folded long-term goal unfolds there) and can't be folded.
   5 · Reminders: an X pinned to the sheet's top-right closes it (it is a Done button underneath: [data-n-done]). */
(function () {
  if (window.__kzTweakK) return; window.__kzTweakK = 1;
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function done() {
    var s = document.querySelector('#kz-today-s1 .kz-donesec'); if (!s) return;
    s.querySelectorAll('.kz-grow.compact').forEach(function (r) { r.classList.remove('compact'); });
    s.querySelectorAll('[data-kz-expand]').forEach(function (t) {
      if (t.getAttribute('aria-expanded') !== 'true') t.setAttribute('aria-expanded', 'true');
      if (t.getAttribute('role') === 'button') t.removeAttribute('role');
      if (t.getAttribute('tabindex') !== '-1') t.setAttribute('tabindex', '-1');
    });
  }
  function rem() {
    var l = document.querySelector('.kzn-sheet'), w = l && l.querySelector('.kzsw'); if (!w) return;
    var b = l.querySelector(':scope > .kzn-x');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'kzn-x'; b.setAttribute('data-n-done', ''); b.setAttribute('aria-label', 'Close'); b.innerHTML = X; l.appendChild(b); }
    // layout position (offsetTop/Left ignore the slide-up transform): where the sheet's corner ends up
    var t = Math.max(8, w.offsetTop + 14) + 'px', rt = Math.max(8, l.clientWidth - (w.offsetLeft + w.offsetWidth) + 14) + 'px';
    if (b.style.top !== t) b.style.top = t; if (b.style.right !== rt) b.style.right = rt;
  }
  window.addEventListener('resize', function () { soon(); });
  // a tap on a done row's body does nothing (its buttons and links still work); runs before the row's own fold handler
  function swallow(e) {
    var t = e.target; if (!t.closest) return;
    if (!t.closest('#kz-today-s1 .kz-donesec [data-kz-expand]') || t.closest('a, button, textarea, input')) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.stopPropagation();
  }
  document.addEventListener('click', swallow, true); document.addEventListener('keydown', swallow, true);
  var q = 0;
  function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { done(); } catch (e) {} try { rem(); } catch (e) {} }); }
  function boot() { soon(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kznotes-1029.js ==== */
;try {
/* kznotes-1029.js · Oct 29: replaces kznotes-1026j.js (Edit note no longer opens with the keyboard up). */
/* Oct 26 j · Note to self (the founder): a short thought, typed or dictated, at any time, optionally tagged with a branch.
   Saved on the phone as kz_notes: [{ id, t: created ISO, u: edited ISO, txt, path: branch id or '' }], newest first.
   Open it from the + sheet ("Note to self") or Journal → Notes ("New note"). Journal → Notes lists them by month,
   filters by branch, and opens one to edit or delete. Styles: kznotes-1026j.css (self-contained: every page loads it). */
(function () {
  var K = window.KZ; if (!K || K.__kznotes) return; K.__kznotes = 1;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>';
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  // ---------- data ----------
  function all() { var a = K.get('notes', []); return Array.isArray(a) ? a.filter(function (n) { return n && n.id && typeof n.txt === 'string'; }) : []; }
  function save(list) { K.set('notes', list); document.dispatchEvent(new CustomEvent('kz:notes')); }
  function paths() { return (K.PATHS || []).filter(function (p) { return p && p.id && p.name; }); }
  function pathOf(id) { return paths().filter(function (p) { return p.id === id; })[0] || null; }
  function newId() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  K.notes = all;
  K.addNote = function (txt, path) { txt = String(txt || '').trim(); if (!txt) return null; var now = new Date().toISOString(), n = { id: newId(), t: now, u: now, txt: txt.slice(0, 4000), path: path || '' }; var l = all(); l.unshift(n); save(l); try { K.track('kz_note_add'); } catch (e) {} return n; };
  K.updateNote = function (id, txt, path) { var l = all(), n = l.filter(function (x) { return x.id === id; })[0]; if (!n) return; n.txt = String(txt || '').trim().slice(0, 4000); n.path = path || ''; n.u = new Date().toISOString(); save(l); };
  K.deleteNote = function (id) { save(all().filter(function (x) { return x.id !== id; })); };

  // ---------- the sheet ----------
  var layer = null;
  function chips(sel) {
    return '<button type="button" class="kznt-chip' + (!sel ? ' on' : '') + '" data-nt-path="" aria-pressed="' + !sel + '">None</button>' +
      paths().map(function (p) { var on = p.id === sel; return '<button type="button" class="kznt-chip' + (on ? ' on' : '') + '" data-nt-path="' + esc(p.id) + '" aria-pressed="' + on + '" style="--c:' + esc(p.c2 || '#E2B93B') + '"><i aria-hidden="true"></i>' + esc(p.name) + '</button>'; }).join('');
  }
  K.openNote = function (id) {
    if (layer) return;
    var n = id ? all().filter(function (x) { return x.id === id; })[0] : null, path = n ? n.path : '';
    layer = document.createElement('div'); layer.className = 'kznt-back'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-labelledby', 'kznt-t');
    layer.innerHTML = '<div class="kznt-sheet">' +
      '<div class="kznt-bar"><button type="button" class="kznt-cancel" data-nt="cancel">Cancel</button><h2 id="kznt-t">' + (n ? 'Edit note' : 'Note to self') + '</h2><button type="button" class="kznt-save" data-nt="save" disabled>Save</button></div>' +
      '<div class="kznt-body"><textarea class="kznt-txt" rows="4" maxlength="4000" placeholder="What’s on your mind?" aria-label="Note">' + (n ? esc(n.txt) : '') + '</textarea>' +
      '<div class="kznt-mic"></div>' +
      '<p class="kznt-lab">Branch</p><div class="kznt-chips" role="group" aria-label="Branch">' + chips(path) + '</div>' +
      (n ? '<button type="button" class="kznt-del" data-nt="del">Delete note</button>' : '') + '</div></div>';
    document.body.appendChild(layer); document.body.classList.add('kz-noscroll');
    var ta = layer.querySelector('.kznt-txt'), sv = layer.querySelector('[data-nt="save"]');
    var check = function () { sv.disabled = !ta.value.trim(); };
    ta.addEventListener('input', check); check();
    try { if (K.autoGrow) K.autoGrow(ta); } catch (e) {}
    try { if (K.dictate) K.dictate(ta, layer.querySelector('.kznt-mic')); } catch (e) {}
    layer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-nt-path]');
      if (b) { path = b.getAttribute('data-nt-path'); layer.querySelectorAll('[data-nt-path]').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on)); }); return; }
      var a = e.target.closest('[data-nt]'); var act = a && a.getAttribute('data-nt');
      if (e.target === layer || act === 'cancel') { close(); return; }
      if (act === 'save' && ta.value.trim()) { if (n) K.updateNote(n.id, ta.value, path); else K.addNote(ta.value, path); close(); try { K.toast(n ? 'Note saved' : 'Saved to Journal → Notes'); } catch (er) {} return; }
      if (act === 'del') { if (a.classList.contains('sure')) { K.deleteNote(n.id); close(); try { K.toast('Note deleted'); } catch (er) {} } else { a.classList.add('sure'); a.textContent = 'Tap again to delete'; } }
    });
    layer.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    requestAnimationFrame(function () { if (layer) layer.classList.add('on'); });
    // Oct 29 (the founder): editing a note opens it to read first; the keyboard comes up only when you tap the text. A new note opens ready to type.
    if (!n) { try { ta.focus({ preventScroll: true }); var v = ta.value; ta.setSelectionRange(v.length, v.length); } catch (e) {} }
  };
  function close() {
    if (!layer) return; var l = layer; layer = null; l.classList.remove('on');
    try { if (document.activeElement && l.contains(document.activeElement)) document.activeElement.blur(); } catch (e) {}
    setTimeout(function () { l.remove(); if (!document.querySelector('.kz-sheet49:not([hidden]), .kzsw-back, .kznt-back')) document.body.classList.remove('kz-noscroll'); }, 260);
  }

  // ---------- entry 1: the + sheet ----------
  function addEntry() {
    var sh = document.querySelector('.kz-addsheet'); if (!sh) return;
    var seg = sh.querySelector('.kz-kindseg'), cur = sh.querySelector('.kznt-entry'), t = sh.querySelector('[id^="kz-add-t"], h2');
    var editing = !!(t && /^\s*Edit/i.test(t.textContent)); // the same sheet edits a goal: no note entry there
    if (editing) { if (cur) cur.remove(); return; }
    if (!seg || cur) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kznt-entry'; b.innerHTML = PEN + '<span>Note to self</span><em>Just a thought? Write it down</em>';
    seg.parentNode.insertBefore(b, seg.nextSibling);
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.kznt-entry')) return;
    e.preventDefault(); e.stopPropagation();
    var sh = e.target.closest('.kz-addsheet'), x = sh && sh.querySelector('.kz-iconbtn[aria-label="Close"]');
    if (x) x.click(); K.openNote();
  }, true);

  // ---------- entry 2: Journal → Notes ----------
  var filter = '';
  function when(iso) { var d = new Date(iso); return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
  function month(iso) { return new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }); }
  function pane() {
    var el = document.getElementById('kz-nlist'); if (!el) return;
    var l = all(), used = {}; l.forEach(function (n) { if (n.path && pathOf(n.path)) used[n.path] = 1; });
    if (filter && !used[filter]) filter = '';
    var shown = l.filter(function (n) { return !filter || n.path === filter; }), last = '';
    var fl = Object.keys(used).length ? '<div class="kznt-filter" role="group" aria-label="Filter notes by branch"><button type="button" class="kznt-chip' + (!filter ? ' on' : '') + '" data-nt-filter="" aria-pressed="' + !filter + '">All</button>' +
      paths().filter(function (p) { return used[p.id]; }).map(function (p) { var on = filter === p.id; return '<button type="button" class="kznt-chip' + (on ? ' on' : '') + '" data-nt-filter="' + esc(p.id) + '" aria-pressed="' + on + '" style="--c:' + esc(p.c2 || '#E2B93B') + '"><i aria-hidden="true"></i>' + esc(p.name) + '</button>'; }).join('') + '</div>' : '';
    var h = '<button type="button" class="kznt-new" data-nt-new>' + PEN + '<span>New note</span></button>' + fl;
    if (!l.length) h += '<div class="kznt-empty"><b>No notes yet</b><span>Write or dictate a thought any time. Tag it with a branch to find it later.</span></div>';
    shown.forEach(function (n) {
      var m = month(n.t), p = pathOf(n.path);
      if (m !== last) { h += '<h3 class="kznt-month">' + esc(m) + '</h3>'; last = m; }
      h += '<article class="kznt-card" data-nt-id="' + esc(n.id) + '"' + (p ? ' style="--c:' + esc(p.c2 || '#E2B93B') + '"' : '') + '><div class="kznt-meta">' + (p ? '<span class="kznt-tag"><i aria-hidden="true"></i>' + esc(p.name) + '</span>' : '') + '<time>' + esc(when(n.t)) + '</time></div>' +
        '<p class="kznt-p">' + esc(n.txt) + '</p><button type="button" class="kznt-edit" data-nt-edit="' + esc(n.id) + '" aria-label="Edit this note">' + PEN + '<span>Edit</span></button></article>';
    });
    if (el.__h !== h) { el.__h = h; el.innerHTML = h; }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-nt-new],[data-nt-edit],[data-nt-filter]'); if (!t || !t.closest('#kz-nlist')) return;
    if (t.hasAttribute('data-nt-new')) K.openNote();
    else if (t.hasAttribute('data-nt-edit')) K.openNote(t.getAttribute('data-nt-edit'));
    else { filter = t.getAttribute('data-nt-filter'); pane(); }
  });
  document.addEventListener('kz:notes', pane);
  document.addEventListener('kz:pillars', pane);

  var q = 0;
  function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { addEntry(); } catch (e) {} }); }
  function boot() {
    pane(); addEntry();
    if (document.getElementById('kz-nlist') && location.hash === '#notes') { var b = document.querySelector('[data-jtab="notes"]'); if (b) b.click(); }
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzqnote-1027q.js ==== */
;try {
/* Oct 27 q · Quote/question sheet (the chat button at the top of every tab) gets a third choice (the founder): "Note to self".
   It closes the sheet and opens the same note page as the + sheet and Journal → Notes (K.openNote, kznotes-1026j):
   type or dictate, tag a branch if you like, Save → it's in Journal → Notes.
   Works with both sheets (Today's from kzfocus-1025m, the other tabs' from kzdaily-1026m): the row is added the moment
   the sheet is created, before it is drawn. */
(function () {
  var K = window.KZ; if (!K || K.__kzqnote) return; K.__kzqnote = 1;
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>';
  function add(s) {
    var pane = s.querySelector('.kzf-qs-in'), x = pane && pane.querySelector('[data-q="x"]'); if (!pane || !x || pane.querySelector('.kzqn-b') || !K.openNote) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kzqn-b';
    b.innerHTML = '<b>' + PEN + 'Note to self</b><span>A quick thought, typed or dictated. Saved to Journal → Notes.</span>';
    pane.insertBefore(b, x);
    b.addEventListener('click', function (e) {
      e.stopPropagation(); x.click();   // the sheet closes the way it always does
      setTimeout(function () { try { K.openNote(); } catch (er) {} }, 300);
    });
  }
  function scan() { document.querySelectorAll('.kzf-qs').forEach(add); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && n.classList.contains('kzf-qs')) add(n); } }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzgrowth-1026m.js ==== */
;try {
/* Oct 26 m · The Grove tab is called Growth (the founder), and its header counts only the goals you're growing now
   (it counted archived ones too: "10 trees" with 7 on screen). The count is shown from a data attribute so the
   grove's own redraw (which writes the old text) and this file never fight. Links that said "Grove ›" say "Growth ›". */
(function () {
  var K = window.KZ; if (!K || window.__kzGrowth) return; window.__kzGrowth = 1;
  function run() {
    var b = document.querySelector('#kz-header .kz-htitle b'); if (b && b.textContent.trim() === 'Grove') b.textContent = 'Growth';
    if (/^(Grove|Tree)\b/.test(document.title)) document.title = document.title.replace(/^(Grove|Tree)/, 'Growth');
    var sub = document.querySelector('#kz-header .kz-htitle .kzpb-sub'), rows = document.querySelectorAll('.kzg-rows > .kzg-row');
    if (sub && document.querySelector('.kzg-rows')) { var n = rows.length, t = n + (n === 1 ? ' tree' : ' trees'); if (sub.getAttribute('data-n') !== t) sub.setAttribute('data-n', t); }
    document.querySelectorAll('a[href="/pages/profile"]').forEach(function (a) { if (a.textContent.trim() === 'Grove ›') a.textContent = 'Growth ›'; });
  }
  var q = 0; function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { run(); } catch (e) {} }); }
  function boot() { run(); new MutationObserver(soon).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzb-2b8990594e.js ==== */
;try {

window.KZQ = window.KZQ || (function () {
  var Q = [{"d": "2026-10-03", "q": "Who you are isn't decided once. It's decided daily, in small, boring choices.", "a": "", "n": "What did your first hour today say about who you're becoming?", "p": "mind"}, {"d": "2026-10-04", "q": "The person you're becoming is built in the hours nobody sees.", "a": "", "n": "What do you do when no one's watching that you're proud of?", "p": "mind"}, {"d": "2026-10-05", "q": "Most of what you call 'stuck' is a decision you haven't admitted you made.", "a": "", "n": "Where in your life are you waiting for permission?", "p": "mind"}, {"d": "2026-10-06", "q": "If your habits stayed exactly the same for five years, would you like who that makes you?", "a": "", "n": "Which habit would you keep? Which would you drop?", "p": "mind"}, {"d": "2026-10-07", "q": "Comfort isn't the enemy. Staying there long after it stopped teaching you is.", "a": "", "n": "What has stopped teaching you anything?", "p": "mind"}, {"d": "2026-10-08", "q": "You don't have to feel ready. You have to be willing to move before the feeling shows up.", "a": "", "n": "What would you start today if you didn't need to feel ready?", "p": "mind"}, {"d": "2026-10-09", "q": "Be careful what you practice on bad days. That's who you are when it counts.", "a": "", "n": "How do you treat yourself on a bad day?", "p": "mind"}, {"d": "2026-10-10", "q": "Discipline is remembering what you want when what you want right now is louder.", "a": "", "n": "What do you want more than what's in front of you?", "p": "mind"}, {"d": "2026-10-11", "q": "You're allowed to outgrow the version of you that other people got used to.", "a": "", "n": "Who are you still performing for?", "p": "mind"}, {"d": "2026-10-12", "q": "Progress feels like nothing until the day you look back.", "a": "", "n": "What's something you do easily now that used to be hard?", "p": "mind"}, {"d": "2026-10-13", "q": "A small promise kept to yourself is worth more than a big one made to everyone.", "a": "", "n": "What's one promise you can keep to yourself today?", "p": "mind"}, {"d": "2026-10-14", "q": "Envy is information. It points at something you want but haven't claimed.", "a": "", "n": "Who did you envy lately, and what were you actually wanting?", "p": "mind"}, {"d": "2026-10-15", "q": "Some rooms are too small for who you're becoming.", "a": "", "n": "Where do you feel smaller than you really are?", "p": "mind"}, {"d": "2026-10-16", "q": "The opposite of lost isn't found. It's curious.", "a": "", "n": "What are you curious about right now, even a little?", "p": "mind"}, {"d": "2026-10-17", "q": "You don't find yourself. You notice yourself, one honest day at a time.", "a": "", "n": "What did you notice about yourself this week that surprised you?", "p": "mind"}, {"d": "2026-10-18", "q": "Boredom is where most people quit, and where most results begin.", "a": "", "n": "What did you quit right before it could have gotten interesting?", "p": "mind"}, {"d": "2026-10-19", "q": "Your attention is the rent you pay for your life.", "a": "", "n": "What took most of your attention today, and did it deserve it?", "p": "mind"}, {"d": "2026-10-20", "q": "Rest is part of the work. Burnout isn't a badge.", "a": "", "n": "What would real rest look like for you this week?", "p": "mind"}, {"d": "2026-10-21", "q": "Silence isn't always peace. Sometimes it's a hard thing you haven't said kindly yet.", "a": "", "n": "What conversation have you been avoiding?", "p": "mind"}, {"d": "2026-10-22", "q": "You won't always be motivated. Build a life that doesn't need you to be.", "a": "", "n": "What's one good thing you could make automatic?", "p": "mind"}, {"d": "2026-10-23", "q": "Not every season is for blooming. Some are for roots.", "a": "", "n": "If this season is for roots, what's growing underneath?", "p": "mind"}, {"d": "2026-10-24", "q": "Failure is just data with feelings attached.", "a": "", "n": "What did your last mistake actually teach you?", "p": "mind"}, {"d": "2026-10-25", "q": "Busy is easy. Honest is hard.", "a": "", "n": "What are you staying busy to avoid?", "p": "mind"}, {"d": "2026-10-26", "q": "Compare yourself to who you were, and be kind about who that was.", "a": "", "n": "What would you tell yourself from a year ago?", "p": "mind"}, {"d": "2026-10-27", "q": "You don't need a new life. You need a new next hour.", "a": "", "n": "What will you do with the next hour?", "p": "mind"}, {"d": "2026-10-28", "q": "What you tolerate quietly becomes what you expect.", "a": "", "n": "What have you been tolerating?", "p": "mind"}, {"d": "2026-10-29", "q": "Gratitude doesn't erase the hard part. It keeps the hard part from being the only part.", "a": "", "n": "Name one good thing from today, however small.", "p": "mind"}, {"d": "2026-10-30", "q": "Courage is mostly quiet. It looks like showing up again.", "a": "", "n": "Where did you show up today when you didn't want to?", "p": "mind"}, {"d": "2026-10-31", "q": "The story you tell about yourself is a draft. You're allowed to edit it.", "a": "", "n": "What line in your story do you want to rewrite?", "p": "mind"}, {"d": "2026-11-01", "q": "If it only lives on 'someday,' it isn't real yet.", "a": "", "n": "What's been living on 'someday' too long?", "p": "mind"}, {"d": "2026-11-02", "q": "People change in small, unglamorous ways long before anyone notices.", "a": "", "n": "What's quietly changing in you?", "p": "mind"}, {"d": "2026-11-03", "q": "Feelings are visitors. Let them in. Don't hand them the keys.", "a": "", "n": "What feeling has been driving lately?", "p": "mind"}, {"d": "2026-11-04", "q": "Your phone is full of other people's lives. Spend some time in yours.", "a": "", "n": "What would you do with one hour away from your phone?", "p": "mind"}, {"d": "2026-11-05", "q": "Strength isn't never falling apart. It's knowing how to come back to yourself.", "a": "", "n": "What helps you come back to yourself?", "p": "mind"}, {"d": "2026-11-06", "q": "Ask for help before you need to be rescued.", "a": "", "n": "Who could you lean on a little more?", "p": "mind"}, {"d": "2026-11-07", "q": "Clarity comes from doing, not from thinking longer.", "a": "", "n": "What small step would teach you more than another week of thinking?", "p": "mind"}, {"d": "2026-11-08", "q": "You already know more than you're admitting to yourself.", "a": "", "n": "What do you know that you've been pretending not to?", "p": "mind"}, {"d": "2026-11-09", "q": "You can be a work in progress and still be worth something today.", "a": "", "n": "What's one thing you like about who you are right now?", "p": "mind"}, {"d": "2026-11-10", "q": "Effort nobody claps for still counts. Especially that.", "a": "", "n": "What are you proud of that no one saw?", "p": "mind"}, {"d": "2026-11-11", "q": "Do fewer things. Do them like they matter.", "a": "", "n": "What could you stop doing to make room for what matters?", "p": "mind"}, {"d": "2026-11-12", "q": "Your values are what you do when it costs you something.", "a": "", "n": "What did you choose this week that cost you something?", "p": "mind"}, {"d": "2026-11-13", "q": "Growth can feel like loss at first. You're letting go of who you were.", "a": "", "n": "What are you ready to let go of?", "p": "mind"}, {"d": "2026-11-14", "q": "The mountain you're climbing is made of ordinary Tuesdays.", "a": "", "n": "What does an ordinary good day look like for you?", "p": "mind"}, {"d": "2026-11-15", "q": "Every person you admire once felt as lost as you might feel now.", "a": "", "n": "Whose path do you admire, and what did their first year look like?", "p": "mind"}, {"d": "2026-11-16", "q": "Quiet the noise long enough to hear what you actually want.", "a": "", "n": "If no one would judge you, what would you go after?", "p": "mind"}, {"d": "2026-11-17", "q": "Your future self is watching what you do with today. Not judging. Just learning.", "a": "", "n": "What would your future self thank you for doing today?", "p": "mind"}, {"d": "2026-11-18", "q": "The things you avoid don't disappear. They wait, and they get heavier.", "a": "", "n": "What's one thing you've been avoiding that you could do in five minutes?", "p": "mind"}, {"d": "2026-11-19", "q": "You can't steer a parked car. Move a little, then adjust.", "a": "", "n": "Where are you waiting for a perfect plan instead of starting?", "p": "mind"}, {"d": "2026-11-20", "q": "Loneliness isn't proof you're unlovable. It's a signal to reach out.", "a": "", "n": "Who's one person you could message today, just to say hi?", "p": "mind"}, {"d": "2026-11-21", "q": "Saying no to the wrong things is how you say yes to your life.", "a": "", "n": "What did you say yes to that you wish you hadn't?", "p": "mind"}, {"d": "2026-11-22", "q": "Your mood is weather. Your values are climate.", "a": "", "n": "What do you still believe in, even on a gray day?", "p": "mind"}, {"d": "2026-11-23", "q": "Most people overestimate a week and underestimate a year.", "a": "", "n": "What could a year of small, steady effort turn into for you?", "p": "mind"}, {"d": "2026-11-24", "q": "Confidence is a receipt for things you've already done.", "a": "", "n": "What have you done that proves you can do hard things?", "p": "mind"}, {"d": "2026-11-25", "q": "You get to be a beginner more than once in your life.", "a": "", "n": "What would you try if being bad at it first was okay?", "p": "mind"}, {"d": "2026-11-26", "q": "The way you talk to yourself is the voice you'll hear the most.", "a": "", "n": "What did your inner voice say today? Would you say it to a friend?", "p": "mind"}, {"d": "2026-11-27", "q": "A quiet morning is a decision you make the night before.", "a": "", "n": "What could you set up tonight to make tomorrow easier?", "p": "mind"}, {"d": "2026-11-28", "q": "Busy feels good. Progress is good. They're not the same thing.", "a": "", "n": "What actually moved forward today?", "p": "mind"}, {"d": "2026-11-29", "q": "Your environment is stronger than your willpower. Design it.", "a": "", "n": "What in your space pulls you away from who you want to be?", "p": "mind"}, {"d": "2026-11-30", "q": "Old habits don't die. They get replaced.", "a": "", "n": "What habit could take the place of one you want to drop?", "p": "mind"}, {"d": "2026-12-01", "q": "You don't have to see the whole path to take the next step.", "a": "", "n": "What's the next step you can see right now?", "p": "mind"}, {"d": "2026-12-02", "q": "The hardest part of growing is admitting you need to.", "a": "", "n": "Where are you too proud to grow?", "p": "mind"}, {"d": "2026-12-03", "q": "If you're always waiting for the weekend, look at your weekdays.", "a": "", "n": "What would make an ordinary weekday worth looking forward to?", "p": "mind"}, {"d": "2026-12-04", "q": "Kindness to yourself is harder to see than kindness to others. It counts the same.", "a": "", "n": "How can you be a little kinder to yourself today?", "p": "mind"}, {"d": "2026-12-05", "q": "Every 'I'll start Monday' is a small vote for not starting.", "a": "", "n": "What can you start today, in the smallest possible way?", "p": "mind"}, {"d": "2026-12-06", "q": "Sleep, water, food, movement. Most bad days start with skipping one.", "a": "", "n": "Which basic have you been skipping lately?", "p": "mind"}, {"d": "2026-12-07", "q": "Good friends ask how you are. Great friends ask a second time.", "a": "", "n": "Who in your life might need you to ask twice?", "p": "mind"}, {"d": "2026-12-08", "q": "Patience isn't waiting. It's how you act while you wait.", "a": "", "n": "What are you waiting on, and how are you spending the wait?", "p": "mind"}, {"d": "2026-12-09", "q": "When you stop comparing, you start noticing your own path.", "a": "", "n": "If no one could ever see your life, what would you change about how you're living it?", "p": "mind"}, {"d": "2026-12-10", "q": "Some days the win is just not quitting.", "a": "", "n": "What's the closest you've come to quitting something that you're now glad you didn't?", "p": "mind"}, {"d": "2026-12-11", "q": "You're not behind. There's no single clock everyone runs on.", "a": "", "n": "What do you secretly think you should have done by now, and who told you that?", "p": "mind"}, {"d": "2026-12-12", "q": "The truth you avoid usually costs more than the truth you face.", "a": "", "n": "What's one thing you know is true about yourself but act like you don't?", "p": "mind"}, {"d": "2026-12-13", "q": "Curiosity is a better teacher than fear.", "a": "", "n": "What did you love learning about as a kid that you stopped asking questions about?", "p": "mind"}, {"d": "2026-12-14", "q": "A thought on paper is a thought you can work with.", "a": "", "n": "What's the thought you keep having in the shower or before sleep lately?", "p": "mind"}, {"d": "2026-12-15", "q": "You can love where you came from and still choose where you're going.", "a": "", "n": "Which habit or belief from your family do you want to keep, and which do you want to end with you?", "p": "mind"}, {"d": "2026-12-16", "q": "Small wins are still wins. Count them.", "a": "", "n": "What's something you did this week that the version of you from a year ago couldn't have?", "p": "mind"}, {"d": "2026-12-17", "q": "Discomfort is often the feeling of growing, not the feeling of failing.", "a": "", "n": "What's a time something felt awful in the moment and turned out to be the start of something good?", "p": "mind"}, {"d": "2026-12-18", "q": "The goal isn't to never fall off. It's to get back on faster.", "a": "", "n": "What's your usual first excuse when you fall off, and what would you say to a friend who used it?", "p": "mind"}, {"d": "2026-12-19", "q": "Don't let one bad hour become a bad day.", "a": "", "n": "What's the fastest way you know to change your mood, and why don't you use it more?", "p": "mind"}, {"d": "2026-12-20", "q": "Whatever you practice grows stronger. Worry included.", "a": "", "n": "What worry have you rehearsed so many times it feels like a fact?", "p": "mind"}, {"d": "2026-12-21", "q": "Listening is a way of saying 'you matter' without words.", "a": "", "n": "Who in your life do you think feels the least heard by you?", "p": "mind"}, {"d": "2026-12-22", "q": "Keep going after it stops being fun. That's where it starts to count.", "a": "", "n": "What's something you started because it was exciting and kept doing because it mattered?", "p": "mind"}, {"d": "2026-12-23", "q": "Learn one small thing a day and you'll be a different person in a year.", "a": "", "n": "If you learned one small thing a day for a year, what would you want to be good at by the end?", "p": "mind"}, {"d": "2026-12-24", "q": "Forgiveness isn't saying it was okay. It's deciding it won't run your life.", "a": "", "n": "Who are you still keeping score with, and what would letting it go free up?", "p": "mind"}, {"d": "2026-12-25", "q": "Plans are guesses. Adjust them without guilt.", "a": "", "n": "What's a plan you made for your life a few years ago that you're glad didn't happen?", "p": "mind"}, {"d": "2026-12-26", "q": "Don't wait for your energy to refill itself. Go find what refills it.", "a": "", "n": "What's something that gives you energy that you'd be a little embarrassed to admit?", "p": "mind"}, {"d": "2026-12-27", "q": "Notice what's going right. It's easy to miss because it's quiet.", "a": "", "n": "What's quietly going well in your life that you'd miss the most if it stopped?", "p": "mind"}, {"d": "2026-12-28", "q": "Mistakes prove you're trying. Repeating them proves you're not listening.", "a": "", "n": "What lesson has life tried to teach you more than once?", "p": "mind"}, {"d": "2026-12-29", "q": "Big trust is built from small promises kept.", "a": "", "n": "What promise to yourself have you broken the most, and what would make it easier to keep?", "p": "mind"}, {"d": "2026-12-30", "q": "It's okay to change your mind. That's what minds are for.", "a": "", "n": "What did you believe strongly a year ago that you see differently now?", "p": "mind"}, {"d": "2026-12-31", "q": "Rest before you're empty, not after.", "a": "", "n": "Looking back at this year, when were you most yourself?", "p": "mind"}, {"d": "2027-01-01", "q": "Your phone will always have something new. Today only happens once.", "a": "", "n": "If this year were a chapter in a book about you, what would you want it to be called?", "p": "mind"}, {"d": "2027-01-02", "q": "Hard conversations get easier the moment they start.", "a": "", "n": "What would you say to someone if you knew they'd take it well?", "p": "mind"}, {"d": "2027-01-03", "q": "Don't confuse a hard season with a hard life.", "a": "", "n": "What would the you from five years from now want you to know about this season?", "p": "mind"}, {"d": "2027-01-04", "q": "Effort without direction is tiring. Direction without effort is a daydream.", "a": "", "n": "If you had to bet on one goal this year and drop the rest, which would you keep?", "p": "mind"}, {"d": "2027-01-05", "q": "Look at how far you've come before you measure how far you have to go.", "a": "", "n": "What were you worried about this time last year, and how did it turn out?", "p": "mind"}, {"d": "2027-01-06", "q": "Ask yourself better questions and your life gives better answers.", "a": "", "n": "What question about your life are you scared to ask yourself honestly?", "p": "mind"}, {"d": "2027-01-07", "q": "You become what you repeat.", "a": "", "n": "If someone copied your exact day for a year, where would they end up?", "p": "mind"}, {"d": "2027-01-08", "q": "Generosity isn't about having a lot. It's about noticing someone.", "a": "", "n": "Who showed up for you when they didn't have to, and have you told them what it meant?", "p": "mind"}, {"d": "2027-01-09", "q": "Anxiety asks 'what if.' Courage asks 'what now.'", "a": "", "n": "What's the worst-case story you keep telling yourself, and what's the most likely one?", "p": "mind"}, {"d": "2027-01-10", "q": "The best routine is the one you'll still do on a bad day.", "a": "", "n": "What does the five-minute version of your best day look like?", "p": "mind"}, {"d": "2027-01-11", "q": "Your worth isn't a grade, a number or a follower count.", "a": "", "n": "When do you feel most proud of yourself when no one else is watching?", "p": "mind"}, {"d": "2027-01-12", "q": "Finishing is a skill. Practice it today.", "a": "", "n": "What's sitting half finished in your life, and what's really stopping you?", "p": "mind"}, {"d": "2027-01-13", "q": "Comfort zones don't grow. They just get more comfortable.", "a": "", "n": "What's something you'd love to be good at but avoid because you'd be bad at it first?", "p": "mind"}, {"d": "2027-01-14", "q": "Want a different result? Change one input. Just one.", "a": "", "n": "If you could only change one thing about your mornings, what would make the biggest difference?", "p": "mind"}, {"d": "2027-01-15", "q": "You leave a little of yourself in every room. Make it something good.", "a": "", "n": "What do you hope people say about you when you leave the room?", "p": "mind"}, {"d": "2027-01-16", "q": "Not everything that weighs on you is yours to carry.", "a": "", "n": "Whose problem have you been treating like it's yours to fix?", "p": "mind"}, {"d": "2027-01-17", "q": "Slow progress is still faster than standing still.", "a": "", "n": "What are you better at now than you were six months ago, even a little?", "p": "mind"}, {"d": "2027-01-18", "q": "Being honest about what you don't know is the start of knowing it.", "a": "", "n": "What topic do you act like you understand but actually don't?", "p": "mind"}, {"d": "2027-01-19", "q": "A walk won't fix everything. It fixes more than you'd think.", "a": "", "n": "Where do you go, or what do you do, when you need to think clearly?", "p": "mind"}, {"d": "2027-01-20", "q": "What happened to you is part of your story. It isn't the whole thing.", "a": "", "n": "What's a hard thing that happened to you that also made you stronger in some way?", "p": "mind"}, {"d": "2027-01-21", "q": "Ambition is good. Ambition with patience is better.", "a": "", "n": "What do you want so badly that you might be rushing it?", "p": "mind"}, {"d": "2027-01-22", "q": "Clear one small space and your head often follows.", "a": "", "n": "What's one thing in your room or on your phone that's been bugging you for weeks?", "p": "mind"}, {"d": "2027-01-23", "q": "Fear is loud about what could go wrong and silent about what could go right.", "a": "", "n": "What would you do this month if you knew it couldn't go wrong?", "p": "mind"}, {"d": "2027-01-24", "q": "Spend time with people who make you want to grow, not just people who make it easy to stay.", "a": "", "n": "Who do you become around your closest friends, and do you like that version of you?", "p": "mind"}, {"d": "2027-01-25", "q": "Joy doesn't need a reason. Let it in when it shows up.", "a": "", "n": "What small thing always makes you happy, no matter what kind of day it is?", "p": "mind"}, {"d": "2027-01-26", "q": "The work you're proud of usually started as work you were scared of.", "a": "", "n": "What's something you're scared to start now that future you might be proudest of?", "p": "mind"}, {"d": "2027-01-27", "q": "Your best ideas need a little boredom to show up.", "a": "", "n": "What's an idea you had once and never chased that still pops into your head?", "p": "mind"}, {"d": "2027-01-28", "q": "You can't change people. You can change how close you stand.", "a": "", "n": "Who brings out the best in you, and are you spending enough time with them?", "p": "mind"}, {"d": "2027-01-29", "q": "A setback is a detour, not a dead end.", "a": "", "n": "What plan of yours fell apart and led you somewhere better?", "p": "mind"}, {"d": "2027-01-30", "q": "Show up as yourself. The right people will recognize you.", "a": "", "n": "What part of yourself do you tone down around certain people?", "p": "mind"}, {"d": "2027-01-31", "q": "Thinking about your goals is not the same as working on them.", "a": "", "n": "What goal have you been thinking about for months, and what's the first ten-minute step?", "p": "mind"}, {"d": "2027-02-01", "q": "The quiet things you do every day become the loud things people see later.", "a": "", "n": "What do you do every day that future you will thank you for?", "p": "mind"}, {"d": "2027-02-02", "q": "You don't need everyone to understand your path.", "a": "", "n": "If no one ever understood why you chose your path, would you still choose it?", "p": "mind"}, {"d": "2027-02-03", "q": "Your energy is limited. Spend it like money.", "a": "", "n": "What takes up the most energy in your week that you'd never choose on purpose?", "p": "mind"}, {"d": "2027-02-04", "q": "Every day you show up, you tell yourself what matters.", "a": "", "n": "If your calendar from the last month were all someone knew about you, what would they think you care about?", "p": "mind"}, {"d": "2027-02-05", "q": "Breathe before you answer. Most regrets are fast.", "a": "", "n": "What's something you said too fast that you'd take back if you could?", "p": "mind"}, {"d": "2027-02-06", "q": "Feedback is a gift you only get to open by listening.", "a": "", "n": "What criticism stung the most, and what part of it was true?", "p": "mind"}, {"d": "2027-02-07", "q": "Being young isn't a reason to wait. It's a reason to try.", "a": "", "n": "What would you try this year if you weren't worried about looking stupid?", "p": "mind"}, {"d": "2027-02-08", "q": "Easy days are earned on the hard ones.", "a": "", "n": "What hard thing are you doing now that you know will pay off later?", "p": "mind"}, {"d": "2027-02-09", "q": "Who you're becoming matters more than what you're getting.", "a": "", "n": "Describe the person you want to be in three words. Which one are you living least right now?", "p": "mind"}, {"d": "2027-02-10", "q": "Compare your life to your own last month, not someone else's highlight reel.", "a": "", "n": "What's one way you've grown this past month that nobody else noticed?", "p": "mind"}, {"d": "2027-02-11", "q": "Endings make room. Even the sad ones.", "a": "", "n": "What ending in your life are you still not over, and what did it make room for?", "p": "mind"}, {"d": "2027-02-12", "q": "Steady beats intense. Every time.", "a": "", "n": "What do you go all in on and then drop, and what would the steady version look like?", "p": "mind"}, {"d": "2027-02-13", "q": "You're allowed to start over as many times as it takes.", "a": "", "n": "If you could restart one area of your life with what you know now, which would it be?", "p": "mind"}, {"d": "2027-02-14", "q": "Love the people in your life out loud. Yourself included.", "a": "", "n": "Who has loved you in a way you never fully thanked them for?", "p": "mind"}];
  (function () { var n = Q.length; if (!n) return; Q.sort(function (a, b) { return a.d < b.d ? -1 : 1; }); var last = new Date(Q[n - 1].d + 'T12:00:00'), end = window.KZ.addDays(window.KZ.today(), 1), i = 0; for (var d = window.KZ.addDays(last, 1); d <= end && i < 5000; d = window.KZ.addDays(d, 1), i++) { var b = Q[i % n]; Q.push({ d: window.KZ.key(d), q: b.q, a: b.a, n: b.n, p: b.p }); } })();
  var tk = window.KZ.key(window.KZ.today());
  if (!Q.length) Q = [{ d: tk, q: 'Get 1% better than yesterday.', a: '', n: '' }];
  Q.forEach(function (x) { if (/^\s*kaizen\s*$/i.test(x.a || '')) x.a = ''; }); // no "— Kaizen" signature on our own quotes
  Q.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
  var unlocked = Q.filter(function (x) { return x.d <= tk; });
  if (!unlocked.length) unlocked = [Q[0]];
  return { all: Q, unlocked: unlocked, today: unlocked[unlocked.length - 1], dayNo: function (x) { return String(Q.indexOf(x) + 1).padStart(3, '0'); } };
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzdaily-1030.js ==== */
;try {
/* Oct 30 · replaces kzdaily-1026m.js: before 5 PM the question popup says "Tonight's question" (same as Today, index.html). */
/* Oct 26 m · The header on every tab matches Today (the founder): the quote / today's-question button and the gold + (add a goal).
   Today keeps its own (index.html + kzfocus-1025m). On the other tabs this file adds both buttons to #kz-header .kz-hright.
   The quote button opens the same chooser: Quote of the day (the face-down card that flips, then Rate & reflect) or
   Today's question. Everything is saved exactly as Today saves it: kz_qflip, kz_rate, kz_thought, kz_journal, kz_qseen
   is untouched (only Today opens things by itself). Needs window.KZQ (core/kzb-2b8990594e.js) for the quote; without it
   only the + shows. Styles: kzdaily-1026m.css. */
(function () {
  var K = window.KZ; if (!K || K.__kzdaily) return; K.__kzdaily = 1;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var X = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var STAR = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/></svg>';
  function tk() { return K.key(K.today()); }
  function cur() { return window.KZQ && window.KZQ.today; }
  function noscroll(on) {
    if (on) { document.body.classList.add('kz-noscroll'); post({ type: 'pageScroll', on: false }); return; }
    if (!document.querySelector('.kz-qcard, .kzdy-modal:not([hidden]), .kzf-qs, .kz-sheet49:not([hidden])')) { document.body.classList.remove('kz-noscroll'); post({ type: 'pageScroll', on: true }); }
  }
  function changed() { try { if (K.updateStreak) K.updateStreak(); } catch (e) {} post({ type: 'dirty' }); document.dispatchEvent(new CustomEvent('kz:changed')); }

  // ---------- Quote of the day: the card ----------
  function openCard() {
    var q = cur(); if (!q || document.querySelector('.kz-qcard')) return;
    var f = K.get('qflip', '') === tk(), o = document.createElement('div');
    o.className = 'kz-qcard' + (f ? ' up' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Quote of the day');
    o.innerHTML = '<button type="button" class="kz-qc-card" aria-label="' + (f ? 'Quote of the day' : 'Turn the card over') + '">' +
      '<span class="kz-qc-face kz-qc-back" aria-hidden="true"><svg class="kzico" viewBox="200 232 621 559"><path style="stroke:none!important" d="M497 238 L497 368 L410 520 L276 619 Z" fill="#B2B2B7"/><path style="stroke:none!important" d="M497 238 L815 785 L703 718 L497 368 Z" fill="#FFFFFF"/><path style="stroke:none!important" d="M206 785 L815 785 L703 718 L293 720 Z" fill="#DADADF"/></svg><b>KAIZEN</b><i>Tap to turn over</i></span>' +
      '<span class="kz-qc-face kz-qc-front"><span class="kz-qc-l">Quote of the day</span><span class="kz-qc-q"></span><span class="kz-qc-a"></span></span></button>' +
      '<div class="kz-qc-acts"><button type="button" class="kz-btn gold" data-qc="reflect">Rate &amp; reflect</button><button type="button" class="kz-qc-done" data-qc="close">Done</button></div>';
    o.querySelector('.kz-qc-q').textContent = '“' + q.q + '”'; o.querySelector('.kz-qc-a').textContent = q.a ? '— ' + q.a : '';
    document.body.appendChild(o); noscroll(true); try { K.track('kz_quote_card_open', { flipped: f }); } catch (e) {}
    requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('in'); }); });
    var close = function (then) { o.classList.add('out'); setTimeout(function () { o.remove(); noscroll(false); if (then) then(); }, 320); };
    var card = o.querySelector('.kz-qc-card');
    card.addEventListener('click', function () {
      if (o.classList.contains('up')) return;
      o.classList.add('up', 'flip'); card.setAttribute('aria-label', 'Quote of the day'); post({ type: 'haptic', n: 1 }); try { if (K.sound) K.sound(); } catch (e) {}
      K.set('qflip', tk()); post({ type: 'dirty' }); try { K.track('kz_quote_card_flip'); } catch (e) {}
      setTimeout(function () { var b = o.querySelector('[data-qc=reflect]'); if (b) b.focus({ preventScroll: true }); }, 700);
    });
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-qc]'); if (b && b.dataset.qc === 'reflect') close(openRate); else if (b || e.target === o) close(); });
    setTimeout(function () { card.focus({ preventScroll: true }); }, 60);
  }
  K.openQuoteCard = K.openQuoteCard || openCard;

  // ---------- popups: Rate & reflect, Today's question (same look as Today's) ----------
  function modal(inner, label) {
    var m = document.createElement('div'); m.className = 'kz-qmodal kzdy-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', label);
    m.innerHTML = '<div class="kz-qm-in">' + inner + '</div>'; document.body.appendChild(m); noscroll(true);
    var close = function () { if (!m.isConnected) return; m.remove(); noscroll(false); };
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-dy="close"]')) close(); });
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    setTimeout(function () { var c = m.querySelector('[data-dy="close"]'); if (c) c.focus({ preventScroll: true }); }, 30);
    return { el: m, close: close };
  }
  function openRate() {
    var q = cur(); if (!q) return; var day = tk(), stars = (K.get('rate', {}) || {})[day] || 0;
    var M = modal('<div class="kz-sheet-top"><span class="kz-label49 gold">Quote of the day</span><button type="button" class="kz-iconbtn" data-dy="close" aria-label="Close">' + X + '</button></div>' +
      '<blockquote class="kz-qm-quote"><p>' + esc('“' + q.q + '”') + '</p><cite>' + (q.a ? esc('— ' + q.a) : '') + '</cite></blockquote>' +
      '<div class="kz-qm-rate"><span class="kz-label49">How much did it land?</span><div class="kz-stars49" role="radiogroup" aria-label="Rate today\'s quote">' +
      [1, 2, 3, 4, 5].map(function (v) { return '<button type="button" role="radio" aria-checked="false" data-v="' + v + '" aria-label="' + v + ' star' + (v > 1 ? 's' : '') + '">' + STAR + '</button>'; }).join('') + '</div></div>' +
      '<label class="kz-field49"><span class="kz-label49">Your take <em>(optional)</em></span><textarea data-dy="note" rows="3" maxlength="600" placeholder="What does it mean for your day?"></textarea></label>' +
      '<button type="button" class="kz-btn gold" data-dy="save" disabled>Save to my journal</button><p class="kz-note49" data-dy="msg" aria-live="polite"></p>', 'Quote of the day');
    var el = M.el, note = el.querySelector('[data-dy="note"]'), save = el.querySelector('[data-dy="save"]'), msg = el.querySelector('[data-dy="msg"]');
    note.value = (K.get('thought', {}) || {})[day] || ''; msg.textContent = stars ? 'Saved. You can change it any time today.' : ''; save.textContent = stars ? 'Update' : 'Save to my journal';
    var paint = function () { el.querySelectorAll('[data-v]').forEach(function (b) { var on = +b.dataset.v <= stars; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.v === stars)); }); save.disabled = !stars && !note.value.trim(); };
    paint();
    el.querySelector('.kz-stars49').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; stars = +b.dataset.v; paint(); post({ type: 'tick' }); });
    note.addEventListener('input', paint);
    save.addEventListener('click', function () {
      var r = K.get('rate', {}) || {}, t = K.get('thought', {}) || {}, v = note.value.trim();
      if (stars) r[day] = stars; K.set('rate', r);
      if (v) t[day] = v; else delete t[day]; K.set('thought', t);
      changed(); save.textContent = 'Update'; msg.textContent = 'Saved to Quote notes in your journal.';
      try { K.track('kz_quote_rated', { stars: stars, note: !!v }); } catch (e) {} post({ type: 'haptic', n: 2 });
      setTimeout(M.close, 1200);
    });
  }
  function openQuestion() {
    var q = cur(), day = tk(), ans = function () { return ((K.get('journal', {}) || {})[day] || '').trim(); };
    var early = new Date().getHours() < 17, LBL = early ? 'Tonight\u2019s question' : 'Today\u2019s question';   // Oct 30: the questions ask about "today"
    var PRIV = early ? 'Think about it today and answer tonight. Private to you, saved to your journal.' : 'Private to you. It\'s saved to your journal next to today\'s quote.';
    var M = modal('<div class="kz-sheet-top"><span class="kz-label49 gold">' + LBL + '</span><button type="button" class="kz-iconbtn" data-dy="close" aria-label="Close">' + X + '</button></div>' +
      '<h2 class="kz-rq" id="kzdy-rq">' + esc((q && q.n) || 'What did the quote change for you today?') + '</h2>' +
      '<textarea class="kz-jbox kz-rbox" data-dy="ta" rows="4" maxlength="2000" placeholder="Anything on your mind." aria-labelledby="kzdy-rq"></textarea>' +
      '<button type="button" class="kz-btn gold" data-dy="save" disabled>Save to my journal</button><p class="kz-note49" data-dy="msg" aria-live="polite"></p>', LBL);
    M.el.classList.add('kz-rmodal');
    var el = M.el, ta = el.querySelector('[data-dy="ta"]'), save = el.querySelector('[data-dy="save"]'), msg = el.querySelector('[data-dy="msg"]');
    ta.value = ans(); msg.textContent = ans() ? 'Saved. You can change it any time today.' : PRIV; save.textContent = ans() ? 'Update' : 'Save to my journal';
    ta.addEventListener('input', function () { var v = ta.value.trim(); save.disabled = !v || v === ans(); });
    save.addEventListener('click', function () {
      var v = ta.value.trim(); if (!v) return;
      var m = K.get('journal', {}) || {}; m[day] = v; K.set('journal', m); changed();
      try { K.track('kz_reflection_saved', { length: v.length }); } catch (e) {} post({ type: 'haptic', n: 2 });
      save.textContent = 'Update'; save.disabled = true; msg.textContent = 'Saved to your journal.';
      setTimeout(M.close, 1100);
    });
    try { K.track('kz_question_open'); } catch (e) {}
  }
  K.openQuestion = K.openQuestion || openQuestion;

  // ---------- the chooser (same sheet as Today's) ----------
  function chooser() {
    if (document.querySelector('.kzf-qs')) return;
    var q = cur(), day = tk(), flipped = K.get('qflip', '') === day, rated = (K.get('rate', {}) || {})[day], answered = !!((K.get('journal', {}) || {})[day] || '').trim();
    var s = document.createElement('div'); s.className = 'kzf-qs kzdy-qs'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'Quote and question');
    s.innerHTML = '<div class="kzf-qs-in"><button type="button" data-q="q"><b>Quote of the day' + (rated ? ' <i>' + rated + '★</i>' : flipped ? ' <i>✓</i>' : '') + '</b><span>' + esc(flipped ? '“' + q.q + '”' : 'Tap to turn over today’s card') + '</span></button>' +
      '<button type="button" data-q="a"><b>Today\'s question' + (answered ? ' <i>✓</i>' : '') + '</b><span>' + esc(q.n || '') + '</span></button>' +
      '<button type="button" class="kzf-qs-x" data-q="x">Close</button></div>';
    document.body.appendChild(s); noscroll(true);
    var pane = s.querySelector('.kzf-qs-in'), H = pane.getBoundingClientRect().height || 300, key = {};
    var put = function (y) { pane.style.transform = 'translateY(' + y.toFixed(1) + 'px)'; s.style.backgroundColor = 'rgba(0,0,0,' + (0.55 * Math.max(0, Math.min(1, 1 - y / H))).toFixed(3) + ')'; };
    var spring = function (a, b, fn, end) { if (K.spring && !calm) return K.spring(key, a, b, fn, 'snappy', end); fn(b); if (end) end(); return { v: 0 }; };
    put(calm ? 0 : H); spring(H, 0, put);
    var gone = false, close = function (then) { if (gone) return; var fin = function () { if (gone) return; gone = true; s.remove(); noscroll(false); if (then) then(); }; spring(0, H + 90, function (y) { put(y); if (y >= H) fin(); }, fin); };
    var y0 = null, dy = 0, t0 = 0;
    pane.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; t0 = Date.now(); dy = 0; }, { passive: true });
    pane.addEventListener('touchmove', function (e) { if (y0 == null) return; var x = e.touches[0].clientY - y0; dy = x >= 0 ? x : -(1 - 1 / (0.55 * -x / H + 1)) * H; put(dy); }, { passive: true });
    pane.addEventListener('touchend', function () { if (y0 == null) return; var v = dy / Math.max(1, Date.now() - t0) * 1000; y0 = null; if (dy > H * 0.3 || v > 900) close(); else spring(dy, 0, put); });
    s.addEventListener('click', function (e) {
      var b = e.target.closest('[data-q]'); if (!b && e.target !== s) return;
      if (!b) { close(); return; }
      var t = b.getAttribute('data-q'); close(function () { if (t === 'q') openCard(); else if (t === 'a') openQuestion(); });
    });
    var f = s.querySelector('button'); if (f) f.focus({ preventScroll: true });
  }

  // ---------- the header buttons ----------
  var QI = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/></svg>';
  var PI = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
  function place() {
    if (document.getElementById('kz-today-s1')) return;   // Today has its own
    var hr = document.querySelector('#kz-header .kz-hright'); if (!hr) return;
    var burger = hr.querySelector('.kz-burger');
    if (!hr.querySelector('.kz-hadd') && K.openAdd) {
      var a = document.createElement('button'); a.type = 'button'; a.className = 'kz-hadd kzdy-add'; a.setAttribute('aria-label', 'Add a goal'); a.innerHTML = PI;
      a.addEventListener('click', function () { try { K.openAdd(); } catch (e) {} });
      hr.insertBefore(a, burger || null);
    }
    if (cur() && !hr.querySelector('.kzf-q')) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'kz-chip kzf-q kzdy-q'; b.setAttribute('aria-label', 'Quote of the day and today\'s question'); b.innerHTML = QI;
      b.addEventListener('click', chooser); hr.insertBefore(b, hr.firstChild);
    }
    document.documentElement.classList.add('kzdy-on');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(place, 0); }); else setTimeout(place, 0);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztidy-1027x.js ==== */
;try {
/* Oct 27 x · the founder's tidy-ups (styles: kztidy-1027x.css)
   1. Swipe a goal left: Edit + Delete. The Archive button becomes Edit (opens the goal's own editor, same as ••• → Edit).
   2. Archive is retired: "Archived goals" links only show while something is still archived, so old ones can be restored.
   (LATER divider → plain line and the glass checks are CSS only.) */
(function () {
  var K = window.KZ; if (!K || K.__kztidy) return; K.__kztidy = 1;
  var PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>';
  function patch(root) {
    [].forEach.call((root || document).querySelectorAll('.kz-gswipe .arch[data-kz-sw-arch]'), function (b) {
      var id = b.getAttribute('data-kz-sw-arch'); b.removeAttribute('data-kz-sw-arch');
      b.className = 'edit'; b.setAttribute('data-kz-sw-edit', id); b.innerHTML = PEN + 'Edit';
    });
  }
  function archLinks() {
    var n = 0; try { n = (K.archived() || []).length; } catch (e) {}
    document.documentElement.classList.toggle('kz-has-arch', n > 0);
  }
  patch(); archLinks();
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && (n.querySelector('.kz-gswipe .arch') || n.matches('.kz-gswipe, .kz-gswipe *'))) { patch(n.closest('.kz-goal') || n); } }
  }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('kz:changed', function () { setTimeout(archLinks, 0); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kz-sw-edit]'); if (!b) return;
    e.stopPropagation(); e.preventDefault();
    var c = b.closest('.kz-goal'), ed = c && c.querySelector('.kz-gmenu [data-kz-edit]');
    document.body.click();   // closes the open swipe the same way a tap elsewhere does
    if (ed) setTimeout(function () { ed.click(); var box = c.isConnected && c.querySelector('.kz-editbox:not([hidden])'); if (box) box.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 200);
  }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsurf-1028.js ==== */
;try {
/* Oct 27 z · see kzsurf-1027z.css. Groups Plan's to-do rows (a group starts at a row with a rounded top corner and ends at a
   row with a rounded bottom corner) and tells each row the group's height and its offset, so one gradient spans the group. */
(function () {
  if (window.__kzsurf) return; window.__kzsurf = 1;   /* Oct 28: replaces kzsurf-1027z.js — Plan's to-dos (not only its plan tasks) join the card groups, so a plan task followed by a to-do no longer gets a full-width edge line between them */
  var raf = 0;
  function run() {
    raf = 0;
    var rows = [].filter.call(document.querySelectorAll('li.kz-todo.plan, [data-p="day-list"] li.kz-todo'), function (x) { return x.offsetParent !== null; }), grp = [];
    // Plan puts each to-do into its part of the day with CSS order, so group in the order they appear on screen, not DOM order
    var tops = new Map(); rows.forEach(function (x) { tops.set(x, x.offsetTop); }); rows.sort(function (a, b) { return tops.get(a) - tops.get(b); });
    var flush = function () {
      if (!grp.length) return;
      var top = grp[0].getBoundingClientRect().top, bot = grp[grp.length - 1].getBoundingClientRect().bottom, h = Math.max(1, Math.round(bot - top));
      grp.forEach(function (r, i) { if (!r.classList.contains('kzs-row')) r.classList.add('kzs-row'); r.__kza = 1; if (r.classList.contains('kzs-auto')) r.classList.remove('kzs-auto');   /* a row of a card is never a card of its own (kzauto) */
        r.style.setProperty('--kzs-h', h); r.style.setProperty('--kzs-y', Math.round(r.getBoundingClientRect().top - top));
        r.classList.toggle('kzs-first', i === 0); r.classList.toggle('kzs-last', i === grp.length - 1);
      });
      grp = [];
    };
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], cs = getComputedStyle(r);
      if (r.offsetParent === null) continue;
      var tl = parseFloat(cs.borderTopLeftRadius) > 0, bl = parseFloat(cs.borderBottomLeftRadius) > 0;
      if (tl) flush();
      grp.push(r);
      if (bl) flush();
    }
    flush();
  }
  function soon() { if (!raf) raf = requestAnimationFrame(run); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', soon); document.addEventListener('DOMContentLoaded', soon); soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzauto-1028b.js ==== */
;try {
/* Oct 28 b · replaces kzauto-1028.js: scans in the next frame, not 120 ms later.
   Oct 28 · replaces kzauto-1027.js: remembers panels it already judged (it re-measured hundreds of them 120 ms after every
   change, right in the middle of a check-off glide). */
/* Oct 27 · the founder: "update all these tabs that are hidden behind buttons to have the gradient pill background".
   Panels that only appear after a tap (day details on Progress, sheets, pickers, editors…) are too many to list, so any card
   drawn flat in the old greys (#1C1C1E / #2C2C2E family, rounded, card-sized) gets the to-do card surface the moment it
   shows up (class kzs-auto, styles in kzauto-1027.css). Skipped: anything inside a card that already has the surface (so
   stacked rows never become separate pills), buttons/inputs, small chips, and the Instagram-style ••• sheet's own groups. */
(function () {
  if (window.__kzauto) return; window.__kzauto = 1;
  var SEL = 'div, section, article, li, nav, form, a, aside, details, ul', SURF = '.kzs-auto, .kz-rows, .kzq-list, .kz-plancard, .kzsw, .kzs, .kzh, .kzgv, .kzgp, .kzrd, .kz-todo.plan';
  function flat(cs) {
    if (cs.backgroundImage !== 'none') return false;
    var m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?/.exec(cs.backgroundColor); if (!m) return false;
    var r = +m[1], g = +m[2], b = +m[3], a = m[4] === undefined ? 1 : +m[4];
    return a >= .8 && r >= 18 && r <= 58 && Math.abs(r - g) <= 6 && Math.abs(g - b) <= 8;
  }
  function scan() {
    t = 0;
    var els = document.body.querySelectorAll(SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.classList.contains('kzs-auto') || el.__kza || el.__kzn === el.className) continue;   // Oct 28: a panel already judged not-flat is skipped until its class changes
      if (el.matches(SURF)) { el.__kza = 1; continue; }
      var bw = el.offsetWidth, bh = el.offsetHeight; if (bw < 140 || bh < 40) continue;
      var cs = getComputedStyle(el); if (!flat(cs) || parseFloat(cs.borderTopLeftRadius) < 10) { el.__kzn = el.className; continue; }
      var p = el.parentElement && el.parentElement.closest(SURF); if (p) { el.__kza = 1; continue; }
      el.classList.add('kzs-auto');
    }
  }
  var t = 0; function soon() { if (!t) t = requestAnimationFrame(scan); }   // Oct 28 b: same frame (it landed 120 ms+ late: a flat card turning into a gradient one you could see)
  // Nov 15 (smoother): changes inside the Today list, the Growth scene and the quit prompt never contain grey cards, so they
  // don't trigger a full-page scan (it re-read every panel in the middle of each check-off)
  var QUIET = '#kzt2, #kz-today-s1 > .kz-wrap49, .kzmx-sc, #kzqp, .kz-week7, .kzpc-heat';
  function quiet(n) { var e = n && (n.nodeType === 1 ? n : n.parentElement); return !!(e && e.closest && e.closest(QUIET)); }
  new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { if (!quiet(m[i].target)) { soon(); return; } } }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('click', function (e) { if (!quiet(e.target)) soon(); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
  addEventListener('load', soon);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kznoterem-1103.js ==== */
;try {
/* Nov 3 · kznoterem-1103 = 1029 + the founder: "send the quit reminders, the to-do reminders and the goals and habits reminders
   separately so they look cleaner". Each reminder time now goes out as up to three notifications, only the ones with
   something left: Goals and habits (Kaizen 66 first), To-dos and plan, and from 9 PM the quit check-in (quit habits are
   still never named). Same times, same settings, same 'stop once it's all done'. The sheet's Next reminder shows all three. */
/* Oct 29 · replaces kznoterem-1028b.js: only the Reminders sheet wording is clearer (Notes to self). */
/* Oct 28 b · kznoterem-1028b.js replaces kznoterem-1028.js: the founder got a note he didn't pick — the rotating "Remind me of my
   notes" was still on next to his chosen note's reminder. While any note has its own reminder, the rotation pauses (and
   says so); its text now says it sends a different note each time.
   Oct 28 · kznoterem-1028.js replaces kznoterem-1027.js. the founder: "allow you to choose which note is the one you get reminded of
   and allow it to be multiple at different times". Each note can carry its own reminders (Edit note → "Remind me of this
   note": any number of times, each Once · Daily · Every 2 days · Weekly), saved as kz_noterems { noteId: [{ at: 'HH:MM',
   f: 'once'|'daily'|'2d'|'weekly', d0: 'YYYY-MM-DD' }] }. They go to the phone with the other reminders (ids "kzn-np-…",
   that note's own text); Journal → Notes shows a bell with the times on each such note. The rotating "Remind me of my notes"
   switch below is unchanged.
   Oct 27 · the founder: "in Reminders you can also get notifications for your notes to self; set how often in Reminders, and in
   the Notes tab set if you want them or not. And clean up the notifications so they're a list of what you haven't done."
   - Settings kz_noterem { on, freq: 'daily' | '2d' | 'weekly', at: 'HH:MM' }. Notes tab (Journal → Notes): a "Remind me of
     my notes" switch. Me → Reminders: a "Notes to self" section (Off · Daily · Every 2 days · Weekly, and the time).
   - Note reminders go out with the rest (bridge 'notifySync', ids "kzn-note-…"): title "Note to self", body = one of your
     notes, newest first, taking turns. At most 7 are scheduled ahead; the task reminders keep the rest of the 50.
   - Task reminders: the body is rewritten as a list, one thing per line ("• Stretch 10 minutes"), Kaizen 66 first, up to 6
     then "+N more", built from K.notifyLeft for that reminder's day (kznotify-1025r), so it lists exactly what's left.
   kznotify-1025r is untouched: its message to the phone is adjusted on the way out. Styles: kznoterem-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kznoterem) return; K.__kznoterem = 1;   // 1103 replaces 1029
  var esc = K.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var DEF = { on: 0, freq: 'daily', at: '12:00' }, STEP = { daily: 1, '2d': 2, weekly: 7 };
  function cfg() { var c = K.get('noterem', null) || {}; for (var k in DEF) if (!(k in c)) c[k] = DEF[k]; return c; }
  function save(c) { K.set('noterem', c); resync(); }
  function resync() {   // kznotify skips a send when its own list hasn't changed, so the full message is sent from here
    clearTimeout(rt); rt = setTimeout(function () {
      var s = K.notifySettings ? K.notifySettings() : { on: 0 }, items = []; try { items = K.notifyPlan ? K.notifyPlan() : []; } catch (e) {}
      var m = rewrite({ type: 'notifySync', on: !!s.on, ask: false, items: items });
      try { (raw || window.webkit.messageHandlers.kaizen.postMessage.bind(window.webkit.messageHandlers.kaizen))(m); } catch (e) {}
    }, 300);
  }
  var rt = 0;
  function pad(n) { return String(n).padStart(2, '0'); }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmt(t) { var p = String(t).split(':'), h = +p[0], m = +p[1] || 0; return (h % 12 || 12) + (m ? ':' + pad(m) : '') + (h >= 12 ? ' PM' : ' AM'); }

  function noteItems(now) {
    var c = cfg(), notes = (K.notes ? K.notes() : []) || [];
    if (!c.on || !notes.length || pinned()) return [];   // Oct 28 b: notes with their own reminders replace the rotation
    var p = String(c.at || '12:00').split(':'), step = STEP[c.freq] || 1, out = [], d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var first = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate(), +p[0] || 12, +p[1] || 0); if (first <= now) first.setDate(first.getDate() + 1);
    // which note: keep turns stable by the day number, so a resync doesn't reshuffle what you'll see
    for (var i = 0; out.length < 7 && i < 70; i++) {
      var at = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i * step, first.getHours(), first.getMinutes());
      var dayN = Math.floor(at.getTime() / 864e5), n = notes[dayN % notes.length], txt = String(n.txt || '').replace(/\s+/g, ' ').trim();
      if (!txt) continue;
      out.push({ id: 'kzn-note-' + key(at).replace(/-/g, '') + '-' + pad(at.getHours()) + pad(at.getMinutes()), at: at.getTime(), title: 'Note to self', body: txt.length > 220 ? txt.slice(0, 217) + '…' : txt });
    }
    return out;
  }
  // ---------- Oct 28: reminders on a chosen note ----------
  var FQ = { once: 0, daily: 1, '2d': 2, weekly: 7 }, FQN = { once: 'Once', daily: 'Daily', '2d': 'Every 2 days', weekly: 'Weekly' };
  function rems() { var r = K.get('noterems', null); return r && typeof r === 'object' ? r : {}; }
  function remsFor(id) { var r = rems()[id]; return Array.isArray(r) ? r.filter(function (x) { return x && /^\d{2}:\d{2}$/.test(x.at) && x.f in FQ; }) : []; }
  function pinned() { var ns = (K.notes ? K.notes() : []) || []; for (var i = 0; i < ns.length; i++) if (remsFor(ns[i].id).length) return true; return false; }
  function setRems(id, list) { var r = rems(); if (list && list.length) r[id] = list; else delete r[id]; K.set('noterems', r); resync(); }
  function dayOf(k) { var p = String(k || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function pinItems(now) {
    var notes = (K.notes ? K.notes() : []) || [], all = [], horizon = now.getTime() + 7.5 * 864e5;
    notes.forEach(function (n) {
      remsFor(n.id).forEach(function (r) {
        var p = r.at.split(':'), d = dayOf(r.d0) || new Date(now.getFullYear(), now.getMonth(), now.getDate()), step = FQ[r.f];
        var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0], +p[1]);
        if (step) { var guard = 0; while (t <= now && guard++ < 400) t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + step, +p[0], +p[1]); }
        var txt = String(n.txt || '').replace(/\s+/g, ' ').trim(); if (!txt) return;
        for (var i = 0; i < 8 && t.getTime() < horizon; i++) {
          if (t > now) all.push({ id: 'kzn-np-' + String(n.id).replace(/[^A-Za-z0-9]/g, '').slice(0, 14) + '-' + key(t).replace(/-/g, '') + pad(t.getHours()) + pad(t.getMinutes()), at: t.getTime(), title: 'Note to self', body: txt.length > 220 ? txt.slice(0, 217) + '…' : txt });
          if (!step) break; t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + step, +p[0], +p[1]);
        }
      });
    });
    all.sort(function (a, b) { return a.at - b.at; });
    var seen = {}; return all.filter(function (x) { if (seen[x.id]) return false; seen[x.id] = 1; return true; }).slice(0, 24);
  }
  function remText(list) { return list.map(function (r) { return fmt(r.at) + (r.f === 'once' ? ' · ' + (dayOf(r.d0) ? dayOf(r.d0).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '') : ' ' + (r.f === 'weekly' && dayOf(r.d0) ? 'every ' + dayOf(r.d0).toLocaleDateString('en-US', { weekday: 'short' }) : FQN[r.f].toLowerCase())); }).join(' · '); }
  K.noteReminders = remsFor;

  function listBody(it) {
    var m = /^kzn-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(it.id || ''); if (!m || !K.notifyLeft || !K.notifySettings) return it;
    var day = new Date(+m[1], +m[2] - 1, +m[3]), dk = m[1] + '-' + m[2] + '-' + m[3], slot = (+m[4]) * 60 + (+m[5]);
    var t = K.today ? K.today() : new Date(), ahead = Math.round((day - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    var l; try { l = K.notifyLeft(dk, K.notifySettings(), ahead); } catch (e) { return it; }
    var items = [];
    if (l.k66) items.push('Focus Habit: ' + l.k66.name);
    if (slot >= 21 * 60 && l.quit) items.push(l.quit === 1 ? 'Quit check-in' : l.quit + ' quit check-ins');
    (l.names || []).forEach(function (x) { items.push(x); });
    if (!items.length) return it;
    it.body = l.k66 ? 'Including your focus habit.' : 'Open Kaizen to check them off.';   // Nov 10 (v1): counts in the title, never a list
    return it;
  }
  // Nov 3 · one reminder time → separate notifications per kind
  function groups(it) {
    var m = /^kzn-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(it.id || ''); if (!m || !K.notifyLeft || !K.notifySettings) return null;
    var day = new Date(+m[1], +m[2] - 1, +m[3]), dk = m[1] + '-' + m[2] + '-' + m[3], slot = (+m[4]) * 60 + (+m[5]), s = K.notifySettings();
    var t = K.today ? K.today() : new Date(), ahead = Math.round((day - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    var l; try { l = K.notifyLeft(dk, s, ahead); } catch (e) { return null; }
    var todo = [];
    if (s.inc && s.inc.todos) {
      try { var p = K.plan ? K.plan(dk) : null; (p && p.items || []).forEach(function (x) { if (!x.done) todo.push(x.txt); }); } catch (e) {}
      try { (K.todosFor ? K.todosFor(dk) : []).forEach(function (x) { if (!x.done) todo.push(x.txt); }); } catch (e) {}
    }
    var names = l.names || [], hab = names.slice(0, Math.max(0, names.length - todo.length)), tdo = names.slice(names.length - todo.length);
    var list = function (a) { var sh = a.slice(0, 6).map(function (x) { return '• ' + String(x).slice(0, 60); }); if (a.length > 6) sh.push('+' + (a.length - 6) + ' more'); return sh.join('\n').slice(0, 400); };
    var out = [], dn = Math.round(day / 864e5), turn = function (a) { return a[(dn + Math.floor(slot / 60)) % a.length]; }, sl0 = K.notifySlots ? K.notifySlots(s)[0] : -1;
    // Dec 21 (the founder): the first reminder of the day, before 3 PM, is about today's focus habit. Later ones are about what's left.
    if (slot === sl0 && slot < 15 * 60 && (l.k66 || hab.length || tdo.length)) {
      var parts = []; if (hab.length) parts.push(hab.length === 1 ? '1 habit' : hab.length + ' habits'); if (tdo.length) parts.push(tdo.length === 1 ? '1 to-do' : tdo.length + ' to-dos');
      if (l.k66) {
        var nx = null; try { nx = window.KZOAK && KZOAK.next(Math.max(0, l.k66.day - 1)); } catch (e) {}
        var tree = !nx ? 'One check-off helps your tree grow.' : nx.left === 1 ? 'Your tree reaches its next stage with this check-off.' : nx.left + ' more check-offs until your tree’s next stage.';
        out.push({ id: it.id + '-h', at: it.at, title: 'Focus Habit · Day ' + l.k66.day, body: parts.length && dn % 2 ? 'You also have ' + parts.join(' and ') + ' today.' : tree });
      } else out.push({ id: it.id + '-h', at: it.at, title: parts.join(' and ') + ' today', body: turn(['Start with the smallest one.', 'Two minutes counts.', 'One check-off gets you going.']) });
      return out;
    }
    var hl = (l.k66 ? ['Focus Habit: ' + l.k66.name] : []).concat(hab);
    // Nov 11 (v1): counts only, never the list
    if (hl.length) out.push({ id: it.id + '-h', at: it.at, title: (l.k66 && !hab.length ? 'Focus Habit · Day ' + l.k66.day + ' still open' : hl.length === 1 ? '1 goal left today' : hl.length + ' goals and habits left'), body: l.k66 && !hab.length ? turn(['One check-off helps your tree grow.', 'There’s still time today.', 'Two minutes counts.']) : l.k66 ? turn(['Including your focus habit.', 'Start with your focus habit.', 'Your focus habit is one of them.']) : turn(['Open Kaizen to check them off.', 'There’s still time today.', 'Even one counts.']) });
    if (tdo.length) out.push({ id: it.id + '-t', at: it.at + 1, title: tdo.length === 1 ? '1 to-do left' : tdo.length + ' to-dos left', body: 'Open Kaizen to check them off.' });
    if (slot >= 21 * 60 && l.quit) out.push({ id: it.id + '-q', at: it.at + 2, title: l.quit === 1 ? 'Quit check-in' : l.quit + ' quit check-ins', body: 'Clean today, or slipped? Tap to check in.' });
    return out;
  }
  K.notifyGroups = groups;
  function rewrite(msg) {
    if (!msg || msg.type !== 'notifySync') return msg;
    var now = new Date(), notes = pinItems(now).concat(noteItems(now)), items = [];
    (msg.items || []).filter(function (x) { return !/^kzn-(note|np)-/.test(x.id); }).forEach(function (x) { var g = null; try { g = groups(x); } catch (e) {} if (g) items = items.concat(g); else items.push(listBody(x)); if (x.open === 'tonight' && x.q) items.push({ id: x.id + '-q', at: x.at, title: 'Tonight’s question', body: '“' + x.q + '” Tap to answer.', open: 'tonight' }); });   // Dec 4 · its own notification, opens How was today?
    var bk = items.filter(function (x) { return /^kzn-back-/.test(x.id); }); items = bk.concat(items.filter(function (x) { return bk.indexOf(x) < 0; }));   // the welcome back lines are never the ones cut
    items = items.slice(0, Math.max(0, 50 - notes.length)).concat(notes).sort(function (a, b) { return a.at - b.at; });
    msg.items = items; msg.on = !!(msg.on || notes.length);
    return msg;
  }
  // adjust the reminder message on its way to the phone
  var h = null; try { h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen; } catch (e) {}
  var raw = null;
  if (h && h.postMessage && !h.__kznr) {
    raw = h.postMessage.bind(h);
    try { h.postMessage = function (m) { try { m = rewrite(m); } catch (e) {} return raw(m); }; h.__kznr = 1; } catch (e) { raw = null; }
  }
  // with task reminders off, notes still need a message of their own
  function send() {
    var notes = pinItems(new Date()).concat(noteItems(new Date())); if (!raw && !h) return;
    var m = { type: 'notifySync', on: !!notes.length, ask: false, items: notes };
    try { (raw || h.postMessage.bind(h))(m); } catch (e) {}
  }
  K.noteRemind = cfg;

  // ---------- Me → Reminders: "Notes to self" ----------
  function chip(on, v, label) { return '<button type="button" class="kzn-chip' + (on ? ' on' : '') + '" data-nr-f="' + v + '" aria-pressed="' + !!on + '">' + label + '</button>'; }
  function section() {
    var c = cfg(), cur = c.on ? c.freq : 'off';
    return '<p class="kzn-lab">Notes to self</p><p class="kznr-hint">' + (pinned() ? 'Off for now: you set a reminder on a specific note, so that note comes instead.' : 'Get one of your own notes as a reminder, a different one each time. Want one note at a set time? Open it in Journal → Notes, tap Edit, then Add a reminder.') + '</p><div class="kzn-seg kznr-seg">' +
      chip(cur === 'off', 'off', 'Off') + chip(cur === 'daily', 'daily', 'Daily') + chip(cur === '2d', '2d', 'Every 2 days') + chip(cur === 'weekly', 'weekly', 'Weekly') + '</div>' +
      (c.on ? '<div class="kzn-card"><label class="kzn-row"><span>Time</span><input type="time" data-nr-at value="' + esc(c.at) + '"></label></div>' : '');
  }
  function paintPreview() {   // the sheet's "Next reminder" card shows the same list the phone will show
    [].forEach.call(document.querySelectorAll('.kzn-sheet .kzn-prev'), function (pv) {
      if (!pv.querySelector('b')) return;
      var gs = null, at = 0; try { var pl = K.notifyPlan ? K.notifyPlan() : []; if (pl[0]) { at = pl[0].at; gs = groups(pl[0]); } } catch (e) {}
      if (!gs || !gs.length) return;
      var when = new Date(at).toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' });
      var html = gs.map(function (g) { return '<div class="kznr-one kzios"><img class="kzios-ic" src="/kzi-icon.png" alt=""><div class="kzios-tx"><div class="kzios-top"><b>' + esc(g.title) + '</b><span class="kzios-w">' + esc(when) + '</span></div><span class="kznr-list">' + esc(g.body) + '</span></div></div>'; }).join('');
      if (pv.__h !== html) { pv.__h = html; pv.innerHTML = html; pv.classList.add('kznr-split'); }
    });
  }
  function paintSheet() {
    paintPreview();
    [].forEach.call(document.querySelectorAll('.kzn-sheet .kzsw'), function (sh) {
      var box = sh.querySelector('.kznr'), html = section();
      if (!box) { box = document.createElement('div'); box.className = 'kznr'; var acts = sh.querySelector('.kzsw-acts') || sh.querySelector('.kzsw-btn'); acts = acts && acts.closest('.kzsw-acts') || acts; if (acts && acts.parentNode === sh) sh.insertBefore(box, acts); else sh.appendChild(box); }
      if (box.__h !== html) { box.__h = html; box.innerHTML = html; }
    });
  }
  // ---------- Journal → Notes: "Remind me of my notes" ----------
  function paintNotes() {
    var nw = document.querySelector('.kznt-new'); if (!nw || !nw.parentNode) return;
    var row = document.querySelector('.kznr-notes'), c = cfg();
    if (!row) { row = document.createElement('label'); row.className = 'kznr-notes'; nw.parentNode.insertBefore(row, nw.nextSibling); }
    var html = '<span><b>Remind me of my notes</b><small>' + (c.on && pinned() ? 'Paused: the notes you set reminders on come instead' : c.on ? ({ daily: 'Daily', '2d': 'Every 2 days', weekly: 'Weekly' }[c.freq] || 'Daily') + ' at ' + fmt(c.at) + ' · a different note each time. For one note, open it and add a reminder' : 'Off · a different note each time. For one note, open it and add a reminder') + '</small></span>' +
      '<input type="checkbox" class="kz-sw49" data-nr-on' + (c.on ? ' checked' : '') + ' aria-label="Remind me of my notes">';
    if (row.__h !== html) { row.__h = html; row.innerHTML = html; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nr-f]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var c = cfg(), v = b.getAttribute('data-nr-f');
    if (v === 'off') c.on = 0; else { c.on = 1; c.freq = v; }
    save(c); paintSheet(); paintNotes();
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.matches) return;
    if (t.matches('[data-nr-on]')) { var c = cfg(); c.on = t.checked ? 1 : 0; save(c); paintNotes(); paintSheet(); if (t.checked && !(K.notifySettings && K.notifySettings().on)) { try { var hh = window.webkit.messageHandlers.kaizen; (raw || hh.postMessage.bind(hh))({ type: 'notifySync', on: true, ask: true, items: noteItems(new Date()) }); } catch (er) {} } }
    else if (t.matches('[data-nr-at]') && t.value) { var c2 = cfg(); c2.at = t.value; save(c2); paintNotes(); }
  }, true);
  document.addEventListener('kz:notes', function () { resync(); paintNotes(); });
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; paintSheet(); paintNotes(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kznr, .kznr-notes')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  soon();

  // ---------- Oct 28: "Remind me of this note" in the note editor ----------
  var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>';
  var XS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  var cur = null;   // { id, draft: [...], dirty }
  function todayKey() { var t = K.today ? K.today() : new Date(); return key(t); }
  function nextHour() { var d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1); return pad(d.getHours()) + ':00'; }
  function onceDay(at) { var p = at.split(':'), d = new Date(), t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +p[0], +p[1]); if (t <= d) t.setDate(t.getDate() + 1); return key(t); }
  function rowHTML(r, i) {
    var chips = ['once', 'daily', '2d', 'weekly'].map(function (f) { var on = r.f === f; return '<button type="button" class="kznt-chip' + (on ? ' on' : '') + '" data-nrp-f="' + f + '" data-i="' + i + '" aria-pressed="' + on + '">' + FQN[f] + '</button>'; }).join('');
    return '<div class="kznrp-row"><div class="kznrp-top"><input type="time" class="kznrp-at" data-i="' + i + '" value="' + esc(r.at) + '" aria-label="Reminder time"><span class="kznrp-when">' + esc(r.f === 'once' ? 'on ' + (dayOf(r.d0) ? dayOf(r.d0).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) : '') : r.f === 'weekly' && dayOf(r.d0) ? 'every ' + dayOf(r.d0).toLocaleDateString('en-US', { weekday: 'short' }) : '') + '</span>' +
      '<button type="button" class="kznrp-x" data-nrp-x="' + i + '" aria-label="Remove this reminder">' + XS + '</button></div><div class="kznrp-fq" role="group" aria-label="How often">' + chips + '</div></div>';
  }
  function paintPin() {
    var sh = document.querySelector('.kznt-back .kznt-body'); if (!sh || !cur) return;
    var box = sh.querySelector('.kznrp');
    if (!box) { box = document.createElement('div'); box.className = 'kznrp'; var del = sh.querySelector('.kznt-del'); sh.insertBefore(box, del || null); }
    box.innerHTML = '<p class="kznt-lab">Remind me of this note</p>' + (cur.draft.length ? '<div class="kznrp-list">' + cur.draft.map(rowHTML).join('') + '</div>' : '') +
      '<button type="button" class="kznrp-add" data-nrp-add>' + BELL + '<span>' + (cur.draft.length ? 'Add another time' : 'Add a reminder') + '</span></button>';
  }
  if (K.openNote && !K.openNote.__kznrp) {
    var o0 = K.openNote;
    K.openNote = function (id) {
      var had = !!document.querySelector('.kznt-back');
      var r = o0.apply(this, arguments);
      if (!had && document.querySelector('.kznt-back')) { cur = { id: id || null, draft: remsFor(id || '').map(function (x) { return { at: x.at, f: x.f, d0: x.d0 }; }), dirty: false }; paintPin(); }
      return r;
    };
    K.openNote.__kznrp = 1;
  }
  function commit(id) { if (!cur || !cur.dirty || !id) return; setRems(id, cur.draft.slice()); var c = cur; cur = null; if (c.draft.length && !(K.notifySettings && K.notifySettings().on)) { try { var hh = window.webkit.messageHandlers.kaizen; (raw || hh.postMessage.bind(hh))({ type: 'notifySync', on: true, ask: true, items: pinItems(new Date()).concat(noteItems(new Date())) }); } catch (er) {} } }
  if (K.addNote && !K.addNote.__kznrp) { var a0 = K.addNote; K.addNote = function () { var n = a0.apply(this, arguments); try { if (n && document.querySelector('.kznt-back')) commit(n.id); } catch (e) {} return n; }; K.addNote.__kznrp = 1; }
  if (K.updateNote && !K.updateNote.__kznrp) { var u0 = K.updateNote; K.updateNote = function (id) { var r = u0.apply(this, arguments); try { if (cur && cur.id === id) commit(id); } catch (e) {} return r; }; K.updateNote.__kznrp = 1; }
  if (K.deleteNote && !K.deleteNote.__kznrp) { var d0 = K.deleteNote; K.deleteNote = function (id) { var r = d0.apply(this, arguments); try { if (remsFor(id).length) setRems(id, []); } catch (e) {} cur = null; return r; }; K.deleteNote.__kznrp = 1; }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-nrp-add],[data-nrp-x],[data-nrp-f]'); if (!t || !cur) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-nrp-add')) { var at = nextHour(); cur.draft.push({ at: at, f: 'daily', d0: todayKey() }); }
    else if (t.hasAttribute('data-nrp-x')) cur.draft.splice(+t.getAttribute('data-nrp-x'), 1);
    else { var r = cur.draft[+t.getAttribute('data-i')]; if (r) { r.f = t.getAttribute('data-nrp-f'); r.d0 = r.f === 'once' ? onceDay(r.at) : todayKey(); } }
    cur.dirty = true; paintPin(); enableSave();
    // Dec 15 · the founder: removing the last reminder closes the reminder panel
    if (t.hasAttribute('data-nrp-x') && !cur.draft.length) { var bd = document.querySelector('.kznt-back .kznt-body'); if (bd) { bd.classList.remove('kzntc-or'); var rb = bd.querySelector('.kzntc-rem'); if (rb) rb.setAttribute('aria-expanded', 'false'); } }
  }, true);
  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches('.kznrp-at') || !cur) return;
    var r = cur.draft[+t.getAttribute('data-i')]; if (!r || !t.value) return;
    r.at = t.value; if (r.f === 'once') r.d0 = onceDay(r.at); cur.dirty = true; paintPin(); enableSave();
  }, true);
  function enableSave() { var ta = document.querySelector('.kznt-back .kznt-txt'), sv = document.querySelector('.kznt-back [data-nt="save"]'); if (sv && ta) sv.disabled = !ta.value.trim(); }
  // a note's sheet closed without saving: forget the draft
  new MutationObserver(function () { if (cur && !document.querySelector('.kznt-back')) cur = null; }).observe(document.body, { childList: true });

  // ---------- Journal → Notes: a bell with the times on each note that has them ----------
  function paintBadges() {
    [].forEach.call(document.querySelectorAll('#kz-nlist .kznt-card[data-nt-id]'), function (c) {
      var l = remsFor(c.getAttribute('data-nt-id')), b = c.querySelector('.kznrp-badge'), txt = l.length ? remText(l) : '';
      if (!txt) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'kznrp-badge'; var m = c.querySelector('.kznt-meta'); (m || c).appendChild(b); }
      if (b.__t !== txt) { b.__t = txt; b.innerHTML = BELL + '<span>' + esc(txt) + '</span>'; }
    });
  }
  document.addEventListener('kz:notes', function () { requestAnimationFrame(paintBadges); });
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kznrp-badge, .kznrp')) continue; requestAnimationFrame(paintBadges); return; } }).observe(document.body, { childList: true, subtree: true });
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztimer-1030b.js ==== */
;try {
/* Oct 30 b · replaces kztimer-1030.js. the founder: "instead of sound + buzz do notification + buzz because that's what it is".
   The choices are now "Notification + buzz" and "Buzz only", and Buzz only is really silent: its "Time's up" notification is
   sent with sound: false (ContentView.swift todoSync honours it), so neither the in-app chime nor the notification sound plays;
   with the app open the phone keeps buzzing, and on a locked phone the notification arrives silently (iOS doesn't vibrate a
   notification without a sound). */
/* Oct 30 · replaces kztimer-1029.js. the founder: "is there any way for the timer to have a ringer but it's just haptics". The Timer side
   has an Alert choice: Sound + buzz, or Buzz only. When a timer ends with the app open it keeps buzzing (the phone's vibration
   motor, bridge type "buzz") every 1.2 s, plus the chime with Sound, until you tap Close / Again or for 60 s. The phone's
   "Time's up" notification for a locked phone keeps its sound: iOS only vibrates for a notification that has one
   (on silent mode it vibrates only). */
/* Oct 29 · Timer and stopwatch (the founder: "make it just a little button you can press, and you can start a timer or a
   stopwatch, one or the other", next to the quote / notes button in the header). One small clock button in every tab's
   header (#kz-header .kz-hright, before the quote button). It opens a sheet: Timer | Stopwatch.
   - Timer: pick 1–90 minutes or Custom (hours + minutes, up to 23 h 59 min), Start. Full-screen countdown with a gold ring, Pause / Resume, End. At zero: chime + buzz.
   - Stopwatch: Start counts up; Pause / Resume, Reset.
   Only one runs at a time (kz_timer). It keeps start/end times, so leaving the app or locking the phone doesn't lose it:
   the phone gets a "Time's up" notification for a timer (sent with the to-do reminders, id "kzt-timer"), and any tab
   shows the running one again. While one runs, the header button turns gold. Nothing is checked off; it's just a clock.
   Styles: kztimer-1029.css */
(function () {
  var K = window.KZ; if (!K || K.__kztimer) return; K.__kztimer = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var CHOICES = [1, 2, 3, 5, 10, 15, 20, 25, 30, 45, 60, 90];
  var CLOCK = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.8h5M12 2.8V6"/></svg>';

  // ---------- state: { mode: 'timer'|'watch', mins, total, end, started, acc, paused, left, done } ----------
  function len(m) { var hh = Math.floor(m / 60), mm = m % 60; return (hh ? hh + ' hr' + (mm ? ' ' : '') : '') + (mm || !hh ? mm + ' min' : ''); }
  function st() { var s = K.get('timer', null); return s && typeof s === 'object' && s.mode ? s : null; }
  function save(s) { K.set('timer', s || null); syncNotify(); paintBtn(); }
  function remain(s) { return s.paused ? s.left : Math.max(0, s.end - Date.now()); }
  function elapsed(s) { return (s.acc || 0) + (s.paused ? 0 : Date.now() - s.started); }

  // the timer's "Time's up" notification rides along with the to-do reminders (the phone keeps exactly the list it's sent)
  try {
    var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen;
    if (h && h.postMessage && !h.__kztm) {
      var raw = h.postMessage.bind(h);
      h.postMessage = function (m) {
        try {
          if (m && m.type === 'todoSync') {
            var s = st(), items = (m.items || []).filter(function (x) { return x.id !== 'timer'; });
            if (s && s.mode === 'timer' && !s.paused && !s.done && s.end > Date.now() + 1500) items.unshift({ id: 'timer', at: s.end, title: 'Time’s up', body: 'Your ' + len(s.mins) + ' timer is done.', sound: s.alert !== 'buzz' });
            m = { type: 'todoSync', items: items, ask: !!m.ask, tm: 1 };
          }
        } catch (e) {}
        return raw(m);
      };
      h.__kztm = 1;
    }
  } catch (e) {}
  function syncNotify(ask) { try { if (K.syncReminders) K.syncReminders(!!ask); } catch (e) {} }

  // ---------- the header button ----------
  function paintBtn() {
    var s = st(), on = !!(s && !s.done);
    [].forEach.call(document.querySelectorAll('.kztm-hb'), function (b) {
      b.classList.toggle('on', on);
      b.setAttribute('aria-label', on ? (s.mode === 'timer' ? 'Timer running' : 'Stopwatch running') + '. Open it.' : 'Timer and stopwatch');
    });
  }
  function addBtn() {
    var hr = document.querySelector('#kz-header .kz-hright'); if (!hr || hr.querySelector('.kztm-hb')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kztm-hb'; b.innerHTML = CLOCK;
    var q = hr.querySelector('.kzf-q'); hr.insertBefore(b, q || hr.firstChild); paintBtn();
  }

  // ---------- the picker sheet ----------
  var sheet = null, pickMode = 'timer', pickMins = 5, custom = false, pickAlert = 'sound';
  function openSheet() {
    closeSheet(true); try { var last = K.get('timerlast', null); if (last) { pickMode = last.mode === 'watch' ? 'watch' : 'timer'; pickMins = +last.mins || 5; pickAlert = last.alert === 'buzz' ? 'buzz' : 'sound'; } } catch (e) {} custom = CHOICES.indexOf(pickMins) < 0;
    sheet = document.createElement('div'); sheet.className = 'kztm-pick'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Timer and stopwatch');
    sheet.innerHTML = '<div class="kztm-ps"><div class="kztm-seg" role="tablist">' +
      '<button type="button" role="tab" data-kztm-mode="timer">Timer</button><button type="button" role="tab" data-kztm-mode="watch">Stopwatch</button></div>' +
      '<div class="kztm-body"></div><div class="kztm-pacts"><button type="button" class="kztm-btn gold" data-kztm-go>Start</button><button type="button" class="kztm-btn" data-kztm-px>Cancel</button></div></div>';
    document.body.appendChild(sheet); post({ type: 'pageScroll', on: false }); paintSheet();
    requestAnimationFrame(function () { if (sheet) sheet.classList.add('on'); });
    sheet.addEventListener('input', function (e) { if (e.target.closest('[data-kztm-ch], [data-kztm-cm]')) { readCustom(); var go = sheet.querySelector('[data-kztm-go]'); if (go) go.disabled = !(pickMins >= 1); } });
    sheet.addEventListener('change', function (e) { if (e.target.closest('[data-kztm-ch], [data-kztm-cm]')) { readCustom(); paintCustom(); } });
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet || e.target.closest('[data-kztm-px]')) { closeSheet(); return; }
      var m = e.target.closest('[data-kztm-mode]'); if (m) { pickMode = m.getAttribute('data-kztm-mode'); post({ type: 'tick' }); paintSheet(); return; }
      var al = e.target.closest('[data-kztm-al]'); if (al) { pickAlert = al.getAttribute('data-kztm-al'); post({ type: al.getAttribute('data-kztm-al') === 'buzz' ? 'buzz' : 'tick' }); paintSheet(); return; }
      var c = e.target.closest('[data-kztm-pm]'); if (c) { var v = c.getAttribute('data-kztm-pm'); if (v === 'c') { custom = true; post({ type: 'tick' }); paintSheet(); var hi = sheet.querySelector('[data-kztm-cm]'); if (hi) try { hi.focus(); hi.select(); } catch (er) {} return; } custom = false; pickMins = +v; post({ type: 'tick' }); paintSheet(); return; }
      if (e.target.closest('[data-kztm-go]')) { if (pickMode === 'timer' && custom) readCustom(); if (pickMode === 'timer' && !(pickMins >= 1)) return; K.set('timerlast', { mode: pickMode, mins: pickMins, alert: pickAlert }); closeSheet(true); start(pickMode, pickMins, pickAlert); }
    });
  }
  function paintSheet() {
    if (!sheet) return;
    [].forEach.call(sheet.querySelectorAll('[data-kztm-mode]'), function (b) { var on = b.getAttribute('data-kztm-mode') === pickMode; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    var body = sheet.querySelector('.kztm-body');
    body.innerHTML = pickMode === 'timer'
      ? '<p class="kztm-pp">How long?</p><div class="kztm-chips" role="group" aria-label="How long">' + CHOICES.map(function (m) { var on = !custom && m === pickMins; return '<button type="button" class="kztm-chip' + (on ? ' on' : '') + '" data-kztm-pm="' + m + '" aria-pressed="' + on + '">' + m + ' min</button>'; }).join('') +
        '<button type="button" class="kztm-chip kztm-cchip' + (custom ? ' on' : '') + '" data-kztm-pm="c" aria-pressed="' + custom + '">Custom</button></div>' +
        (custom ? '<div class="kztm-custom"><label><input type="number" inputmode="numeric" min="0" max="23" step="1" data-kztm-ch value="' + Math.floor(pickMins / 60) + '" aria-label="Hours" enterkeyhint="done"><span>hr</span></label>' +
          '<label><input type="number" inputmode="numeric" min="0" max="59" step="1" data-kztm-cm value="' + (pickMins % 60) + '" aria-label="Minutes" enterkeyhint="done"><span>min</span></label></div>' : '') +
        '<p class="kztm-pp kztm-alab">When it ends</p><div class="kztm-seg kztm-alert" role="group" aria-label="When it ends">' +
        [['sound', 'Notification + buzz'], ['buzz', 'Buzz only']].map(function (x) { var on = pickAlert === x[0]; return '<button type="button" data-kztm-al="' + x[0] + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>'
      : '<p class="kztm-pp">Counts up from 0:00 until you stop it.</p>';
    var go = sheet.querySelector('[data-kztm-go]'); if (go) go.disabled = pickMode === 'timer' && !(pickMins >= 1);
  }
  function readCustom() {
    if (!sheet) return; var hi = sheet.querySelector('[data-kztm-ch]'), mi = sheet.querySelector('[data-kztm-cm]'); if (!hi || !mi) return;
    var hh = Math.max(0, Math.min(23, parseInt(hi.value, 10) || 0)), mm = Math.max(0, Math.min(1439, parseInt(mi.value, 10) || 0));
    pickMins = Math.min(23 * 60 + 59, hh * 60 + mm);
  }
  function paintCustom() {   // tidy the boxes after typing (75 min becomes 1 hr 15 min)
    if (!sheet) return; var hi = sheet.querySelector('[data-kztm-ch]'), mi = sheet.querySelector('[data-kztm-cm]'); if (!hi || !mi) return;
    hi.value = Math.floor(pickMins / 60); mi.value = pickMins % 60; var go = sheet.querySelector('[data-kztm-go]'); if (go) go.disabled = !(pickMins >= 1);
  }
  function closeSheet(now) { if (!sheet) return; var s = sheet; sheet = null; s.classList.remove('on'); if (!layer) setTimeout(function () { if (!layer) post({ type: 'pageScroll', on: true }); }, 120); setTimeout(function () { s.remove(); }, now ? 0 : 260); }

  // ---------- the full-screen clock ----------
  var layer = null, tick = 0, R = 118, C = 2 * Math.PI * R;
  function fmt(ms, up) {
    var t = up ? Math.floor(ms / 1000) : Math.ceil(ms / 1000), hh = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60;
    return (hh ? hh + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }
  function render() {
    var s = st(); if (!s) { closeLayer(); return; }
    if (!layer) {
      layer = document.createElement('div'); layer.className = 'kztm-over'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-labelledby', 'kztm-n');
      layer.innerHTML = '<div class="kztm-in"><p class="kztm-tag" id="kztm-n"></p>' +
        '<div class="kztm-ring"><svg viewBox="0 0 260 260" aria-hidden="true"><circle cx="130" cy="130" r="' + R + '" class="tr"/><circle cx="130" cy="130" r="' + R + '" class="pr" stroke-dasharray="' + C.toFixed(1) + '" transform="rotate(-90 130 130)"/></svg>' +
        '<div class="kztm-mid"><b class="kztm-t" role="timer" aria-live="off"></b><span class="kztm-sub"></span></div></div>' +
        '<div class="kztm-acts"></div><button type="button" class="kztm-min" data-kztm="hide">Hide (keeps running)</button></div>';
      document.body.appendChild(layer); document.body.classList.add('kz-noscroll'); post({ type: 'pageScroll', on: false });
      requestAnimationFrame(function () { if (layer) layer.classList.add('on'); });
      layer.addEventListener('click', onClick);
    }
    var watch = s.mode === 'watch', ms = watch ? elapsed(s) : remain(s);
    var frac = watch ? (ms % 60000) / 60000 : (s.done ? 1 : 1 - ms / s.total);
    layer.querySelector('.kztm-tag').textContent = watch ? 'STOPWATCH' : 'TIMER · ' + len(s.mins).toUpperCase();
    layer.querySelector('.pr').setAttribute('stroke-dashoffset', (C * (1 - frac)).toFixed(1));
    layer.classList.toggle('done', !!s.done); layer.classList.toggle('paused', !!s.paused); layer.classList.toggle('watch', watch);
    var t = layer.querySelector('.kztm-t'), sub = layer.querySelector('.kztm-sub'), acts = layer.querySelector('.kztm-acts'), a = '', sig;
    if (s.done) { t.textContent = 'Done'; sub.textContent = len(s.mins); sig = 'd'; a = '<button type="button" class="kztm-btn gold" data-kztm="close">Close</button><button type="button" class="kztm-btn" data-kztm="again">Again</button>'; }
    else {
      t.textContent = fmt(ms, watch); sub.textContent = s.paused ? 'Paused' : (watch ? 'Running' : 'Left'); sig = (s.paused ? 'p' : 'r') + (watch ? 'w' : 't');
      a = '<button type="button" class="kztm-btn gold" data-kztm="' + (s.paused ? 'resume' : 'pause') + '">' + (s.paused ? 'Resume' : 'Pause') + '</button>' +
        '<button type="button" class="kztm-btn" data-kztm="' + (watch ? 'reset' : 'end') + '">' + 'Stop' + '</button>';
    }
    t.setAttribute('aria-label', s.done ? 'Done' : fmt(ms, watch) + (watch ? ' elapsed' : ' left'));
    if (acts.__s !== sig) { acts.__s = sig; acts.innerHTML = a; }
    layer.querySelector('.kztm-min').hidden = !!s.done;
  }
  function closeLayer() {
    stopAlarm(); clearInterval(tick); tick = 0; if (!layer) return; var l = layer; layer = null; l.classList.remove('on');
    document.body.classList.remove('kz-noscroll'); setTimeout(function () { if (!layer && !sheet) post({ type: 'pageScroll', on: true }); }, 120);
    setTimeout(function () { l.remove(); }, 240);
  }
  var alarm = 0, alarmEnd = 0;
  function stopAlarm() { clearInterval(alarm); alarm = 0; }
  function ring() {
    var s = st(), sound = !s || s.alert !== 'buzz', n = 0; stopAlarm(); alarmEnd = Date.now() + 60000;
    var pulse = function () {
      if (Date.now() > alarmEnd || document.hidden) { stopAlarm(); return; }
      post({ type: 'buzz' });
      if (sound && n % 2 === 0) try { if (K.sound) { K.sound(); setTimeout(K.sound, 700); } } catch (e) {}
      n++;
    };
    pulse(); alarm = setInterval(pulse, 1200);
  }
  function loop() {
    var s = st(); if (!s || document.hidden || !layer) { if (s && s.mode === 'timer' && !s.done && !s.paused && remain(s) <= 0) { s.done = 1; s.left = 0; save(s); ring(); if (!document.hidden) render(); } return; }
    if (s.mode === 'timer' && !s.done && !s.paused && remain(s) <= 0) { s.done = 1; s.left = 0; save(s); ring(); }
    render();
  }
  function run() { render(); clearInterval(tick); tick = setInterval(loop, 200); }
  // hidden but running: keep a slow check so the chime still plays when a timer ends while the clock is hidden
  setInterval(function () { var s = st(); if (s && !layer && !document.hidden && s.mode === 'timer' && !s.done && !s.paused && remain(s) <= 0) { s.done = 1; s.left = 0; save(s); ring(); run(); } }, 1000);
  function start(mode, mins, alert) {
    stopAlarm(); var now = Date.now(), s = mode === 'watch' ? { mode: 'watch', started: now, acc: 0 } : { mode: 'timer', mins: mins, total: mins * 60000, end: now + mins * 60000, started: now, alert: alert === 'buzz' ? 'buzz' : 'sound' };
    K.set('timer', s); syncNotify(mode === 'timer'); paintBtn();   // the first timer asks for notifications
    post({ type: 'tick' }); run();
  }
  K.startTimer = start;
  function onClick(e) {
    var b = e.target.closest('[data-kztm]'); if (!b) return; var a = b.getAttribute('data-kztm'), s = st(); post({ type: 'tick' });
    if (a === 'hide') { closeLayer(); return; }
    stopAlarm();
    if (!s) { closeLayer(); return; }
    if (a === 'pause') { if (s.mode === 'timer') s.left = remain(s); else s.acc = elapsed(s); s.paused = 1; save(s); }
    else if (a === 'resume') { if (s.mode === 'timer') s.end = Date.now() + s.left; else s.started = Date.now(); s.paused = 0; save(s); }
    else if (a === 'end' || a === 'reset' || a === 'close') { save(null); closeLayer(); return; }
    else if (a === 'again') { var mm = s.mins, aa = s.alert; save(null); start('timer', mm, aa); return; }
    render();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kztm-hb'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); post({ type: 'tick' });
    if (st()) run(); else openSheet();
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (sheet) closeSheet(); else if (layer) closeLayer(); } });

  // ---------- coming back: a timer that finished while you were away shows Done ----------
  function resume() { var s = st(); if (!s || document.hidden) return; if (s.mode === 'timer' && !s.done && !s.paused && remain(s) <= 0) { s.done = 1; s.left = 0; save(s); run(); } paintBtn(); }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) resume(); });
  window.addEventListener('pageshow', resume);
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; addBtn(); }); }
  function boot() {
    addBtn(); resume();
    new MutationObserver(function () { if (!document.querySelector('#kz-header .kztm-hb')) soon(); }).observe(document.getElementById('kz-header') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztmd-23d25b7c83.js ==== */
;try {
/* Nov 3 b · the founder: the dial becomes a ruler you drag left and right. It fills the width, its ticks and numbers grow toward the
   middle, it starts at 0, you slide it to any number of minutes (up to 3 hours), and each minute gives a haptic tick (navigator.vibrate is
   bridged to iPhone haptics). Quick picks, the When-it-ends row and Start work as before.
   Nov 3 · Timer sheet, mockup A "Dial" (the founder): drag around the ring to set the time (keeps going past 60 for longer timers, up to
   3 hours), quick picks 5 · 10 · 25 · 45 · 60 under it, "When it ends" as one row (tap to switch between Notification + buzz and Buzz
   only), gold-to-orange ring, Start. Uses the sheet's own chips and Custom boxes underneath, so starting works exactly as before. */
(function () {
  if (window.__kztmd1103) return; window.__kztmd1103 = 1;
  var QUICK = { 5: 1, 10: 1, 25: 1, 45: 1, 60: 1 }, R = 92, C = 120, MAX = 180;
  function mins(ps) {
    var on = ps.querySelector('.kztm-chip.on:not(.kztm-cchip)'); if (on) return +on.getAttribute('data-kztm-pm');
    var h = ps.querySelector('[data-kztm-ch]'), m = ps.querySelector('[data-kztm-cm]'); return h && m ? (+h.value || 0) * 60 + (+m.value || 0) : 0;
  }
  function fmt(v) { var h = Math.floor(v / 60), m = v % 60; return h ? h + ':' + (m < 10 ? '0' : '') + m + ':00' : m + ':00'; }
  var PPM = 16;
  function label(v) { var h = Math.floor(v / 60), m = v % 60; return h ? (h + ' h' + (m ? ' ' + m : '')) : String(m); }
  function unit(v) { var h = Math.floor(v / 60), m = v % 60; return h ? (m ? 'min' : '') : (v === 1 ? 'min' : 'min'); }
  function draw(ps, f) {
    var d = ps.querySelector('.kztmd'); if (!d) return; var cv = d.querySelector('canvas'), dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W) return; if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var cx = W / 2, base = H - 34, lo = Math.max(0, Math.floor(f - cx / PPM) - 1), hi = Math.min(MAX, Math.ceil(f + cx / PPM) + 1);
    for (var m = lo; m <= hi; m++) {
      var px = cx + (m - f) * PPM, dd = Math.min(1, Math.abs(px - cx) / cx), k = 1 + 1.3 * Math.pow(1 - dd, 2), big = m % 5 === 0;
      var h = (big ? 22 : 11) * k, a = 0.25 + 0.75 * Math.pow(1 - dd, 1.5);
      x.strokeStyle = m <= f + 1e-6 ? 'rgba(235,195,95,' + a + ')' : 'rgba(255,255,255,' + (a * .55) + ')'; x.lineWidth = big ? 2.4 : 1.6; x.lineCap = 'round';
      x.beginPath(); x.moveTo(px, base); x.lineTo(px, base - h); x.stroke();
      if (big) { x.fillStyle = 'rgba(255,255,255,' + a + ')'; x.font = '600 ' + Math.round(11 * k) + 'px -apple-system, Inter, sans-serif'; x.textAlign = 'center'; x.fillText(label(m), px, base + 16 + 4 * k); }
    }
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F2CF5B'); g.addColorStop(1, '#EBBC46');
    x.fillStyle = g; x.beginPath(); if (x.roundRect) x.roundRect(cx - 2, base - 64, 4, 70, 2); else x.rect(cx - 2, base - 64, 4, 70); x.fill();
  }
  function paint(ps, v) {
    var d = ps.querySelector('.kztmd'); if (!d) return; if (!ps.__drag && !ps.__anim) ps.__f = v;
    var t = d.querySelector('.kztmd-n'), u = d.querySelector('.kztmd-u'), lb = label(v), un = v >= 60 && v % 60 === 0 ? '' : 'min';
    if (t.textContent !== lb) t.textContent = lb; if (u.textContent !== un) u.textContent = un;
    d.setAttribute('aria-valuenow', v); d.setAttribute('aria-valuetext', v + ' minutes');
    [].forEach.call(ps.querySelectorAll('.kztm-chip[data-kztm-pm]'), function (c) { c.classList.toggle('kztmd-q', !!QUICK[c.getAttribute('data-kztm-pm')]); });
    draw(ps, ps.__f == null ? v : ps.__f);
  }
  function setV(ps, v) {
    v = Math.max(0, Math.min(MAX, Math.round(v)));
    if (ps.__v !== undefined && v !== ps.__v) { try { navigator.vibrate && navigator.vibrate(1); } catch (e) {} }
    var chip = v ? ps.querySelector('.kztm-chip[data-kztm-pm="' + v + '"]') : null;
    if (chip && !ps.__drag) { if (!chip.classList.contains('on')) chip.click(); }
    else {
      if (!ps.querySelector('[data-kztm-cm]')) { var cc = ps.querySelector('.kztm-cchip'); if (cc) cc.click(); }
      var h = ps.querySelector('[data-kztm-ch]'), m = ps.querySelector('[data-kztm-cm]');
      if (h && m) { h.value = Math.floor(v / 60); m.value = v % 60; m.dispatchEvent(new Event('input', { bubbles: true })); }
    }
    ps.__v = v; paint(ps, v);
  }
  function dress(ps) {
    var timer = ps.querySelector('[data-kztm-mode="timer"].on'); ps.classList.toggle('kztmd-on', !!timer);
    if (!timer) return;
    if (!ps.querySelector('.kztmd')) {
      var w = document.createElement('div'); w.className = 'kztmd'; w.setAttribute('role', 'slider'); w.tabIndex = 0; w.setAttribute('aria-label', 'Timer length'); w.setAttribute('aria-valuemin', '0'); w.setAttribute('aria-valuemax', String(MAX));
      w.innerHTML = '<div class="kztmd-big"><b class="kztmd-n">0</b><span class="kztmd-u">min</span></div><canvas></canvas><p class="kztmd-s">slide to set</p>';
      var seg = ps.querySelector('.kztm-seg'); ps.insertBefore(w, seg ? seg.nextSibling : ps.firstChild);
      var cv = w.querySelector('canvas'), x0 = 0, f0 = 0, lastX = 0, lastT = 0, vel = 0;
      // starts at zero each time the sheet opens
      ps.__f = 0; setTimeout(function () { setV(ps, 0); }, 0);
      function anim() { if (!ps.__anim) return; vel *= 0.92; var f = Math.max(0, Math.min(MAX, ps.__f + vel)); ps.__f = f; if (f === 0 || f === MAX) vel = 0;
        if (Math.abs(vel) < 0.02) { ps.__anim = false; ps.__f = Math.round(f); setV(ps, ps.__f); var c = ps.querySelector('.kztm-chip[data-kztm-pm="' + ps.__f + '"]'); if (c && !c.classList.contains('on')) setV(ps, ps.__f); return; }
        setV(ps, f); draw(ps, f); requestAnimationFrame(anim); }
      cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); ps.__drag = true; ps.__anim = false; x0 = lastX = e.clientX; lastT = e.timeStamp; f0 = ps.__f || 0; vel = 0; });
      cv.addEventListener('pointermove', function (e) { if (!ps.__drag) return; e.preventDefault(); var f = Math.max(0, Math.min(MAX, f0 - (e.clientX - x0) / PPM)); var dt = Math.max(1, e.timeStamp - lastT); vel = -(e.clientX - lastX) / PPM * (16 / dt); lastX = e.clientX; lastT = e.timeStamp; ps.__f = f; setV(ps, f); draw(ps, f); });
      function up(e) { if (!ps.__drag) return; ps.__drag = false; if (e && e.timeStamp - lastT > 90) vel = 0; vel = Math.max(-3, Math.min(3, vel)); if (Math.abs(vel) > 0.25) { ps.__anim = true; requestAnimationFrame(anim); } else { ps.__f = Math.round(ps.__f); setV(ps, ps.__f); } }
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      w.addEventListener('keydown', function (e) { var v = mins(ps) || 0; if (/Arrow(Right|Up)/.test(e.key)) { e.preventDefault(); ps.__f = v + 1; setV(ps, v + 1); } if (/Arrow(Left|Down)/.test(e.key)) { e.preventDefault(); ps.__f = Math.max(0, v - 1); setV(ps, v - 1); } });
      ps.addEventListener('click', function (e) { var c = e.target.closest('.kztm-chip[data-kztm-pm]'); if (c && c.getAttribute('data-kztm-pm') !== 'c') { ps.__anim = false; vel = 0; ps.__f = +c.getAttribute('data-kztm-pm'); setTimeout(function () { paint(ps, ps.__f); }, 30); } });
      window.addEventListener('resize', function () { draw(ps, ps.__f || 0); });
    }
    // "When it ends" as one row
    var al = ps.querySelector('.kztm-alert');
    if (al && !ps.querySelector('.kztmd-al')) {
      var row = document.createElement('button'); row.type = 'button'; row.className = 'kztmd-al';
      row.addEventListener('click', function () { var off = ps.querySelector('.kztm-alert button:not(.on)'); if (off) off.click(); setTimeout(function () { dress(ps); }, 30); });
      al.parentNode.insertBefore(row, al);
    }
    var rowE = ps.querySelector('.kztmd-al'), onA = ps.querySelector('.kztm-alert button.on');
    if (rowE && al && rowE.nextElementSibling !== al) al.parentNode.insertBefore(rowE, al);
    if (rowE) { var h = '<span>When it ends</span><em>' + (onA ? onA.textContent : '') + '</em>'; if (rowE.__h !== h) { rowE.innerHTML = h; rowE.__h = h; } }
    if (!ps.__drag && !ps.__anim) paint(ps, mins(ps));
  }
  function run() { q = 0; [].forEach.call(document.querySelectorAll('.kztm-pick .kztm-ps'), dress); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && (t.closest('.kztmd') || t.closest('.kztmd-al'))) continue; soon(); return; } })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzfix3-1027.js ==== */
;try {
/* Oct 27 · the founder:
   1. Taps inside an opened goal (the growth preview, the tiles, the 14 days) no longer fall through and open the goal page;
      only the panel's own buttons and links act.
   2. My goals → Add a goal: after Quit, switching back to Long-term / Daily habit left "Quit something / Start quitting"
      (kzquit only set its texts one way). The title and button follow the chosen kind.
   3. Goal page: the tree (growth line + Change tree) sits at the top, right under the goal's name.
   4. Me: tap your picture to set a profile photo (photo library or camera). Resized on the phone to 256 px, kept only on the
      phone (kz_avatar), shown in the Me card. Tap again to change or remove it. */
(function () {
  var K = window.KZ; if (!K || K.__kzfix3) return; K.__kzfix3 = 1;
  // 1
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var gx = t.closest('.kz-gx'); if (!gx) return;
    if (t.closest('a, button, input, textarea, select, label, [role="button"]')) return;
    e.stopPropagation();
  }, true);
  // 2
  var TXT = { long: ['New long-term goal', 'Add goal'], daily: ['New daily habit', 'Add habit'], todo: ['New to-do', 'Add to-do'] };
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('.kz-sheet49 [role="radio"][data-kind]'); if (!r) return;
    var sh = r.closest('.kz-sheet49'), k = r.getAttribute('data-kind');
    setTimeout(function () {
      if (sh.classList.contains('kzq-on') || !TXT[k]) return;
      var h = sh.querySelector('h2'), b = sh.querySelector('.kz-btn.gold'), edit = /edit/i.test(h ? h.textContent : '');
      if (h && !edit && /^(new |quit)/i.test(h.textContent.trim())) h.textContent = TXT[k][0];
      if (b && !edit && /^(\+\s*)?(add|start quitting)/i.test(b.textContent.trim()) && b.textContent.trim().replace(/^\+\s*/, '') !== TXT[k][1]) { var plus = b.querySelector('svg'); b.textContent = edit ? 'Save' : TXT[k][1]; if (plus && !edit) b.insertBefore(plus, b.firstChild); }
    }, 0);
  }, true);
  window.addEventListener('click', function (e) {   // back to Quit (kzquit stops the click below window): its own words again
    var q = e.target.closest && e.target.closest('.kz-sheet49 .kzq-kind'); if (!q) return;
    var sh = q.closest('.kz-sheet49');
    setTimeout(function () {
      if (!(sh.classList.contains('kzq-on') || q.getAttribute('aria-checked') === 'true')) return;
      var h = sh.querySelector('h2'), b = sh.querySelector('.kz-btn.gold'), edit = /edit/i.test(h ? h.textContent : '');
      if (edit) return;
      if (h && /^(new |quit)/i.test(h.textContent.trim())) h.textContent = 'Quit something';
      if (b && /^(\+\s*)?add/i.test(b.textContent.trim())) { var plus = b.querySelector('svg'); b.textContent = 'Start quitting'; if (plus) b.insertBefore(plus, b.firstChild); }
    }, 30);
  }, true);
  // 3
  function treeTop() {
    var g = document.querySelector('#kz-goalpage .kzg-goal'), nm = document.querySelector('#kz-goalpage .kz-g1name');
    if (g && nm && nm.parentNode === g.parentNode && nm.nextElementSibling !== g) nm.parentNode.insertBefore(g, nm.nextSibling);
  }
  // 4
  function avatar() { return K.get('avatar', '') || ''; }
  function paintAv() {
    [].forEach.call(document.querySelectorAll('.kz-set-av'), function (a) {
      var u = avatar(); a.classList.add('kzav');
      if (u) { a.style.setProperty('--kzav', 'url("' + u + '")'); a.classList.add('has'); } else { a.style.removeProperty('--kzav'); a.classList.remove('has'); }
      if (!a.querySelector('.kzav-cam')) { var c = document.createElement('i'); c.className = 'kzav-cam'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>'; a.appendChild(c); }
      a.setAttribute('role', 'button'); a.setAttribute('aria-label', u ? 'Change profile photo' : 'Add a profile photo');
    });
  }
  var inp = null;
  function pick() {
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; document.body.appendChild(inp);
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        var img = new Image(), url = URL.createObjectURL(f);
        img.onload = function () {
          var S = 256, c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d');
          var s = Math.min(img.naturalWidth, img.naturalHeight); x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, S, S);
          try { K.set('avatar', c.toDataURL('image/jpeg', 0.85)); } catch (er) {}
          URL.revokeObjectURL(url); inp.value = ''; paintAv();
          try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {}
        };
        img.onerror = function () { URL.revokeObjectURL(url); inp.value = ''; };
        img.src = url;
      });
    }
    inp.click();
  }
  function sheet() {
    var o = document.createElement('div'); o.className = 'kzsw-back kzav-sheet';
    o.innerHTML = '<div class="kzsw" role="dialog" aria-label="Profile photo"><i class="kzsw-grab"></i><h2 class="kzsw-t">Profile photo</h2><div class="kzsw-acts">' +
      '<button type="button" class="kzsw-btn gold" data-av="pick">Choose a photo</button>' + (avatar() ? '<button type="button" class="kzsw-btn ghost" data-av="rm">Remove photo</button>' : '') +
      '<button type="button" class="kzsw-btn ghost" data-av="x">Cancel</button></div></div>';
    document.body.appendChild(o); requestAnimationFrame(function () { o.classList.add('on'); });
    var close = function () { o.classList.remove('on'); setTimeout(function () { o.remove(); }, 300); };
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-av]'); if (e.target === o) return close(); if (!b) return;
      var v = b.getAttribute('data-av'); close();
      if (v === 'pick') pick(); else if (v === 'rm') { K.set('avatar', ''); paintAv(); }
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.kz-set-av'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    if (avatar()) sheet(); else pick();
  }, true);
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; treeTop(); paintAv(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kz-set-av')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzseg-1027.js ==== */
;try {
/* Oct 27 · the founder: "for the long term goals instead of 0/4 make it the circle that's as big as the check for the daily habits,
   with however many splits in it like a loading bar". Replaces the "0/4" ring on long-term goals (Today: .kzbd-ring from
   kzbd-1025zc; My goals: .kzlt-ring from kzltrow-1027) with a 34px circle, the same size and glass as the daily check, whose
   edge is split into one segment per milestone. Done milestones are gold; when all are done the circle turns gold like a
   checked habit. No number is shown; the count stays in the aria-label. Tapping still opens the goal. Styles: kzseg-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kzseg) return; K.__kzseg = 1;
  var C = 17, R = 15.2;
  function pt(a) { var r = (a - 90) * Math.PI / 180; return (C + R * Math.cos(r)).toFixed(2) + ' ' + (C + R * Math.sin(r)).toFixed(2); }
  function arc(a0, a1) { return 'M ' + pt(a0) + ' A ' + R + ' ' + R + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + pt(a1); }
  function svg(n, t) {
    var s = '<svg class="kzseg-s" viewBox="0 0 34 34" aria-hidden="true">';
    if (t <= 1 || t > 30) {
      var L = 2 * Math.PI * R, p = t ? n / t : 0;
      s += '<circle cx="17" cy="17" r="' + R + '" class="kzseg-o"/>';
      if (p > 0) s += '<circle cx="17" cy="17" r="' + R + '" class="kzseg-on" stroke-dasharray="' + (L * p).toFixed(2) + ' ' + L.toFixed(2) + '" transform="rotate(-90 17 17)"/>';
    } else {
      var gap = t > 20 ? 13 : t > 12 ? 15 : t > 6 ? 19 : 25, step = 360 / t;
      for (var i = 0; i < t; i++) { var a0 = i * step + gap / 2, a1 = (i + 1) * step - gap / 2; s += '<path d="' + arc(a0, a1) + '" class="' + (i < n ? 'kzseg-on' : 'kzseg-o') + '"/>'; }
    }
    return s + '<path class="kzseg-tick" d="M11.2 17.4l3.9 3.9 7.7-8.2"/></svg>';
  }
  function count(el) { var m = /(\d+) of (\d+) milestones/.exec(el.getAttribute('aria-label') || ''); if (m) return [+m[1], +m[2]]; var b = el.querySelector('b'); m = b && /(\d+)\s*\/\s*(\d+)/.exec(b.textContent); return m ? [+m[1], +m[2]] : null; }
  function paint() {
    document.querySelectorAll('.kzbd-ring, .kzlt-ring').forEach(function (el) {
      var c = count(el); if (!c) return;
      var sig = c[0] + '/' + c[1] + '|' + (el.__s || '');
      if (el.__kzseg === sig && el.querySelector('.kzseg-s')) return;
      el.__kzseg = sig; el.classList.add('kzseg'); el.classList.toggle('kzseg-done', c[1] > 0 && c[0] >= c[1]);
      el.innerHTML = '<span class="kzseg-g" aria-hidden="true"></span>' + svg(c[0], c[1]);
    });
  }
  var q = 0; function soon() { if (q) return; q = requestAnimationFrame(function () { q = 0; try { paint(); } catch (e) {} }); }
  function boot() {
    paint();
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && t.closest && t.closest('.kzseg-s, .kzseg-g')) continue; soon(); return; } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
    ['kz:goals', 'kz:changed', 'kz:sync'].forEach(function (ev) { document.addEventListener(ev, soon); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzpull-1027c.js ==== */
;try {
/* Oct 27 c (replaces kzpull-1027b): on the phone the sheet didn't move with the finger: the sheets' own CSS sets
   transform with !important, which beat the inline style. The drag now sets transform/transition as important.
   The grab area is the top 96 px (the bar and the title row), not just 56.
   Oct 27 b (replaces kzpull-1027): the founder: "once it's below 60% if you let go it snaps away, if it's over 60% it snaps back".
   Let go with less than 60% of the sheet still showing (dragged down more than 40% of its height) → it closes; otherwise
   it springs back open. No flick rule any more, the position alone decides.
   Oct 27 · kzpull-1027 (all pages): hold the top of a sheet (the grey bar) and swipe down to close it, like iOS sheets
   (the founder: "make it so you can hold that at the top and swipe down and it will close").
   Any sheet with a grabber bar (a ::before or a small bar element, 30–64 × 3–8 px) can be pulled from its top 56 px.
   The sheet follows your finger; let go past 110 px (or with a quick flick) and it slides away and closes through its own
   close button (so whatever the close does, saving drafts etc., still happens); otherwise it springs back. */
(function () {
  var K = window.KZ || {}; if (window.__kzpull) return; window.__kzpull = 1;
  var ZONE = 96, KEEP = 0.6;
  function st(p, k, v) { if (v === '') p.style.removeProperty(k); else p.style.setProperty(k, v, 'important'); }
  function isBar(w, h) { return w >= 30 && w <= 64 && h >= 3 && h <= 8; }
  function panelFor(el) {
    for (var i = 0; el && el !== document.body && i < 14; i++, el = el.parentElement) {
      var b = getComputedStyle(el, '::before');
      if (b && b.content && b.content !== 'none' && isBar(parseFloat(b.width), parseFloat(b.height))) return el;
      var r = el.getBoundingClientRect(); if (!el.children.length && isBar(r.width, r.height) && el.parentElement) return el.parentElement;
      var g = el.querySelector && el.querySelector(':scope > .kz-grab, :scope > .kz-grabber, :scope > [data-grab]'); if (g) return el;
    }
    return null;
  }
  function closeBtn(panel) {
    var roots = [panel, panel.closest('.kz-sheet49, [role=dialog], .kz-gsheet, .kz-pm, .kzn-sheet, .kz-sheet') || panel.parentElement];
    for (var i = 0; i < roots.length; i++) {
      var r = roots[i]; if (!r) continue;
      var b = r.querySelector('[aria-label="Close"], [aria-label^="Close"], [data-t$="close"], [data-close], .kz-iconbtn[aria-label*="lose"], .kz-x');
      if (b) return b;
    }
    return null;
  }
  var d = null;
  document.addEventListener('touchstart', function (e) {
    d = null; if (e.touches.length !== 1) return;
    var t = e.touches[0], p = panelFor(e.target); if (!p) return;
    var r = p.getBoundingClientRect(); if (t.clientY - r.top > ZONE || t.clientY < r.top - 4) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    d = { h: Math.max(80, Math.min(p.offsetHeight, window.innerHeight - r.top)), p: p, y0: t.clientY, x0: t.clientX, t0: Date.now(), dy: 0, on: false, lastY: t.clientY, lastT: Date.now(), v: 0 };
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!d) return; var t = e.touches[0], dy = t.clientY - d.y0, dx = t.clientX - d.x0;
    if (!d.on) { if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return; if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) { d = null; return; } d.on = true; st(d.p, 'transition', 'none'); st(d.p, 'will-change', 'transform'); }
    e.preventDefault(); e.stopPropagation();
    var now = Date.now(); d.v = (t.clientY - d.lastY) / Math.max(1, now - d.lastT); d.lastY = t.clientY; d.lastT = now;
    d.dy = Math.max(0, dy); st(d.p, 'transform', 'translate3d(0,' + d.dy + 'px,0)');
  }, { capture: true, passive: false });
  function end() {
    if (!d || !d.on) { d = null; return; }
    var p = d.p, go = d.dy > d.h * (1 - KEEP); d = null;
    if (go) {
      var b = closeBtn(p);
      st(p, 'transition', 'transform .22s cubic-bezier(.3,.7,.4,1)'); st(p, 'transform', 'translate3d(0,' + Math.max(window.innerHeight, p.offsetHeight) + 'px,0)');
      try { navigator.vibrate && navigator.vibrate(0); } catch (er) {}
      setTimeout(function () {
        if (b) b.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        setTimeout(function () { st(p, 'transition', ''); st(p, 'transform', ''); st(p, 'will-change', ''); }, 380);
      }, 200);
    } else {
      st(p, 'transition', 'transform .32s cubic-bezier(.2,1.25,.4,1)'); st(p, 'transform', 'translate3d(0,0,0)');
      setTimeout(function () { st(p, 'transition', ''); st(p, 'transform', ''); st(p, 'will-change', ''); }, 340);
    }
  }
  document.addEventListener('touchend', end, true);
  document.addEventListener('touchcancel', end, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzav-1027.js ==== */
;try {
/* Oct 27 · kzav-1027 (all pages; works with kzfix3-1027's profile photo). the founder: "for the profile picture allow it to be
   cropped into the circle wherever on the image you want and make it so you can line it up to be centered" and "change
   the little camera with the gold pill to be a floating gold pencil".
   - After you pick a photo, a full-screen editor opens: the photo behind a circle. Drag to move it, pinch to zoom (the photo
     always fills the circle). While you move it, faint thirds lines show; when the middle of the photo lines up with the
     middle of the circle (across or up-and-down) it snaps there and a gold centre line lights up. Use photo saves exactly
     what's in the circle (512 px JPEG, only on the phone); Cancel keeps your old picture.
   - The badge on the picture is a floating gold pencil (no pill). Styles: kzav-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kzav) return; K.__kzav = 1;
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="kzav-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6DE8D"/><stop offset=".5" stop-color="#E2B93B"/><stop offset="1" stop-color="#B8902E"/></linearGradient></defs>' +
    '<path class="b" d="M15.2 4.3l4.5 4.5L9 19.5 3.6 20.4l.9-5.4z"/><path class="t" d="M15.2 4.3l1.6-1.6a1.6 1.6 0 0 1 2.3 0l2.2 2.2a1.6 1.6 0 0 1 0 2.3l-1.6 1.6z"/><path class="n" d="M4.5 15l4.5 4.5-5.4.9z"/></svg>';
  function pens() {
    [].forEach.call(document.querySelectorAll('.kzav-cam'), function (c) { if (!c.classList.contains('kzav-pen')) { c.classList.add('kzav-pen'); c.innerHTML = PEN; } });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; pens(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzav-pen, .kzcr')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  soon();

  // take over the photo picker's file (kzfix3 centre-crops it; we open the editor instead)
  document.addEventListener('change', function (e) {
    var inp = e.target;
    if (!inp || inp.type !== 'file' || inp.parentNode !== document.body || inp.style.display !== 'none' || !/image/.test(inp.accept || '')) return;
    var f = inp.files && inp.files[0]; if (!f) return;
    e.stopImmediatePropagation(); e.stopPropagation();
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () { inp.value = ''; editor(img, url); };
    img.onerror = function () { URL.revokeObjectURL(url); inp.value = ''; };
    img.src = url;
  }, true);

  function editor(img, url) {
    var W = window.innerWidth, H = window.innerHeight, D = Math.min(W - 48, 330), cx = W / 2, cy = Math.max(D / 2 + 110, H * 0.44);
    var iw = img.naturalWidth, ih = img.naturalHeight, min = D / Math.min(iw, ih), s = min, x = cx, y = cy;   // x,y = where the photo's middle is
    var o = document.createElement('div'); o.className = 'kzcr'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Move and scale your photo');
    o.innerHTML = '<p class="kzcr-t">Move and scale</p><img class="kzcr-img" alt="" draggable="false">' +
      '<div class="kzcr-hole"><i class="kzcr-g v1"></i><i class="kzcr-g v2"></i><i class="kzcr-g h1"></i><i class="kzcr-g h2"></i><i class="kzcr-c v"></i><i class="kzcr-c h"></i></div>' +
      '<p class="kzcr-hint">Drag to move · pinch to zoom<br>The gold line shows when it’s centred</p>' +
      '<div class="kzcr-acts"><button type="button" class="kzcr-b" data-cr="x">Cancel</button><button type="button" class="kzcr-b gold" data-cr="ok">Use photo</button></div>';
    document.body.appendChild(o);
    var el = o.querySelector('.kzcr-img'), hole = o.querySelector('.kzcr-hole'), cV = o.querySelector('.kzcr-c.v'), cH = o.querySelector('.kzcr-c.h');
    el.src = url;
    hole.style.cssText = 'width:' + D + 'px;height:' + D + 'px;left:' + (cx - D / 2) + 'px;top:' + (cy - D / 2) + 'px';
    document.documentElement.classList.add('kzcr-on');
    var SNAP = 8, snapX = true, snapY = true;
    function clamp() {
      s = Math.max(min, Math.min(min * 6, s));
      var hw = iw * s / 2, hh = ih * s / 2;
      x = Math.min(cx - D / 2 + hw, Math.max(cx + D / 2 - hw, x));
      y = Math.min(cy - D / 2 + hh, Math.max(cy + D / 2 - hh, y));
      snapX = Math.abs(x - cx) < SNAP; snapY = Math.abs(y - cy) < SNAP;
      if (snapX) x = cx; if (snapY) y = cy;
    }
    function draw() {
      clamp();
      el.style.width = iw * s + 'px'; el.style.height = ih * s + 'px';
      el.style.transform = 'translate3d(' + (x - iw * s / 2) + 'px,' + (y - ih * s / 2) + 'px,0)';
      cV.classList.toggle('on', snapX); cH.classList.toggle('on', snapY);
    }
    draw();
    // touch: one finger moves, two fingers pinch (zoom about the point between them)
    var g = null;
    function pts(e) { return [].map.call(e.touches, function (t) { return [t.clientX, t.clientY]; }); }
    function start(p) {
      if (p.length >= 2) { var mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2; g = { two: 1, d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), s: s, mx: mx, my: my, x: x, y: y }; }
      else if (p.length === 1) g = { two: 0, px: p[0][0], py: p[0][1], x: x, y: y };
      o.classList.add('moving');
    }
    o.addEventListener('touchstart', function (e) { if (e.target.closest('.kzcr-acts')) return; e.preventDefault(); start(pts(e)); }, { passive: false });
    o.addEventListener('touchmove', function (e) {
      if (!g) return; e.preventDefault(); var p = pts(e);
      if (g.two && p.length >= 2) {
        var d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[1][1]) / 2, ns = Math.max(min, Math.min(min * 6, g.s * d / g.d)), k = ns / g.s;
        s = ns; x = mx + (g.x - g.mx) * k; y = my + (g.y - g.my) * k;
      } else if (!g.two && p.length === 1) { x = g.x + p[0][0] - g.px; y = g.y + p[0][1] - g.py; }
      draw();
    }, { passive: false });
    o.addEventListener('touchend', function (e) { var p = pts(e); if (p.length) start(p); else { g = null; o.classList.remove('moving'); } });
    // mouse (and the test browser): drag + wheel
    o.addEventListener('mousedown', function (e) { if (e.target.closest('.kzcr-acts')) return; g = { two: 0, px: e.clientX, py: e.clientY, x: x, y: y, m: 1 }; o.classList.add('moving'); });
    window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu);
    function mm(e) { if (g && g.m) { x = g.x + e.clientX - g.px; y = g.y + e.clientY - g.py; draw(); } }
    function mu() { if (g && g.m) { g = null; o.classList.remove('moving'); } }
    o.addEventListener('wheel', function (e) { e.preventDefault(); var ns = Math.max(min, Math.min(min * 6, s * Math.exp(-e.deltaY / 400))), k = ns / s; s = ns; x = cx + (x - cx) * k; y = cy + (y - cy) * k; draw(); }, { passive: false });
    function done() {
      window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu);
      document.documentElement.classList.remove('kzcr-on'); o.classList.add('out');
      setTimeout(function () { o.remove(); URL.revokeObjectURL(url); }, 220);
    }
    o.querySelector('[data-cr="x"]').addEventListener('click', done);
    o.querySelector('[data-cr="ok"]').addEventListener('click', function () {
      var S = 512, c = document.createElement('canvas'); c.width = c.height = S; var cx2 = c.getContext('2d');
      var sx = (cx - D / 2 - (x - iw * s / 2)) / s, sy = (cy - D / 2 - (y - ih * s / 2)) / s, sw = D / s;
      cx2.imageSmoothingQuality = 'high'; cx2.drawImage(img, sx, sy, sw, sw, 0, 0, S, S);
      try { K.set('avatar', c.toDataURL('image/jpeg', 0.86)); } catch (er) {}
      try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {}
      done();
    });
    K.__kzcrop = { get: function () { return { x: x, y: y, s: s, cx: cx, cy: cy, D: D, min: min, snapX: snapX, snapY: snapY }; } };
  }
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztoday-1027b.js ==== */
;try {
/* Oct 27 · kztoday-1027 (all pages). the founder:
   1. "Lock in my plan should be fixed below Repeat every day": in Plan today the gold button was sticky to the bottom and sat on
      top of the Repeat row. It now comes right after the Repeat row (moved in the page), in the normal flow.
   2. "This, the zoom on the Today tab, should be replaced by the second picture's view": tapping your plan on Today opens
      Plan today (the editor: tasks, ×, Repeat, Lock in my plan) instead of the "Last night's plan" view.
      After you lock it in, the view still closes straight back to Today (kzplanfix-1027).
   3. "Line all these up": the long-term milestone circle (kzseg) is moved sideways so its centre is exactly under the
      daily checks' centres in the same list. Styles: kztoday-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kztoday) return; K.__kztoday = 1;   // 1027b replaces kztoday-1027
  function wrap() {
    if (K.openPlanView && !K.openPlanView.__kzt && K.openPlanner) {
      var f = function (day) { try { return K.openPlanner(day); } catch (e) {} };
      f.__kzt = 1; f.__orig = K.openPlanView; K.openPlanView = f;
    }
  }
  function lockBelow() {
    [].forEach.call(document.querySelectorAll('.kz-pm-in'), function (box) {
      var b = box.querySelector('[data-t="pm-save"]'), rep = box.querySelector('.kz-pm-rep');
      if (!b || !rep || rep.parentNode !== box || b.parentNode !== box) return;
      if (rep.nextElementSibling !== b) box.insertBefore(b, rep.nextSibling);
      b.classList.add('kzt-lock');
    });
  }
  function align() {
    var ref = [].filter.call(document.querySelectorAll('button.kz-check'), function (x) { return x.offsetParent; })[0]; if (!ref) return;
    var rr = ref.getBoundingClientRect(), cx = rr.left + rr.width / 2;
    [].forEach.call(document.querySelectorAll('.kzseg'), function (s) {
      if (!s.offsetParent) return;
      var cur = parseFloat(s.style.getPropertyValue('--kzt-dx')) || 0, g = s.querySelector('.kzseg-g') || s, r = g.getBoundingClientRect();
      var dx = Math.round((cur + cx - (r.left + r.width / 2)) * 2) / 2;
      if (Math.abs(dx) > 24) return;   // a different column (another layout): leave it
      if (dx !== cur) s.style.setProperty('--kzt-dx', dx + 'px');
    });
  }
  var at = 0; function run() { q = 0; wrap(); lockBelow(); clearTimeout(at); at = setTimeout(align, 160); }   // 1027b: align measures positions (forces layout), so it runs once the page has been still for 160 ms, not on every frame of a check-off glide
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i]; if (t.type === 'attributes' && t.attributeName === 'style') continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('resize', soon);
  soon(); setTimeout(soon, 400); setTimeout(soon, 1500);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsheetmo-1028.js ==== */
;try {
/* Oct 28 · a bottom sheet that closes slides down instead of vanishing (styles: kzsheetmo-1028.css). The app hides a
   sheet by setting its hidden attribute; this keeps it drawn for 260 ms with class kz-closing (taps pass through), so
   every check of sheet.hidden still sees it closed right away. Reopening mid-slide just opens it again. */
(function () {
  if (window.__kzsmo) return; window.__kzsmo = 1;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var RMO = window.__RealMO || MutationObserver;
  function seen(el, was) {
    if (!el.classList || !el.classList.contains('kz-sheet49')) return;
    if (el.hasAttribute('hidden')) {
      if (was !== null || el.classList.contains('kz-closing')) return;   // only a sheet that was showing
      el.classList.add('kz-closing'); clearTimeout(el.__kzsmo);
      el.__kzsmo = setTimeout(function () { el.classList.remove('kz-closing'); }, 270);
    } else if (el.classList.contains('kz-closing')) { clearTimeout(el.__kzsmo); el.classList.remove('kz-closing'); }
  }
  function boot() {
    new RMO(function (recs) { for (var i = 0; i < recs.length; i++) seen(recs[i].target, recs[i].oldValue); })
      .observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden'], attributeOldValue: true });
  }
  if (document.documentElement) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzkb-1028.js ==== */
;try {
/* Oct 29 · the founder: "when I try to edit my notes or add a reminder it glitches and doesn't let me click anything or exit out",
   and "no matter what page you're on, the enter button on the keyboard closes the keyboard".
   1. The note editor (Journal → Notes, + → Note to self) is a full-height sheet whose text box grows with the note. When the
      keyboard came up, the keyboard helper (1dddad8ca7f2.js) slid the whole sheet up by however far the bottom of that box sat
      under the keyboard; with a long note that was most of the screen, so Cancel / Save went off the top. Now the editor is
      never slid: while the keyboard is up it is sized to the space above the keyboard and its body scrolls on its own; the
      text box stops growing at about a third of the screen and scrolls inside (styles: kzkb-1028.css).
   2. Return closes the keyboard in every text box, multi-line ones included. Boxes whose Return already did something (add a
      to-do, save a name) still do it first (that part is 1dddad8ca7f2.js); in a multi-line box Return no longer adds a line. */
(function () {
  if (window.__kzkb28) return; window.__kzkb28 = 1;
  var vv = window.visualViewport;
  function fit() {
    var back = document.querySelector('.kznt-back'); if (!back) return;
    var open = vv && (window.innerHeight - (vv.height + vv.offsetTop)) > 100;
    if (open) { back.classList.add('kz-kbfit'); back.style.top = Math.round(vv.offsetTop) + 'px'; back.style.height = Math.round(vv.height) + 'px'; back.style.bottom = 'auto'; }
    else if (back.classList.contains('kz-kbfit')) { back.classList.remove('kz-kbfit'); back.style.top = ''; back.style.height = ''; back.style.bottom = ''; }
    var sh = back.querySelector('.kznt-sheet'); if (sh && sh.style.translate) sh.style.translate = '';
    var a = document.activeElement, body = back.querySelector('.kznt-body');
    if (open && a && body && body.contains(a) && a.getBoundingClientRect) {   // keep the box you type in inside the sheet's own scroll
      var r = a.getBoundingClientRect(), b = body.getBoundingClientRect();
      if (r.top < b.top) body.scrollTop -= (b.top - r.top) + 8; else if (r.top > b.bottom - 60) body.scrollTop += r.top - (b.bottom - 60);
    }
  }
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); }
  document.addEventListener('focusin', function () { setTimeout(fit, 0); setTimeout(fit, 400); }, true);
  document.addEventListener('focusout', function () { setTimeout(fit, 80); }, true);
  // Return closes the keyboard in multi-line boxes too (single-line ones are handled by 1dddad8ca7f2.js)
  document.addEventListener('keydown', function (e) {
    var t = e.target; if (e.key !== 'Enter' || e.isComposing || e.shiftKey || !t) return;
    if (t.tagName === 'TEXTAREA' || t.isContentEditable) { e.preventDefault(); t.blur(); }
  }, true);
  document.addEventListener('focusin', function (e) { var t = e.target; if (t && t.tagName === 'TEXTAREA' && !t.hasAttribute('enterkeyhint')) t.setAttribute('enterkeyhint', 'done'); }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kztodoany-1027b.js ==== */
;try {
/* Oct 27 b · replaces kztodoany-1027.js. The To-do in the + sheet on every tab is now the full Today to-do form
   (the founder: "don't make it simplified"): When (Today / Tomorrow / This week / Pick dates with the month calendar),
   Repeat (added by kzrepeat-1027, which reads the same data-t fields), Time of day bar, Exact time + reminder.
   The markup and behaviour are copied from Today's sheet (index.html) so both look and work the same. */
(function () {
  var K = window.KZ; if (!K || window.__kzta) return; window.__kzta = 1;
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  var st = { when: 'today', tFrom: '', tTo: '', tPart: 'any', calM: null, calFresh: false };
  var kd = function (d) { return K.key(d); };
  function q(sh, k) { return sh.querySelector('[data-t="' + k + '"]'); }
  var BOX = '<label class="kz-field49"><span class="kz-label49">The to-do</span><input class="kzta-in" maxlength="90" placeholder="e.g. Email my professor" autocomplete="off" enterkeyhint="done"></label>' +
    '<div class="kz-tfields" data-t="tfields">' +
    '<div class="kz-field49"><span class="kz-label49">When</span><div class="kz-chips49" data-t="twhen" role="group" aria-label="When"><button type="button" data-w="today" aria-pressed="true">Today</button><button type="button" data-w="tmr" aria-pressed="false">Tomorrow</button><button type="button" data-w="week" aria-pressed="false">This week</button><button type="button" data-w="pick" aria-pressed="false">Pick dates</button></div></div>' +
    '<div class="kz-mcal" data-t="tcal" hidden></div><p class="kz-trange" data-t="trange"></p>' +
    '<div class="kz-field49" data-t="tpart-w"><span class="kz-label49">Time of day</span><div class="kz-chips49" data-t="tpart" role="group" aria-label="Part of the day"></div></div>' +
    '<label class="kz-steprow kz-switchrow kz-tuse-old" hidden><span><strong>At a set time</strong><em>With a reminder on your phone</em></span><input type="checkbox" class="kz-sw49" data-t="tuse"></label>' +
    '<div class="kz-ttime" data-t="ttime-w" hidden><label class="kz-field49"><span class="kz-label49">Time</span><input type="time" data-t="ttime" value="09:00"></label>' +
    '<label class="kz-field49"><span class="kz-label49">Remind me</span><select data-t="tremind"></select></label><button type="button" class="kz-tl-link" data-tl="parts">No specific time</button></div>' +
    '</div><button type="button" class="kzta-go"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Add to-do</button>';
  function inject() {
    Array.prototype.forEach.call(document.querySelectorAll('.kz-goalsheet .kz-kindseg'), function (seg) {
      if (seg.querySelector('[data-kind="todo"]')) return;
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('data-kind', 'todo'); b.setAttribute('aria-checked', 'false'); b.className = 'kzta-kind'; b.textContent = 'To-do';
      seg.insertBefore(b, seg.querySelector('[data-kind="quit"]') || null);
      var form = seg.closest('form'); if (form && !form.querySelector('.kzta-box')) {
        var box = document.createElement('div'); box.className = 'kzta-box'; box.innerHTML = BOX;
        var note = form.querySelector('.kznt-entry'); (note || seg).parentNode.insertBefore(box, (note || seg).nextSibling);
        var rem = q(box, 'tremind'); rem.innerHTML = (K.REMIND || []).map(function (r) { return '<option value="' + r[0] + '">' + r[1] + '</option>'; }).join('') + '<option value="-1">No reminder</option>';
      }
    });
  }
  function sheetOf(el) { return el && el.closest && el.closest('.kz-sheet49'); }
  function setWhen(sh, w) {
    st.when = w; var t = K.today();
    if (w === 'today') { st.tFrom = kd(t); st.tTo = ''; } else if (w === 'tmr') { st.tFrom = kd(K.addDays(t, 1)); st.tTo = ''; }
    else if (w === 'week') { st.tFrom = kd(t); st.tTo = kd(K.addDays(t, (7 - t.getDay()) % 7)); }
    else if (w === 'pick') { st.tFrom = kd(t); st.tTo = ''; st.calFresh = true; }
    paintWhen(sh);
  }
  function paintWhen(sh) {
    q(sh, 'twhen').querySelectorAll('[data-w]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.w === st.when)); });
    var useT = q(sh, 'tuse').checked; q(sh, 'ttime-w').hidden = !useT; q(sh, 'tpart-w').hidden = useT;
    var BAR = (K.PARTS || []).filter(function (x) { return x[0] !== 'any'; }), cur = (K.PARTS || []).filter(function (x) { return x[0] === st.tPart; })[0];
    q(sh, 'tpart').innerHTML = '<div class="kz-tl-bar" role="radiogroup" aria-label="Time of day">' + BAR.map(function (x) { return '<button type="button" role="radio" class="kz-tl-' + x[0] + '" data-part="' + x[0] + '" aria-checked="' + (x[0] === st.tPart) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div class="kz-tl-ticks" aria-hidden="true"><span>Morning</span><span>12 PM</span><span>5 PM</span><span>9 PM</span><span>Late</span></div>' +
      '<div class="kz-tl-row"><span class="kz-tl-now">' + (st.tPart === 'any' ? 'Anytime' : (cur ? cur[1] : 'Anytime')) + ' · no reminder</span><span class="kz-tl-acts">' + (st.tPart !== 'any' ? '<button type="button" class="kz-tl-link" data-part="any">Anytime</button>' : '') + '<button type="button" class="kz-tl-link" data-tl="time">Exact time</button></span></div>';
    q(sh, 'tcal').hidden = st.when !== 'pick'; if (st.when === 'pick') paintCal(sh);
    var f = function (k) { return new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); };
    q(sh, 'trange').textContent = st.tTo && st.tTo !== st.tFrom ? 'Shows on Today from ' + f(st.tFrom) + ' to ' + f(st.tTo) + '. Done any day in between counts.' : st.when === 'pick' ? 'Shows on Today on ' + f(st.tFrom) + '. Tap a second day to make it a stretch of days.' : st.when === 'tmr' ? 'Shows up tomorrow.' : st.when === 'week' ? 'Shows every day until ' + f(st.tTo) + ', or until you check it off.' : 'Just for today.';
  }
  function paintCal(sh) {
    var t = K.today(); if (!st.calM) st.calM = new Date(t.getFullYear(), t.getMonth(), 1);
    var y = st.calM.getFullYear(), m = st.calM.getMonth(), first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = first.getDay(), tk = kd(t), cells = '';
    for (var i = 0; i < lead; i++) cells += '<span></span>';
    for (var d = 1; d <= days; d++) { var k = kd(new Date(y, m, d)), past = k < tk, inR = st.tFrom && st.tTo && k > st.tFrom && k < st.tTo, ends = k === st.tFrom || k === st.tTo;
      cells += '<button type="button" data-cal="' + k + '"' + (past ? ' disabled' : '') + ' class="' + (ends ? 'end' : inR ? 'in' : '') + (k === tk ? ' today' : '') + '">' + d + '</button>'; }
    var canBack = y > t.getFullYear() || m > t.getMonth();
    q(sh, 'tcal').innerHTML = '<div class="kz-mcal-h"><button type="button" data-calnav="-1" aria-label="Previous month"' + (canBack ? '' : ' disabled') + '>‹</button><b>' + first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) + '</b><button type="button" data-calnav="1" aria-label="Next month">›</button></div>' +
      '<div class="kz-mcal-w">' + ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(function (x) { return '<i>' + x + '</i>'; }).join('') + '</div><div class="kz-mcal-g">' + cells + '</div>';
  }
  function setOn(sh, on) {
    sh.classList.toggle('kzta-on', on);
    var t = sh.querySelector('[data-gx="t"]'); if (t) { if (on) { if (!t.__kzta) t.__kzta = t.textContent; t.textContent = 'New to-do'; } else if (t.__kzta && t.textContent === 'New to-do') t.textContent = t.__kzta; }
    var tb = sh.querySelector('.kzta-kind'); if (tb) tb.setAttribute('aria-checked', String(on));
    if (!on && !sh.querySelector('.kz-kindseg [data-kind]:not([data-kind="todo"])[aria-checked="true"]')) {   // give the goal kinds their pick back, or the sheet won't reopen
      var pv = sh.querySelector('.kz-kindseg [data-kind="' + (sh.__kztaPrev || 'long') + '"]') || sh.querySelector('.kz-kindseg [data-kind="long"]'); if (pv) pv.setAttribute('aria-checked', 'true'); }
    if (on) { var cur = sh.querySelector('.kz-kindseg [data-kind]:not([data-kind="todo"])[aria-checked="true"]'); if (cur) sh.__kztaPrev = cur.getAttribute('data-kind');
      Array.prototype.forEach.call(sh.querySelectorAll('.kz-kindseg [data-kind]:not([data-kind="todo"])'), function (b) { b.setAttribute('aria-checked', 'false'); });
      st.tPart = 'any'; st.calM = null; var u = q(sh, 'tuse'); if (u) u.checked = false; setWhen(sh, 'today'); }
  }
  function add(sh) {
    var inp = sh.querySelector('.kzta-in'), txt = inp ? inp.value.trim() : ''; if (!txt) { if (inp) inp.focus(); return; }
    var useT = q(sh, 'tuse').checked;
    var id = K.addTodo ? K.addTodo({ txt: txt, from: st.tFrom, to: st.tTo, part: st.tPart, time: useT ? q(sh, 'ttime').value : '', remind: useT ? +q(sh, 'tremind').value : -1 }) : null; if (!id) return;
    post({ type: 'haptic', n: 2 }); try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (e) {}
    var today = st.tFrom === kd(K.today());
    inp.value = ''; inp.blur(); setOn(sh, false);
    var x = sh.querySelector('[data-gx="close"]'); if (x) x.click();
    if (K.toast) K.toast(today ? 'To-do added to Today' : 'To-do added');
  }
  // window capture: runs before the sheet's own kind handlers (kzfix3 relabels the gold button on a kind tap, which removed the label the sheet needs to reopen)
  window.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var kb = t.closest('.kz-goalsheet .kz-kindseg [data-kind]');
    if (kb) {
      var sh = sheetOf(kb); if (!sh) return;
      if (kb.getAttribute('data-kind') === 'todo') {
        e.preventDefault(); e.stopImmediatePropagation();
        if (sh.classList.contains('kzq-on')) { var lg = sh.querySelector('.kz-kindseg [data-kind="long"]'); if (lg) lg.click(); }
        setOn(sh, true); post({ type: 'tick' }); var inp = sh.querySelector('.kzta-in'); if (inp) setTimeout(function () { inp.focus(); }, 30);
      } else if (sh.classList.contains('kzta-on')) setOn(sh, false);
      return;
    }
    var sh2 = sheetOf(t); if (!sh2 || !sh2.classList.contains('kzta-on')) return;
    var w = t.closest('[data-t="twhen"] [data-w]'); if (w) { setWhen(sh2, w.dataset.w); return; }
    var p = t.closest('[data-t="tpart"] [data-part]'); if (p) { st.tPart = p.dataset.part; paintWhen(sh2); return; }
    if (t.closest('[data-t="tpart"] [data-tl="time"]')) { var u = q(sh2, 'tuse'); u.checked = true; var hr = new Date().getHours() + 1; if (st.when === 'today' && hr < 24) q(sh2, 'ttime').value = (hr < 10 ? '0' : '') + hr + ':00'; paintWhen(sh2); return; }
    if (t.closest('[data-t="ttime-w"] [data-tl="parts"]')) { q(sh2, 'tuse').checked = false; paintWhen(sh2); return; }
    var n = t.closest('[data-t="tcal"] [data-calnav]'); if (n) { st.calM = new Date(st.calM.getFullYear(), st.calM.getMonth() + +n.dataset.calnav, 1); paintCal(sh2); return; }
    var c = t.closest('[data-t="tcal"] [data-cal]'); if (c && !c.disabled) { var k = c.dataset.cal;
      if (st.calFresh || !st.tFrom || st.tTo || k < st.tFrom) { st.tFrom = k; st.tTo = ''; st.calFresh = false; } else if (k === st.tFrom) st.tTo = ''; else st.tTo = k;
      paintWhen(sh2); return; }
    var go = t.closest('.kzta-go'); if (go) { e.preventDefault(); add(sh2); }
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('kzta-in')) { e.preventDefault(); add(sheetOf(e.target)); } }, true);
  var qq = 0;
  function run() { qq = 0; inject(); Array.prototype.forEach.call(document.querySelectorAll('.kz-sheet49.kzta-on'), function (sh) { if (sh.hidden || getComputedStyle(sh).display === 'none') setOn(sh, false); }); }
  function boot() { run(); new MutationObserver(function () { if (!qq) qq = requestAnimationFrame(run); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzrib-1027.js ==== */
;try {
/* Oct 27 · a better medal ribbon. The old one was two flat slanted blocks with stripes that ran straight down
   (not along the strap), cut off square at the top. This one: two straps in a V, stripes that follow each strap,
   rounded fabric shading, the back strap darker, a small metal loop where they meet, and the tops fade out as if
   the ribbon goes on up out of view. Same colours per metal. Replaces K.medalRibbon and redraws any already drawn. */
(function () {
  var K = window.KZ; if (!K) return;
  var RIB = { bronze: ['#65562F', '#E8C9A3', '#B9A166'], silver: ['#1F3A66', '#E9EEF5', '#B9C3D1'], gold: ['#7E1820', '#F2D27A', '#E2B93B'], rose: ['#6E1E2B', '#F6C2A8', '#E59A8C'], platinum: ['#0F4E5C', '#DDF3F8', '#A9D6E0'], aurora: ['#4B2A8C', '#F7A8E0', '#C79BF2'] };
  function f2(n) { return Math.round(n * 100) / 100; }
  // a band across a strap from fraction a to b (0 = outer edge, 1 = inner edge)
  function band(side, a, b) {
    var tx = side ? function (f) { return 55 - 20 * f; } : function (f) { return 5 + 20 * f; };
    var bx = side ? function (f) { return 36 - 12 * f; } : function (f) { return 24 + 12 * f; };
    return f2(tx(a)) + ',0 ' + f2(tx(b)) + ',0 ' + f2(bx(b)) + ',38 ' + f2(bx(a)) + ',38';
  }
  function strap(side, c, id, back) {
    return '<g' + (back ? ' opacity=".82"' : '') + '>' +
      '<polygon points="' + band(side, 0, 1) + '" fill="' + c[0] + '"/>' +
      '<polygon points="' + band(side, .36, .45) + '" fill="' + c[1] + '"/><polygon points="' + band(side, .55, .64) + '" fill="' + c[1] + '"/>' +
      '<polygon points="' + band(side, 0, .14) + '" fill="#000" opacity=".28"/><polygon points="' + band(side, .86, 1) + '" fill="#000" opacity=".34"/>' +
      '<polygon points="' + band(side, .16, .28) + '" fill="#fff" opacity=".13"/>' +
      (back ? '<polygon points="' + band(side, 0, 1) + '" fill="#000" opacity=".22"/>' : '') + '</g>';
  }
  K.medalRibbon = function (n) {
    var m = K.medalMetal ? K.medalMetal(n) : 'bronze', c = RIB[m] || RIB.bronze, id = 'kzr2-' + m;
    return '<svg class="kzm-rib kzm-rib2" viewBox="0 0 60 40" aria-hidden="true" focusable="false" preserveAspectRatio="none" data-metal="' + m + '"><defs>' +
      '<linearGradient id="' + id + '-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".32" stop-color="#fff" stop-opacity="1"/></linearGradient>' +
      '<mask id="' + id + '-m" maskUnits="userSpaceOnUse" x="0" y="0" width="60" height="40"><rect width="60" height="40" fill="url(#' + id + '-fade)"/></mask>' +
      '<linearGradient id="' + id + '-ring" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".45" stop-color="' + c[2] + '"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + id + '-sh" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient></defs>' +
      '<g mask="url(#' + id + '-m)">' + strap(1, c, id, true) + strap(0, c, id, false) +
      '<rect x="0" y="0" width="60" height="40" fill="url(#' + id + '-sh)"/></g>' +
      '<rect x="25.5" y="32" width="9" height="7.5" rx="2.6" fill="url(#' + id + '-ring)" stroke="rgba(0,0,0,.35)" stroke-width=".6"/></svg>';
  };
  function metalOf(svg) {
    var m = svg.getAttribute('data-metal'); if (m) return m;
    var g = svg.querySelector('linearGradient[id^="kzr-"]'); return g ? g.id.replace(/^kzr-/, '').replace(/-sh$/, '') : '';
  }
  var N = { bronze: 1, silver: 7, gold: 30, rose: 75, platinum: 150, aurora: 365 }, byMetal = {};
  function redraw() {
    Array.prototype.forEach.call(document.querySelectorAll('svg.kzm-rib:not(.kzm-rib2)'), function (s) {
      var m = metalOf(s); if (!m || !RIB[m]) return;
      if (!byMetal[m]) { // find a number that maps to this metal (the drawing only depends on the metal)
        var n = N[m]; if (K.medalMetal && K.medalMetal(n) !== m) { for (var i = 1; i < 2000; i++) if (K.medalMetal(i) === m) { n = i; break; } }
        byMetal[m] = K.medalRibbon(n);
      }
      var t = document.createElement('div'); t.innerHTML = byMetal[m]; var nw = t.firstChild; if (s.getAttribute('style')) nw.setAttribute('style', s.getAttribute('style'));
      s.parentNode.replaceChild(nw, s);
    });
  }
  var q = 0;
  function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; try { redraw(); } catch (e) {} }); }
  function boot() { redraw(); new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) if (l[i].addedNodes.length) { soon(); return; } }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzrepeat-1103.js ==== */
;try {
/* Nov 3 · kzrepeat-1103 = kzrepeat-1027 with a new materialize (copies two weeks ahead, renames carry, a deleted day stops it).
   Oct 27 · kzrepeat-1027 (all pages). the founder, on New to-do: "Make it stick should not be on the to-do tab", "Exact time should
   not have sharp corners", "add an option to make it recurring every day, or every week, or specific days of the week, or
   just specific days this week".
   - New to-do gets a "Repeat" row: Never · Daily · Weekly · Pick days. Every week repeats on the weekday the to-do
     starts (Today or Tomorrow). Pick days shows S M T W T F S to pick the days. A repeating to-do is kept as a rule
     (kz_todorep) and each day it applies, a normal to-do for that day is added, so checking it off, XP, reminders and
     history all work exactly like any other to-do. Delete today's copy and the repeat stops (the hint says so).
   - "This week" (no repeat) gets the same day chips for the days left this week: pick some and you get one to-do on each
     of those days. Pick none and it works as before (shows every day until done).
   - The sheet gets a class for the chosen kind (kzk-todo …) so the to-do sheet never shows Make it stick.
   Styles: kzrepeat-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kzrep) return; K.__kzrep = 1;
  var DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], DL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function key(d) { return K.key ? K.key(d) : d.toISOString().slice(0, 10); }
  function today() { return K.today ? K.today() : new Date(); }
  function addDays(d, n) { return K.addDays ? K.addDays(d, n) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function dateOf(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function rules() { return K.get('todorep', []) || []; }
  function saveRules(a) { K.set('todorep', a); }
  function todos() { return K.get('todos', []) || []; }
  function applies(r, k) {
    if (k < r.start) return false; var wd = dateOf(k).getDay();
    return r.type === 'daily' || (r.type === 'weekly' && wd === dateOf(r.start).getDay()) || (r.type === 'days' && (r.days || []).indexOf(wd) > -1);
  }
  // ---------- Nov 3 (the founder: a weekday to-do only showed today, kept its old name on other days, and jumped days) ----------
  // A repeat now puts its copy on every matching day for the next two weeks (so Plan shows it on every weekday), a rename on
  // any day renames every upcoming copy and the rule, and deleting a day's copy stops the repeat from that day on (as the
  // hint says). r.made = days a copy was put on, so a copy you deleted is never re-added.
  var AHEAD = 14;
  function materialize() {
    var tk = key(today()), rs = rules(); if (!rs.length) return;
    var ts = todos(), changed = false, rchanged = false, days = [];
    for (var i = 0; i < AHEAD; i++) days.push(key(addDays(today(), i)));
    rs = rs.filter(function (r) {
      var mine = ts.filter(function (t) { return t.rep === r.id; });
      if (!r.made) { r.made = mine.map(function (t) { return t.from; }); if (r.last && r.made.indexOf(r.last) < 0 && r.last < tk) r.made.push(r.last); rchanged = true; }
      var has = {}; mine.forEach(function (t) { has[t.from] = t; });
      // a copy you deleted (today or later): the repeat stops there; later copies you haven't checked go too
      var gone = r.made.filter(function (k) { return k >= tk && !has[k]; }).sort()[0];
      if (gone) { ts = ts.filter(function (t) { return !(t.rep === r.id && t.from > gone && !t.done); }); changed = rchanged = true; return false; }
      // a rename on any upcoming copy carries to the rule and every other upcoming copy
      if (r.ptxt == null) { r.ptxt = r.txt; rchanged = true; }
      if (r.txt === r.ptxt) { var up = mine.filter(function (t) { return t.from >= tk && t.txt && t.txt !== r.ptxt; })[0]; if (up) r.txt = up.txt; }
      if (r.txt !== r.ptxt) { r.ptxt = r.txt; rchanged = true; }
      mine.forEach(function (t) { if (t.from >= tk && !t.done && t.txt !== r.txt) { t.txt = r.txt; changed = true; } });
      days.forEach(function (k) {
        if (has[k] || r.made.indexOf(k) > -1 || !applies(r, k)) return;
        var twin = ts.filter(function (t) { return !t.rep && !t.done && t.from === k && (t.to || t.from) === k && String(t.txt).trim().toLowerCase() === String(r.txt).trim().toLowerCase(); })[0];
        if (twin) { twin.rep = r.id; r.made.push(k); changed = rchanged = true; return; }   // the same to-do you already had that day becomes the copy
        ts.push({ id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e6), txt: r.txt, from: k, to: k, part: r.part || 'any', time: r.time || '', remind: r.time && r.remind >= 0 ? r.remind : -1, done: null, created: tk, rep: r.id });
        r.made.push(k); changed = rchanged = true;
      });
      var keep = r.made.filter(function (k) { return k >= key(addDays(today(), -2)); }); if (keep.length !== r.made.length) { r.made = keep; rchanged = true; }
      r.last = tk;
      return true;
    });
    if (rchanged) saveRules(rs);
    if (changed) { K.set('todos', ts); try { document.dispatchEvent(new CustomEvent('kz:todos')); } catch (e) {} if (K.syncReminders) try { K.syncReminders(true); } catch (e) {} }
  }
  K.kzrepMaterialize = materialize;
  K.todoRepeats = rules;
  K.repeatText = function (r) {
    if (!r) return ''; if (r.type === 'daily') return 'Every day';
    if (r.type === 'weekly') return 'Every ' + DL[dateOf(r.start).getDay()];
    var d = (r.days || []).slice().sort(); return d.length === 7 ? 'Every day' : d.length === 5 && d.join() === '1,2,3,4,5' ? 'Weekdays' : d.map(function (x) { return DL[x].slice(0, 3); }).join(' · ');
  };

  // ---------- the New to-do sheet ----------
  var st = { rep: 'never', days: [], week: [] };
  function sheet() { return document.querySelector('.kz-addsheet'); }
  function kindNow(sh) { var b = sh && sh.querySelector('[role=radio][data-kind][aria-checked="true"]'); return b ? b.getAttribute('data-kind') : ''; }
  function isEdit(sh) { var h = sh && sh.querySelector('h2'); return /edit/i.test(h ? h.textContent : ''); }
  function whenNow(sh) { var b = sh.querySelector('[data-t="twhen"] [aria-pressed="true"]'); return b ? b.getAttribute('data-w') : 'today'; }
  function startKey(sh) { var w = whenNow(sh), t = today(); return key(w === 'tmr' ? addDays(t, 1) : t); }
  function weekLeft() { var t = today(), out = []; for (var i = 0; i <= (7 - t.getDay()) % 7; i++) out.push(key(addDays(t, i))); return out; }
  function chip(on, attr, v, label, extra) { return '<button type="button" ' + attr + '="' + v + '" aria-pressed="' + !!on + '"' + (extra || '') + '>' + label + '</button>'; }
  function html(sh) {
    var w = whenNow(sh), h = '<div class="kz-field49 kzrp"><span class="kz-label49">Repeat</span><div class="kz-chips49 kzrp-seg">' +
      chip(st.rep === 'never', 'data-rp', 'never', 'Never') + chip(st.rep === 'daily', 'data-rp', 'daily', 'Daily') + chip(st.rep === 'weekly', 'data-rp', 'weekly', 'Weekly') + chip(st.rep === 'days', 'data-rp', 'days', 'Pick days') + '</div>';
    if (st.rep === 'days') h += '<div class="kzrp-days" role="group" aria-label="Days of the week">' + DN.map(function (n, i) { return chip(st.days.indexOf(i) > -1, 'data-rd', i, n, ' aria-label="' + DL[i] + '"'); }).join('') + '</div>';
    if (st.rep === 'never' && w === 'week') {
      var wl = weekLeft();
      h += '<div class="kzrp-days kzrp-week" role="group" aria-label="Days this week">' + wl.map(function (k) { var d = dateOf(k); return chip(st.week.indexOf(k) > -1, 'data-rw', k, DN[d.getDay()] + '<small>' + d.getDate() + '</small>', ' aria-label="' + DL[d.getDay()] + '"'); }).join('') + '</div>';
    }
    var r = { type: st.rep, start: startKey(sh), days: st.days }, hint = '';
    if (st.rep === 'daily') hint = 'Shows up every day' + (r.start > key(today()) ? ' from tomorrow' : '') + '. Delete it on a day to stop it.';
    else if (st.rep === 'weekly') hint = 'Shows up every ' + DL[dateOf(r.start).getDay()] + '. Delete it on a day to stop it.';
    else if (st.rep === 'days') hint = st.days.length ? 'Shows up every ' + K.repeatText(r) + '. Delete it on a day to stop it.' : 'Pick the days it should show up.';
    else if (w === 'week') hint = st.week.length ? 'One to-do on each day you picked.' : 'Pick days to get one on each, or leave them and it stays until it’s done.';
    if (hint) h += '<p class="kzrp-hint">' + hint + '</p>';
    return h + '</div>';
  }
  function paint() {
    var sh = sheet(); if (!sh) return;
    var k = kindNow(sh); ['long', 'daily', 'todo', 'quit'].forEach(function (x) { sh.classList.toggle('kzk-' + x, x === k); });
    var tf = sh.querySelector('[data-t="tfields"]'), box = sh.querySelector('.kzrp-box');
    var show = tf && !tf.hidden && k === 'todo' && !isEdit(sh);
    if (!show) { if (box) box.hidden = true; return; }
    if (!box) { box = document.createElement('div'); box.className = 'kzrp-box'; var when = tf.querySelector('[data-t="twhen"]'); var f = when && when.closest('.kz-field49'); tf.insertBefore(box, f ? f.nextSibling : tf.firstChild); }
    box.hidden = false;
    // a repeat starts Today or Tomorrow: This week / Pick dates don't apply to it
    if (st.rep !== 'never') { var w = whenNow(sh); if (w === 'week' || w === 'pick') { var t = sh.querySelector('[data-t="twhen"] [data-w="today"]'); if (t) t.click(); } }
    sh.classList.toggle('kzrp-on', st.rep !== 'never' || (whenNow(sh) === 'week' && st.week.length > 0));
    var h = html(sh); if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kzrp-box button'); if (!b) return;
    e.preventDefault();
    if (b.hasAttribute('data-rp')) { st.rep = b.getAttribute('data-rp'); if (st.rep === 'days' && !st.days.length) st.days = [today().getDay()]; }
    else if (b.hasAttribute('data-rd')) { var i = +b.getAttribute('data-rd'), j = st.days.indexOf(i); if (j > -1) st.days.splice(j, 1); else st.days.push(i); }
    else if (b.hasAttribute('data-rw')) { var k = b.getAttribute('data-rw'), m = st.week.indexOf(k); if (m > -1) st.week.splice(m, 1); else st.week.push(k); }
    try { navigator.vibrate(4); } catch (er) {}
    paint();
  });
  // When chips: picking another start resets the this-week days
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.kz-addsheet [data-t="twhen"] [data-w]')) { st.week = []; setTimeout(paint, 0); } }, true);

  // saving: a repeat becomes a rule (+ today's copy if it applies); picked days this week become one to-do per day
  var add = K.addTodo;
  if (add && !add.__kzrep) {
    var wrapped = function (o) {
      var sh = sheet(), open = sh && !sh.hidden && getComputedStyle(sh).display !== 'none' && kindNow(sh) === 'todo' && !isEdit(sh);
      if (open && st.rep !== 'never' && !(st.rep === 'days' && !st.days.length)) {
        var tm = /^\d\d:\d\d$/.test(o.time || '') ? o.time : '';
        var r = { id: 'r' + Date.now().toString(36), txt: String(o.txt || '').trim().slice(0, 90), type: st.rep, days: st.days.slice(), start: o.from || key(today()), part: tm ? (K.partOfTime ? K.partOfTime(tm) : 'any') : (o.part || 'any'), time: tm, remind: tm && o.remind != null && o.remind >= 0 ? +o.remind : -1, last: '' };
        if (!r.txt) return null;
        var rs = rules(); rs.push(r); saveRules(rs); reset(); materialize();
        return todos().filter(function (t) { return t.rep === r.id; })[0] || r;
      }
      if (open && st.rep === 'never' && whenNow(sh) === 'week' && st.week.length) {
        var days = st.week.slice().sort(), last = null; reset();
        days.forEach(function (k) { var x = {}; for (var p in o) x[p] = o[p]; x.from = k; x.to = k; last = add.call(K, x); });
        return last;
      }
      return add.apply(K, arguments);
    };
    wrapped.__kzrep = 1; K.addTodo = wrapped;
  }
  function reset() { st = { rep: 'never', days: [], week: [] }; var b = document.querySelector('.kzrp-box'); if (b) b.__h = ''; }
  // a fresh sheet starts from Never
  var wasOpen = false;
  function watchOpen() { var sh = sheet(), open = !!(sh && !sh.hidden); if (open && !wasOpen) reset(); wasOpen = open; }

  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { q = 0; watchOpen(); paint(); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzrp-box')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-checked', 'aria-pressed'] });
  materialize();
  document.addEventListener('visibilitychange', function () { if (!document.hidden) materialize(); });
  // deleting today's copy stops the repeat: noticed right away (not only the same day), so tomorrow doesn't bring it back
  var mq = 0; document.addEventListener('kz:todos', function () { clearTimeout(mq); mq = setTimeout(materialize, 50); });
  setInterval(function () { if (!document.hidden) materialize(); }, 60000);   // past midnight with the app open
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzrpweek-1027.js ==== */
;try {
/* Oct 27 · New to-do → Repeat → Pick days: choose "Every week" (repeats on those days until you stop it) or
   "Just this week" (one to-do on each picked day left this week, no repeat). the founder: "pick days and have it repeat
   weekly, or never". Works on top of kzrepeat-1027 by driving its own buttons, so saving stays the same code:
   Just this week = Repeat Never + When This week + those days picked. */
(function () {
  if (window.__kzrpw) return; window.__kzrpw = 1;
  var DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  function box() { var all = document.querySelectorAll('.kzrp-box'); for (var i = 0; i < all.length; i++) if (!all[i].hidden && all[i].offsetParent) return all[i]; return null; }
  function sheetOf(b) { return b.closest('.kz-sheet49'); }
  function mode(b) {
    if (b.querySelector('.kzrp-seg [data-rp="days"][aria-pressed="true"]')) return 'every';
    var sh = sheetOf(b); if (b.querySelector('.kzrp-seg [data-rp="never"][aria-pressed="true"]') && sh && sh.querySelector('[data-t="twhen"] [data-w="week"][aria-pressed="true"]')) return 'once';
    return '';
  }
  function paint() {
    q = 0; var b = box(); if (!b) return;
    var m = mode(b), tg = b.querySelector('.kzrpw');
    if (!m) { if (tg) tg.remove(); return; }
    var anchor = b.querySelector('.kzrp-days'); if (!anchor) return;
    var h = '<button type="button" data-rpw="every" aria-pressed="' + (m === 'every') + '">Every week</button><button type="button" data-rpw="once" aria-pressed="' + (m === 'once') + '">Just this week</button>';
    if (!tg) { tg = document.createElement('div'); tg.className = 'kzrpw'; tg.setAttribute('role', 'group'); tg.setAttribute('aria-label', 'How often'); }
    if (tg.__h !== h) { tg.__h = h; tg.innerHTML = h; }
    if (tg.nextSibling !== anchor) anchor.parentNode.insertBefore(tg, anchor);
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(paint); }
  function later(fn) { setTimeout(fn, 30); }
  // each tap redraws the chips, so find them again before every tap
  function pickEach(sel, want) {
    for (var guard = 0; guard < 14; guard++) {
      var bx = box(); if (!bx) return;
      var c = [].filter.call(bx.querySelectorAll(sel), function (x) { return (x.getAttribute('aria-pressed') === 'true') !== !!want(x); })[0];
      if (!c) return; c.click();
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-rpw]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var b = t.closest('.kzrp-box'), sh = b && sheetOf(b); if (!sh) return;
    var want = t.getAttribute('data-rpw'), m = mode(b); if (want === m) return;
    if (want === 'once') {
      var days = [].map.call(b.querySelectorAll('.kzrp-days [data-rd][aria-pressed="true"]'), function (x) { return +x.getAttribute('data-rd'); });
      b.querySelector('[data-rp="never"]').click();
      later(function () { var w = sh.querySelector('[data-t="twhen"] [data-w="week"]'); if (w) w.click();
        later(function () { pickEach('.kzrp-week [data-rw]', function (c) { var k = c.getAttribute('data-rw').split('-'); return days.indexOf(new Date(+k[0], +k[1] - 1, +k[2]).getDay()) > -1; }); soon(); }); });
    } else {
      var wds = [].map.call(b.querySelectorAll('.kzrp-week [data-rw][aria-pressed="true"]'), function (c) { var k = c.getAttribute('data-rw').split('-'); return new Date(+k[0], +k[1] - 1, +k[2]).getDay(); });
      var td = sh.querySelector('[data-t="twhen"] [data-w="today"]'); if (td) td.click();
      later(function () { var bx = box(); if (!bx) return; bx.querySelector('[data-rp="days"]').click();
        later(function () { if (wds.length) pickEach('.kzrp-days [data-rd]', function (c) { return wds.indexOf(+c.getAttribute('data-rd')) > -1; }); soon(); }); });
    }
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tick' }); } catch (er) {}
  }, true);
  function boot() { new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden'] }); soon(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzfx-1027.js ==== */
;try {
/* Oct 27 · kzfx-1027 (all pages): the little leaves that burst and fall when you check something off were added straight
   into the page (<body>), ~20 per tap. About a dozen helpers watch the page for changes, so every leaf made them all look
   again and measure the page, frame after frame, while the row was gliding: that was most of the "heavy" feel of a check-off.
   The leaves now go into their own layer next to the page (#kz-fx, outside <body>), so the helpers don't see them. They look
   and move exactly the same (they're fixed-position pieces either way). */
(function () {
  if (window.__kzfx || !document.body) return; window.__kzfx = 1;
  var fx = document.createElement('div'); fx.id = 'kz-fx'; fx.setAttribute('aria-hidden', 'true');
  document.documentElement.appendChild(fx);
  var FX = /(^|\s)kz-leaf(p|fall)(\s|$)/, ap = document.body.appendChild;
  document.body.appendChild = function (n) {
    if (n && n.nodeType === 1 && FX.test(typeof n.className === 'string' ? n.className : '')) { if (!fx.isConnected) document.documentElement.appendChild(fx); return fx.appendChild(n); }
    return ap.call(this, n);
  };
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzmename-1030.js ==== */
;try {
/* Oct 30 · the founder (Me page): "take away the blank space below where you edit your name and make the edit your name a pop up
   not an expansion". Tapping your name on Me no longer unfolds a panel under the card (that panel also carried empty space
   from the account buttons, which are hidden). It opens a small pop-up instead: "Your name", the field (focused), Save and
   Cancel. Save uses the page's own name form (same storage, repaint and "Saved" toast). Tapping the photo still opens the
   photo options (kzfix3). Tap outside, Cancel or Escape closes it. Styles: kzmename-1030.css */
(function () {
  var K = window.KZ; if (!K || K.__kzmename) return; K.__kzmename = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var pop = null;
  function nameOf() { return K.userName ? K.userName() : String(K.get('username', '') || ''); }
  function close() {
    if (!pop) return; var p = pop; pop = null;
    var i = p.querySelector('input'); if (i) i.blur();
    p.classList.remove('on'); setTimeout(function () { p.remove(); }, 220);
  }
  function save() {
    if (!pop) return;
    var v = pop.querySelector('input').value.trim().slice(0, 24);
    var form = document.querySelector('#kz-me-panel form'), inp = document.getElementById('kz-me-name');
    if (form && inp) { inp.value = v; if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); }
    else { K.set('username', v); if (K.toast) K.toast(v ? 'Saved' : 'Name removed'); }
    post({ type: 'haptic', n: 1 }); close();
  }
  function open() {
    if (pop) return;
    pop = document.createElement('div'); pop.className = 'kzmn';
    pop.innerHTML = '<form class="kzmn-card" role="dialog" aria-modal="true" aria-labelledby="kzmn-t" novalidate>' +
      '<label class="kzmn-t" id="kzmn-t" for="kzmn-in">Your name</label>' +
      '<input id="kzmn-in" maxlength="24" autocomplete="given-name" enterkeyhint="done" placeholder="First name">' +
      '<div class="kzmn-acts"><button type="button" class="kzmn-b" data-kzmn="x">Cancel</button><button type="submit" class="kzmn-b gold">Save</button></div></form>';
    document.body.appendChild(pop);
    var inp = pop.querySelector('input'); inp.value = nameOf();
    pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('[data-kzmn="x"]')) { e.preventDefault(); close(); } });
    pop.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); save(); });
    requestAnimationFrame(function () { if (pop) pop.classList.add('on'); });
    try { inp.focus({ preventScroll: true }); var n = inp.value.length; inp.setSelectionRange(n, n); } catch (e) { inp.focus(); }
  }
  addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('.kz-set-av')) return;               // the photo keeps its own options
    if (!t.closest('#kz-me .kz-set-prof')) return;
    e.preventDefault(); e.stopImmediatePropagation(); open();
  }, true);
  addEventListener('keydown', function (e) { if (pop && e.key === 'Escape') close(); });
  addEventListener('pagehide', close);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzshield-1102c.js ==== */
;try {
/* Nov 2 (b: the Tomorrow card footer redrawn in the climb's style) · one shield rule everywhere (the founder: "make it so you get a shield when you hit a checkpoint", "no contradictions").
   A shield comes at each checkpoint: day 7, 11, 22, 33, 44 and 55 in a row (the streak), check-off 7, 11, 22, 33, 44 and 55 (Kaizen 66). Hold 2.
   K.shieldNext(n) says how far the next one is; the shield track (Plan/Me) and the Tomorrow card count toward it instead of
   "the next 7 days". Replaces K.shieldTrack and K.tmrShield from index.html / kzbase-1026i.js. */
(function () {
  var K = window.KZ; if (!K || K.__kzshield) return; K.__kzshield = 1;
  var CPS = [7, 11, 22, 33, 44, 55], CYC = 66;
  K.SHIELD_AT = CPS;
  K.shieldNext = function (n) {
    n = Math.max(0, n | 0); var base = Math.floor(n / CYC) * CYC, c = n - base, prev = 0, next = null;
    for (var i = 0; i < CPS.length; i++) { if (CPS[i] > c) { next = CPS[i]; break; } prev = CPS[i]; }
    if (next === null) { prev = CPS[CPS.length - 1]; next = CYC + CPS[0]; }
    return { at: base + next, prog: c - prev, span: next - prev, left: next - c };
  };
  var SHI = function (on) { return '<svg class="kz-shi' + (on ? ' on' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 2.8v5.8c0 4.8-3.2 8.9-7.5 10.4-4.3-1.5-7.5-5.6-7.5-10.4V5.3z"/>' + (on ? '<path class="t" d="M8.6 12.1l2.4 2.4 4.5-4.7"/>' : '') + '</svg>'; };
  function pipsOn(prog, span) { return Math.max(0, Math.min(7, Math.round(7 * prog / (span || 1)))); }
  K.shieldTrack = function () {
    var si = K.streakInfo(), sh = Math.min(2, si.shields || 0), st = K.streak(), full = sh >= 2, nx = K.shieldNext(st), on = full ? 7 : pipsOn(nx.prog, nx.span), left = nx.left;
    var pips = ''; for (var i = 0; i < 7; i++) pips += '<i' + (i < on ? ' class="on"' : '') + '></i>';
    return '<div class="kz-shtrack' + (full ? ' full' : '') + '" role="img" aria-label="' + sh + ' of 2 streak shields. ' + (full ? 'Full.' : left + (left === 1 ? ' day' : ' days') + ' to the next checkpoint, day ' + nx.at + '.') + '">' +
      '<div class="kz-sh-slots">' + SHI(sh > 0) + SHI(sh > 1) + '</div><div class="kz-sh-pips">' + pips + '</div>' +
      '<div class="kz-sh-next">' + (full ? '<b>FULL</b>' : '<b>' + left + '</b><small>' + (left === 1 ? 'DAY' : 'DAYS') + '</small>') + '</div></div>';
  };
  // Tomorrow card footer (Nov 2 · "fit the theme… make the words line up"): streak on one line, the two shield slots on the
  // right, then the same checkpoint track as the Kaizen 66 card (day 7, 11, 22, 33, 44, 55, the flag at 66) and one line under it.
  var SH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l7.5 2.8v5.8c0 4.8-3.2 8.9-7.5 10.4-4.3-1.5-7.5-5.6-7.5-10.4V5.3z"/></svg>';
  var FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21.5V3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6 4.3c2.7-1.5 5.1-1.1 7.4-.2 2.2.9 4.4 1.3 6.9-.1v9.2c-2.5 1.4-4.7 1-6.9.1-2.3-.9-4.7-1.3-7.4.2z" fill="currentColor"/></svg>';
  // Nov 2 c · the founder: "take away the streak view from the tomorrow tab… the streak only applies to the Kaizen 66". The footer is gone (the line hides when empty).
  K.tmrShield = function () { return ''; };

})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzmtn-1104.js ==== */
;try {
/* Dec 15 · perf-cleanup step 1 (the founder: "Mountains are gone. The 66 card is the grid now."). Slim copy of kzmtn-1104 for Today:
   K.mtn (the numbers), K.share and K.shareCard stay exactly as they were. The mountain drawing, the old Kaizen 66 mountain card,
   Growth row, goal scene, summit screen, tree-art swap and stage lines are gone, and so is the page watcher that repainted them
   on every change. K.mtnHero / K.mtnScene / K.mtnSceneFull answer null (both callers already handle that).
   The full original is in _to_delete/step1-today/kzmtn-1104.from-index.js. */
(function () {
  var K = window.KZ, de = document.documentElement; if (!K || K.__kzmtn) return; K.__kzmtn = 1;
  var esc = K.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ART = (window.KZ_ART || '/art/') + 'mtn/';
  var TOP = 66, STEP = 131, TOPFT = TOP * STEP, CPS = [7, 11, 22, 33, 44, 55], SEVEN = 7;
  // 31 habit peaks, 7 fog valleys, 6 ridges: no two goals of a kind share a photo until every photo of that kind is in use
  var POOL = ["h1", "h2", "h3", "h4", "p01", "p02", "p03", "p05", "p06", "p07", "p08", "p09", "p11", "p12", "p13", "p14", "p15", "p16", "p17", "p18", "p19", "p20", "p23", "p25"];
  var SPOOL = ['storm', 's01', 's02', 's03', 's04', 's05', 's06'];
  function num(n) { return Math.round(n).toLocaleString('en-US'); }
  function ft(n) { return num(n * STEP) + ' ft'; }            // n check-offs → feet
  K.mtnFeet = ft;
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function goals() { try { return K.goals() || []; } catch (e) { return []; } }
  function allGoals() { try { return (K.allGoals ? K.allGoals() : goals()) || []; } catch (e) { return goals(); } }
  function byId(id) { var a = allGoals(); for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function nextCp(n) { for (var i = 0; i < CPS.length; i++) if (n < CPS[i]) return CPS[i]; return TOP; }
  function k66run() { try { var st = K.k66 && K.k66.state(), r = st && st.run; return r && (r.state === 'live' || r.state === 'pending') ? r : null; } catch (e) { return null; } }
  function D(k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); }
  function key(d) { return K.key ? K.key(d) : d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function todayKey() { try { return key(K.today ? K.today() : new Date()); } catch (e) { return key(new Date()); } }
  function summits() { var m = null; try { m = K.get('summit', null); } catch (e) {} return m && typeof m === 'object' ? m : {}; }
  function kind(g) {
    if (g.quit || g.kind === 'quit') return 'storm';
    try { if (K.bd && K.bd.isMs && K.bd.isMs(g)) return 'exped'; } catch (e) {}
    return 'climb';
  }
  function doneDays(gid) {
    var d = {}; try { d = ((K._getRO ? K._getRO('done', {}) : K.get('done', {})) || {})[gid] || {}; } catch (e) {}
    return Object.keys(d).filter(function (k) { return d[k]; }).sort();
  }

  // ---------- which photo is which goal's mountain ----------
  var picMemo = null;
  function picRaw() { try { return localStorage.getItem('kz_mtnpic') + '|' + localStorage.getItem('kz_goals') + '|' + localStorage.getItem('kz_archived'); } catch (e) { return null; } }
  function pics() {
    var raw = picRaw(); if (picMemo && raw !== null && picMemo.raw === raw) return picMemo.m;
    var m = null; try { m = K.get('mtnpic', null); } catch (e) {} var ch = false; if (!m || typeof m !== 'object') { m = {}; ch = true; }
    var all = allGoals(), act = {}; goals().forEach(function (g) { act[g.id] = 1; });
    var POOLS = { climb: POOL, storm: SPOOL, exped: POOL };
    // how much each photo is in use: an active goal counts fully, an archived one barely (so it gives its photo up first)
    var used = {}; all.forEach(function (g) { var p = m[g.id]; if (p) used[p] = (used[p] || 0) + (act[g.id] ? 1 : .001); });
    all.slice().sort(function (a, b) { return String(a.created || '').localeCompare(String(b.created || '')) || String(a.id).localeCompare(String(b.id)); })
      .forEach(function (g) {
        var pool = POOLS[kind(g)]; if (m[g.id] && pool.indexOf(m[g.id]) >= 0) return;
        var pick = pool[0], low = 1e9; pool.forEach(function (p) { if ((used[p] || 0) < low) { low = used[p] || 0; pick = p; } });
        m[g.id] = pick; used[pick] = (used[pick] || 0) + (act[g.id] ? 1 : .001); ch = true;
      });
    if (ch) try { K.set('mtnpic', m); } catch (e) {}
    raw = picRaw(); picMemo = raw === null ? null : { raw: raw, m: m }; return m;
  }
  function picKey(g) { var k = kind(g), p = pics()[g.id]; return p || (k === 'storm' ? 'storm' : k === 'exped' ? 'exped' : 'h1'); }

  // ---------- one goal as a mountain: every number on every screen comes from here ----------
  K.mtn = function (gid) {
    var g = typeof gid === 'object' ? gid : byId(gid); if (!g) return null;
    var k = kind(g), days = doneDays(g.id), total = days.length, r = k66run(), run = !!(r && r.goal === g.id), dayNo = total, n = total;
    if (run) { var pend = r.state === 'pending'; n = pend ? 0 : (r.todayDone ? r.day : r.day - 1); dayNo = pend ? 0 : r.day; }
    var pk = picKey(g), o = { g: g, id: g.id, name: g.name, kind: k, run: run, done: n, total: total, day: dayNo, pk: pk,
      pic: ART + pk + '_sm.webp', big: ART + pk + '.webp', summitAt: total >= TOP ? days[TOP - 1] : null, last: days[days.length - 1] || null };
    if (k === 'climb') {
      var choice = (summits()[g.id] || {}).c, mtn = 1, within = Math.min(n, TOP);
      if (!run && n >= TOP && choice === 'keep') { mtn = Math.min(SEVEN, Math.floor(n / TOP) + 1); within = Math.min(TOP, n - TOP * (mtn - 1)); }
      o.choice = choice || null; o.mountain = mtn; o.within = within; o.seven = !run && choice === 'keep' && n >= TOP * SEVEN;
      o.earned = !run && n >= TOP; o.atTop = within >= TOP; o.frac = within / TOP;
      o.feet = within * STEP; o.ft = num(o.feet) + ' ft'; o.totalFt = ft(n);
      var cp = nextCp(within); o.cp = cp; o.cpIn = cp - within; o.topIn = Math.max(0, TOP - within);
      o.climbing = !o.earned || (choice === 'keep' && !o.seven);
      o.value = mtn > 1 ? 'Mountain ' + mtn + ' of 7' : o.ft;
      var lead = run ? (dayNo ? 'Kaizen 66 · day ' + dayNo : 'Kaizen 66 · starts soon') : mtn > 1 ? 'Day ' + within + ' of 66 on mountain ' + mtn : within ? 'Day ' + within + ' of 66' : 'At the base';
      o.line = lead + (o.atTop ? '' : ' · ' + (cp < TOP ? (run ? 'shield in ' : 'next checkpoint in ') + plural(cp - within, 'day') : 'the top in ' + plural(TOP - within, 'day')));
      if (mtn === SEVEN) o.line = o.line.replace('on mountain 7', 'on Everest');
    } else if (k === 'storm') {
      var st = null; try { st = K.quitStats ? K.quitStats(g.id) : null; } catch (e) {}
      var sl = {}; (g.slips || []).forEach(function (k) { sl[k] = 1; }); var clean = days.filter(function (k) { return !sl[k]; }).length;
      o.clean = clean; o.streak = st ? st.clean : clean; o.slips = st ? st.slips : ((g.slips || []).length); total = clean;
      o.frac = Math.min(1, total / TOP); o.pct = Math.floor(o.frac * 100); o.earned = total >= TOP; o.toClear = Math.max(0, TOP - total);
      o.value = o.earned ? 'Clear skies' : o.pct + '% clear'; o.line = 'Quitting · ' + plural(total, 'clean day'); o.climbing = !o.earned;
    } else {
      var p = { n: 0, t: 0, frac: 0 }; try { p = K.bd.prog(g); } catch (e) {}
      o.steps = p.n; o.stepsT = p.t; o.frac = p.frac; o.earned = p.t > 0 && p.n >= p.t; o.climbing = !o.earned;
      o.next = (g.ms || []).filter(function (m) { return !m.d; })[0] || null;
      o.left = ''; try { o.left = K.bd.leftText ? K.bd.leftText(g) : ''; } catch (e) {}
      o.value = p.n + ' of ' + p.t; o.line = 'Long-term goal · ' + p.n + ' of ' + plural(p.t, 'step') + ' done';
    }
    return o;
  };
  var FLAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21.5V3.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M6 4.3c2.7-1.5 5.1-1.1 7.4-.2 2.2.9 4.4 1.3 6.9-.1v9.2c-2.5 1.4-4.7 1-6.9.1-2.3-.9-4.7-1.3-7.4.2z" fill="currentColor"/></svg>';
  K.mtnFlag = FLAG;
  K.MTN = { STEP: STEP, TOP: TOP, TOPFT: TOPFT, CPS: CPS };
  K.mtnHero = K.mtnScene = K.mtnSceneFull = function () { return null; };
  K.mtnRefresh = function () {};

  // perf-cleanup: the goal page mountain scene is gone, but its page class still hides the older 66 strip and photo button there
  (function () {
    var de = document.documentElement, tries = 0;
    function on() {
      var page = document.getElementById('kz-goalpage'); if (!page || !/\/pages\/goal/.test(location.pathname)) return true;
      var m = /[?&]id=([^&#]+)/.exec(location.search), gid = m ? decodeURIComponent(m[1]) : null, o = gid && K.mtn(gid);
      if (!o || !page.querySelector('.kz-g1name, .kzg-goal, .kzgq, .kz-g1row, .kz66-gp')) return false;
      de.classList.add('kz-mtn-goal'); return true;
    }
    function go() { if (!on() && ++tries < 50) setTimeout(go, 100); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
    ['kz:goals', 'kz:changed', 'kz:k66'].forEach(function (ev) { document.addEventListener(ev, function () { tries = 0; go(); }); });
  })();
  // perf-cleanup: goal rows on Goals and on a goal page still get their stage line and checkpoint bar from here
  function stageLine(o) {
    if (o.kind === 'exped') return o.earned ? 'Every step done' : 'Step ' + Math.min(o.steps + 1, o.stepsT) + ' of ' + o.stepsT;
    if (o.kind !== 'climb') return null;
    var d = o.run ? o.day : o.within;
    if (o.atTop || o.cp >= TOP) return o.atTop ? 'Habit earned' : 'Day ' + d + ' · the top in ' + plural(o.topIn, 'day');
    return 'Day ' + d + ' · checkpoint in ' + plural(o.cpIn, 'day');   // Dec 8: no shield wording (kznoshield rewrote it, this wrote it back, nonstop)
  }
  function setT(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function stages() {
    [].forEach.call(document.querySelectorAll('.kz-goal[data-goal]'), function (row) {
      var o = K.mtn(row.getAttribute('data-goal')); if (!o || o.kind === 'storm') return;
      var line = stageLine(o); if (line) setT(row.querySelector('.kz-gstage'), line);
      var gp = row.querySelector('.kzgp'); if (!gp || o.kind !== 'climb') return;
      var k = 0; CPS.forEach(function (c) { if (o.within >= c) k++; });
      var prev = k ? CPS[k - 1] : 0, next = k < CPS.length ? CPS[k] : TOP, frac = Math.max(0, Math.min(1, (o.within - prev) / ((next - prev) || 1)));
      setT(gp.querySelector('.kzgp-txt b'), o.atTop ? 'At the top' : k ? 'Checkpoint ' + k + ' of 4' : 'At the base');
      setT(gp.querySelector('.kzgp-txt em'), o.atTop ? 'Habit earned' : k < CPS.length ? 'Next checkpoint in ' + plural(next - o.within, 'day')  : 'The top in ' + plural(o.topIn, 'day'));
      var bi = gp.querySelector('.kzgp-bar > i'), w = (frac * 100).toFixed(1) + '%'; if (bi && bi.style.width !== w) bi.style.width = w;
      var a = gp.querySelector('img.now'), b = gp.querySelector('img.next');
      if (a && a.alt !== 'Where you are') a.alt = 'Where you are'; if (b && b.alt !== 'The next checkpoint') b.alt = 'The next checkpoint';
    });
  }
  if (/\/pages\/(my-)?goals?\b/.test(location.pathname)) {
    var sq = 0, sgo = function () { if (!sq) sq = requestAnimationFrame(function () { sq = 0; try { stages(); } catch (e) {} }); };
    new MutationObserver(sgo).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-n', 'src'] });
    window.addEventListener('storage', sgo); window.addEventListener('pageshow', sgo);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) sgo(); });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sgo); else sgo();
  }
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzword-1101.js ==== */
;try {
/* Nov 1 · Mountains, stage 2: the words. The tree words lived in ~25 older files (several of them hashed bundles that
   can't be edited in place), in screens, sheets, toasts, VoiceOver labels and alt text. This layer rewrites them as they
   appear, before the frame is painted (MutationObserver callbacks run before rendering), so nothing flickers.
   Rules are whole phrases, never single words inside sentences, so a goal or journal entry someone wrote ("Plant a tree",
   "Water the garden") is never touched: inputs, text areas and editable text are skipped, and the bare stage words
   ("Sapling", "Tree") only change when they are the whole label. Numbers follow kzmtn-1101b: 131 ft per check-off. */
(function () {
  var K = window.KZ; if (!K || K.__kzword) return; K.__kzword = 1;
  function pl(n, w) { n = +n; return n + ' ' + w + (n === 1 ? '' : 's'); }
  // stages sat on days 7 / 11 / 22 / 33 / 44 / 55, the same days as the checkpoints
  var STAGE = { 'Planted': 'At the base', 'Just planted': 'At the base', 'Tree': 'Checkpoint 4', 'Habit earned': 'Habit earned', 'Mature tree': 'At the top', 'Strong tree': 'At the top',
    'Great tree': 'At the top', 'Ancient tree': 'At the top', 'Elder tree': 'At the top', 'Mighty tree': 'At the top', 'World tree': 'At the top', 'Growing': 'Climbing' };
  var SNAMES = 'Planted|Sprout|Seedling|Sapling|Young tree|Tree|Full tree|Mature tree|Strong tree|Great tree|Ancient tree';
  function stage(s) { var k = s.charAt(0).toUpperCase() + s.slice(1); return STAGE[k] || s; }
  var R = [
    [/^(Tree|Grove|Your trees|Your grove) · Kaizen$/, 'Growth · Kaizen'],
    // numbers first
    [/(\d+) of 66 days grown/g, '$1 of 66 days'],
    [/(\d+) days? grown of 66/g, '$1 of 66 days'],
    [/^days grown of 66$/, 'of 66 days'],
    [/(\d+) days your tree grew/g, function (m, n) { return pl(n, 'day') + ' climbed'; }],
    [/\+\s?1 day grown/g, '+1 day'],
    [/(\d+) days? grown/g, function (m, n) { return pl(n, 'day') + ' climbed'; }],
    [/^days? grown$/, 'days climbed'], [/^day grown$/, 'day climbed'],
    [new RegExp('\\b(' + SNAMES + ') in (\\d+) days?', 'gi'), function (m, s, n) { return stage(s) + ' in ' + pl(n, 'day'); }],
    [new RegExp('^(' + SNAMES + ') · ', 'i'), function (m, s) { return stage(s) + ' · '; }],
    [new RegExp(' · (' + SNAMES + ')$'), function (m, s) { return ' · ' + stage(s); }],
    [new RegExp('([,:]) (' + SNAMES + ')(,|$)', 'gi'), function (m, p, s, e) { return p + ' ' + stage(s).toLowerCase() + e; }],
    [new RegExp('^(' + SNAMES + '|Elder tree|Mighty tree|World tree)\\.$'), 'At the top.'],
    
    [/every branch got a step/g, 'every area got a step'],
    [/(\S)['’]s tree\b/g, '$1’s mountain'],
    [/Replanting as a different tree stresses it\. It will lose 2% of its height\./, ''],
    [/Your tree and its animals will use it\./, 'Kaizen will use it to greet you.'],
    [/(\d+) of (\d+) trees watered/g, '$1 of $2 goals checked off'],
    [/Trees watered today/g, 'Goals checked off today'],
    [/(\d+) of (\d+) branches growing/g, '$1 of $2 areas moving'],
    [/^(\d+) of (\d+) growing$/, '$1 of $2 areas moving'],
    [/ is your only branch growing/g, ' is the only area moving'],
    // whole sentences
    [/So 66 is the usual, not a promise\. Missing one day didn['’]t undo anyone['’]s progress, which is why your tree never shrinks\. It just waits for you\./,
      'So 66 is the usual, not a promise. Missing one day didn’t undo anyone’s progress, which is why you never slide back down. Your climb just waits for you.'],
    [/Its tree wears a gold badge in your Grove for good\./, 'It stays gold on your Growth tab for good.'],
    [/Every goal you add plants a tree\. Check it off and it grows\. At 66 days, the habit is yours\./, 'Every goal is its own mountain. Each check-off climbs 131 ft. Day 66 is the top, and the habit is yours.'],
    [/Each check-off grows that goal['’]s tree\. Day 66 earns the habit\./, 'Each check-off climbs 131 ft. Day 66 is the top.'],
    [/The tree grows when you do\./, 'Every check-off climbs your mountain.'],
    [/Check it off and your tree gets its first water\./, 'Check it off and you climb your first 131 ft.'],
    [/Your trees keep every day they['’]ve grown\./, 'Your mountains keep every foot you’ve climbed.'],
    [/Archiv(e|ing) keeps every step and leaf\./, 'Archiv$1 keeps every check-off.'],
    [/Its steps and leaves are erased\./, 'Its check-offs are erased.'],
    [/your streak and your tree stay safe/g, 'your streak stays safe'],
    [/Every goal you finish grows your tree\. Pick where it starts\./, 'Every goal is its own mountain. Day 66 is the top.'],
    [/^[A-Z][A-Za-z ]+\. After 66 it keeps growing\. A missed day only pauses it; it never shrinks\.$/, 'After day 66 you can keep climbing. A missed day costs nothing; you never slide back.'],
    [/Tap to pick 2 to 8\. Each one grows its own branch on your tree\./, 'Tap to pick 2 to 8 areas to work on.'],
    [/What do you want to grow in\?/, 'What do you want to get better at?'],
    [/Which branch does it grow\?/, 'Which area is it for?'],
    [/What each branch has grown/, 'Progress in each area'],
    [/Check off goals and your branches grow/, 'Check off goals and each area moves'],
    [/Your branches grew evenly in the last two weeks/, 'Every area moved in the last two weeks'],
    [/Add a goal to a branch and it starts to orbit/, 'Add a goal to an area and it starts to orbit'],
    [/Add a second branch to see balance/, 'Add a second area to see balance'],
    [/Every branch starts empty\. Add one small goal to begin\./, 'Every area starts empty. Add one small goal to begin.'],
    [/Tap a branch to rename, recolor or delete/, 'Tap an area to rename, recolor or delete'],
    [/^Edit branches$/, 'Edit areas'], [/^Done editing branches$/, 'Done editing areas'], [/^Delete branch$/, 'Delete area'], [/^Delete this branch\?$/, 'Delete this area?'],
    [/^Branches$/, 'Areas'], [/^Branch$/, 'Area'], [/^Branch name$/, 'Area name'], [/^New branch name$/, 'New area name'], [/^Grow a new branch$/, 'Add a new area'],
    [/Reset to the 5 starter branches/, 'Reset to the 5 starter areas'], [/That['’]s the most branches there can be/, 'That’s the most areas there can be'],
    [/You['’]re growing in all (\d+) areas\./, 'You’re making progress in all $1 areas.'],
    [/Save your tree, your animals and every journal entry\./, 'Save your goals, your progress and every journal entry.'],
    [/Sign up to save your tree/, 'Sign up to save your progress'],
    [/Your goals and tree are already in it\./, 'Your goals and progress are already in it.'],
    [/journal, tree and reminders/, 'journal and reminders'],
    [/Your tree grows again tomorrow\./, 'You climb again tomorrow.'],
    [/Your tree is thriving\./, 'You’re climbing well.'],
    [/Your tree remembers every one of them\./, 'Every one of them counts.'],
    [/One year\. Your tree is ancient now\./, 'One year. That’s a whole range of mountains.'],
    [/XP unlocks new trees and wildlife\./, 'XP shows how far you’ve come.'],
    [/Your tree now grows with your days, not your goal count\. A fully completed day adds 1 inch\./, ''],
    [/Something just sprouted\./, 'Your first step is done.'],
    // labels
    [/^\+?\s?Plant a new goal$/, function (m) { return (m.charAt(0) === '+' ? '+ ' : '') + 'Start a new goal'; }], [/^Plant a goal$/, 'Start a goal'], [/^Plant it now$/, 'Start it now'], [/^Plant it$/, 'Start it'],
    [/^A new tree$/, 'A new mountain'], [/^New tree$/, 'New mountain'],
    [/^Your grove: /, 'Your mountains: '], [/^Grove$/, 'Growth'], [/^(Your trees|Your grove)$/, 'Your mountains'], [/^(Your|My) tree$/, 'Your mountain'], [/^your tree$/, 'your mountain'],
    [/^Open your tree$/, 'Open your mountain'], [/^This goal['’]s tree$/, 'This goal’s mountain'], [/^Edit tree$/, 'Edit'],
    [/^Kaizen, Tree$/, 'Kaizen, Growth'], [/^Name your tree$/, 'Your name'],
    [/ watered today/g, ' checked off today'], [/^Watered$/, 'Checked off'],
    [/^Your tree grew$/, 'Days you climbed'],
    [/^Your tree at the end of /, 'Your progress at the end of '],
    [/^(\d+) trees?$/, ''],
    [new RegExp('^(' + SNAMES + '|Just planted|Growing|Elder tree|Mighty tree|World tree)$'), function (m) { return STAGE[m] || m; }]
  ];
  var BARE = /^(Planted|Sprout|Seedling|Sapling|Young tree|Tree|Full tree|Mature tree|Strong tree|Great tree|Ancient tree|Just planted|Growing)$/;
  var TEST = /tree|grove|grown|grew|sapling|seedling|sprout|plant|leaf|leaves|branch|water|growing|grow in|ancient/i;
  function fix(s, el) {
    if (!s || !TEST.test(s)) return s;
    var t = s.trim(); if (!t) return s;
    // bare stage words only when they are a whole label, never in a name/title someone typed
    if (BARE.test(t) && el && el.closest && el.closest('b, strong, h1, h2, h3, .kz-g1name, [contenteditable], input, textarea, .kz-gname, .kz-name')) return s;
    var o = t; for (var i = 0; i < R.length; i++) { if (R[i][0].global) R[i][0].lastIndex = 0; if (R[i][0].test(o)) { if (R[i][0].global) R[i][0].lastIndex = 0; o = o.replace(R[i][0], R[i][1]); } }
    return o === t ? s : s.replace(t, o);
  }
  var SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|INPUT|SELECT|OPTION)$/;
  function userText(el) { return !el || SKIP.test(el.tagName) || (el.closest && el.closest('[contenteditable=""], [contenteditable="true"], .kz-jtext, .kz-note-body, .kz-todo-txt')); }
  function textNode(n) { var p = n.parentElement; if (userText(p)) return; var v = n.nodeValue, f = fix(v, p); if (f !== v) n.nodeValue = f; }
  var ATTR = ['aria-label', 'alt', 'title', 'placeholder', 'data-n'];
  function attrs(el) {
    if (!el.getAttribute || userText(el) && el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA') return;
    for (var i = 0; i < ATTR.length; i++) { var v = el.getAttribute(ATTR[i]); if (v) { var f = fix(v, null); if (f !== v) el.setAttribute(ATTR[i], f); } }
  }
  function walk(root) {
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 || SKIP.test(root.tagName) && root.tagName !== 'INPUT' && root.tagName !== 'TEXTAREA') { if (root.nodeType === 1) attrs(root); return; }
    attrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n; while ((n = w.nextNode())) textNode(n);
    var els = root.querySelectorAll('[aria-label], [alt], [title], [placeholder], [data-n]'); for (var i = 0; i < els.length; i++) attrs(els[i]);
  }
  K.mtnWords = fix;
  // weekly recap: the "Your tree grew" cell measured tree inches; it has no meaning on a mountain, so it goes
  function recap() { var g = document.querySelector('#kz-p3-rc .kz-p3-grid'); if (!g) return; [].forEach.call(g.children, function (c) { if (/Days you climbed|Your tree grew/.test(c.textContent)) c.remove(); }); }
  function title() { var t = document.title, f = fix(t, null); if (f !== t) document.title = f; }
  var busy = false;
  var mo = new MutationObserver(function (ms) {
    if (busy) return; busy = true;
    try {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'childList') for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
        else if (m.type === 'characterData') textNode(m.target);
        else if (m.type === 'attributes') attrs(m.target);
      }
      recap(); title();
    } finally { mo.takeRecords(); busy = false; }
  });
  function start() { walk(document.body); title(); mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzgm-1102.js ==== */
;try {
/* Nov 2 · goal menu mockup B "Action tiles" (the founder): the goal's name on top, View / Edit / Kaizen 66 as three tiles, Move up and
   Move down side by side, Delete as red text. Same buttons and actions; only labels get shorter (full names stay for VoiceOver). */
(function () {
  if (window.__kzgm1102) return; window.__kzgm1102 = 1;
  var SHORT = { 'View goal': 'View', 'Make this my Focus Habit': 'Kaizen 66' };
  function dress(m) {
    if (m.__kzgm) return; m.__kzgm = 1; m.classList.add('kzgm');
    var nm = (m.getAttribute('aria-label') || '').replace(/^Actions for\s+/, '');
    if (nm && !m.querySelector('.kzgm-hd')) { var h = document.createElement('div'); h.className = 'kzgm-hd'; h.textContent = nm; var g = m.querySelector('.kzs-grab'); m.insertBefore(h, g ? g.nextSibling : m.firstChild); }
    [].forEach.call(m.querySelectorAll('.kzm-it > span'), function (s) { var t = s.textContent.trim(); if (SHORT[t]) { s.parentNode.setAttribute('aria-label', t); s.textContent = SHORT[t]; } });
  }
  function run() { q = 0; [].forEach.call(document.querySelectorAll('.kzm.kzs'), function (m) { if (m.querySelector('[data-k="view"]') && m.querySelector('[data-k="del"]')) dress(m); }); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1 && (n.matches('.kzm') || n.querySelector('.kzm'))) { soon(); return; } } } })
    .observe(document.body, { childList: true, subtree: true });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzntc-1102.js ==== */
;try {
/* Nov 2 · Note to self, mockup C "Writing first" (the founder): the page is for writing; under it three small buttons: an Apple-style mic
   (dictate), Area (shows the area picked; tap to pick) and the reminder (shows the time; tap to set). The same chips and reminder
   controls open under the buttons, so nothing is lost. */
(function () {
  if (window.__kzntc1102) return; window.__kzntc1102 = 1;
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="2.4" width="6.8" height="12" rx="3.4" fill="currentColor"/><path d="M5.6 11.2a6.4 6.4 0 0 0 12.8 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 17.8v3.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
  var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>';
  function label(body) {
    var on = body.querySelector('.kznt-chip.on'), ar = body.querySelector('.kzntc-area');
    if (ar) { var c = on && on.getAttribute('data-nt-path') ? (on.style.getPropertyValue('--c') || '#8E8E93') : ''; var t = on && on.getAttribute('data-nt-path') ? on.textContent.trim() : 'Area';
      var h = '<i style="background:' + (c || '#5A5A5E') + '"></i>' + t; if (ar.__h !== h) { ar.innerHTML = h; ar.__h = h; } ar.classList.toggle('kzntc-set', !!c); }
    var rp = body.querySelector('.kznrp'), rb = body.querySelector('.kzntc-rem');
    if (rp && rb) { var tx = rp.textContent || '', tm = /\b\d{1,2}:\d{2}\s?[AP]M\b/i.exec(tx), rep = rp.querySelector('[aria-pressed="true"], .on'), ti = rp.querySelector('input[type="time"]');
      if (!tm && ti && ti.value) { var hm = ti.value.split(':'), hh = +hm[0]; tm = [((hh % 12) || 12) + ':' + hm[1] + (hh < 12 ? ' AM' : ' PM')]; }
      var nT = rp.querySelectorAll('input[type="time"]').length;
      var s = tm ? tm[0] + (rep && rep.textContent.trim().length < 16 ? ' · ' + rep.textContent.trim() : '') + (nT > 1 ? ' +' + (nT - 1) : '') : 'Remind me';
      if (rb.__s !== s) { rb.innerHTML = BELL + '<span>' + s + '</span>'; rb.__s = s; } rb.classList.toggle('kzntc-set', !!tm); }
    var mic = body.querySelector('.kznt-mic .kz-mic'), mb = body.querySelector('.kzntc-mic');
    if (mic && mb) mb.setAttribute('aria-pressed', mic.getAttribute('aria-pressed') || 'false');
  }
  function dress(body) {
    if (body.__kzntc) { label(body); return; } body.__kzntc = 1; body.classList.add('kzntc');
    var ta = body.querySelector('.kznt-txt'); if (!ta) return;
    var bar = document.createElement('div'); bar.className = 'kzntc-bar';
    bar.innerHTML = '<button type="button" class="kzntc-mic" aria-label="Dictate" aria-pressed="false">' + MIC + '</button><button type="button" class="kzntc-area" aria-label="Area" aria-expanded="false"></button><button type="button" class="kzntc-rem" aria-label="Reminder" aria-expanded="false"></button>';
    ta.parentNode.insertBefore(bar, ta.nextSibling);
    body.addEventListener('change', function () { label(body); }); body.addEventListener('input', function (e) { if (e.target.type === 'time') label(body); });
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('kzntc-mic')) { var m = body.querySelector('.kznt-mic .kz-mic'); if (m) m.click(); setTimeout(function () { label(body); }, 60); return; }
      if (b.classList.contains('kzntc-area')) { var o = !body.classList.contains('kzntc-oa'); body.classList.toggle('kzntc-oa', o); body.classList.remove('kzntc-or'); b.setAttribute('aria-expanded', String(o)); return; }
      if (b.classList.contains('kzntc-rem')) { var r = !body.classList.contains('kzntc-or'); body.classList.toggle('kzntc-or', r); body.classList.remove('kzntc-oa');
        b.setAttribute('aria-expanded', String(r)); var rp = body.querySelector('.kznrp'); if (r && rp && !/\d:\d\d/.test(rp.textContent)) { var add = rp.querySelector('[data-nrp-add]'); if (add) add.click(); } setTimeout(function () { label(body); }, 60); }
    });
    label(body);
  }
  function run() { q = 0; [].forEach.call(document.querySelectorAll('.kznt-sheet .kznt-body'), dress); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzntc-bar')) continue; soon(); return; } })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'class'] });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzhdr-1102.js ==== */
;try {
/* Nov 2 · header C: the date reads "MON · NOV 2" (styled orange in kzhdr-1102.css) */
(function () {
  if (window.__kzhdr1102) return; window.__kzhdr1102 = 1;
  function run() { q = 0; var el = document.querySelector('.kz-hbar [data-kz-hdate]'); if (!el) return; var d = new Date();
    try { if (window.KZ && KZ.today) d = KZ.today(); } catch (e) {}
    var t = d.toLocaleDateString(undefined, { weekday: 'short' }) + ' · ' + d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    if (el.textContent !== t) el.textContent = t; }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzab-1102.js ==== */
;try {
/* Nov 3 · Add sheet (the founder): Long-term, Daily habit and Quit use mockup B "Big question + settings list" (the question is the big
   field, suggestions under it, then each option as one row); To-do uses mockup A "Plain form". Every option is kept. This file only
   adds the Area row (shows the area picked; tap to open the chips) and keeps its value up to date. Styles: kzab-1102.css */
(function () {
  if (window.__kzab1102) return; window.__kzab1102 = 1;
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kz-addsheet'), function (sh) {
      sh.classList.add('kzab');
      // option fields become rows only when this kind of goal shows them (each kind hides the others' fields)
      [].forEach.call(sh.querySelectorAll('#kz-add-more > label.kz-field49:not(.kz-steprow), .kzq-box > label.kz-field49, .kzbd-in > label.kz-field49'), function (l) {
        l.setAttribute('data-kzab', ''); var had = l.classList.contains('kzab-r'); if (had) l.classList.remove('kzab-r');
        var vis = !l.hidden && l.getClientRects().length > 0; if (vis) l.classList.add('kzab-r');
      });
      var area = [].filter.call(sh.querySelectorAll('.kz-field49'), function (f) { return f.querySelector(':scope > .kz-chips49 [data-p]'); })[0];
      if (!area) return; area.classList.add('kzab-area');
      var h = area.querySelector(':scope > .kzab-ah');
      if (!h) { h = document.createElement('button'); h.type = 'button'; h.className = 'kzab-ah'; h.setAttribute('aria-expanded', 'false');
        h.addEventListener('click', function () { var o = !area.classList.contains('kzab-open'); area.classList.toggle('kzab-open', o); h.setAttribute('aria-expanded', String(o)); });
        area.insertBefore(h, area.firstChild); }
      var on = area.querySelector('[data-p][aria-pressed="true"], [data-p].on, [data-p][aria-checked="true"]'), nm = on ? on.textContent.trim() : 'None';
      var c = on ? getComputedStyle(on).getPropertyValue('--c') || getComputedStyle(on).getPropertyValue('--pc') : '';
      var html = '<span>Area</span><em>' + (on ? '<i style="background:' + (c.trim() || '#8E8E93') + '"></i>' : '') + nm + '</em>';
      if (h.__h !== html) { h.innerHTML = html; h.__h = html; }
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  // Nov 15 (smoother): only changes in or around the add sheet matter here (it re-measured the sheet's rows on every check-off)
  function touches(m) {
    var t = m.target, e = t.nodeType === 1 ? t : t.parentElement;
    if (!e) return false;
    if (e === document.body || e === document.documentElement) { if (m.type === 'attributes') return true;
      for (var j = 0; j < m.addedNodes.length; j++) { var n = m.addedNodes[j]; if (n.nodeType === 1 && (n.matches('.kz-addsheet') || n.querySelector('.kz-addsheet'))) return true; } return false; }
    if (e.closest('.kz-addsheet')) return true;
    for (var k = 0; k < m.addedNodes.length; k++) { var a = m.addedNodes[k]; if (a.nodeType === 1 && (a.matches('.kz-addsheet') || a.querySelector('.kz-addsheet'))) return true; }
    return false;
  }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzab-ah')) continue; if (ms[i].type === 'attributes' && t.hasAttribute && t.hasAttribute('data-kzab')) continue; if (!touches(ms[i])) continue; soon(); return; } })
    .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-pressed', 'hidden'] });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.kzab-area [data-p]')) setTimeout(function () { var a = e.target.closest('.kzab-area'); if (a) { a.classList.remove('kzab-open'); } soon(); }, 120); }, true);
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzinput-1104.js ==== */
;try {
/* Nov 4: the add sheet's title follows the To-do tab ("New to-do"); it kept the previous tab's title. The to-do hint drops "e.g." to match Quit's */
(function () {
  function fix(s) { if (!s.classList.contains('kzk-todo')) return; var h = s.querySelector('h2.kz-t49'); if (h && h.textContent !== 'New to-do') h.textContent = 'New to-do';
    var i = s.querySelector('input.kzta-in'); if (i && /^e\.g\. /.test(i.placeholder)) i.placeholder = i.placeholder.replace(/^e\.g\. /, ''); }
  function watch(s) { if (s.__kzin) return; s.__kzin = 1; fix(s); new MutationObserver(function () { fix(s); }).observe(s, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true, characterData: true }); }
  function scan() { [].forEach.call(document.querySelectorAll('.kz-addsheet'), watch); }
  scan(); new MutationObserver(scan).observe(document.body, { childList: true });
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzgm-1104.js ==== */
;try {
/* Nov 4 (the founder: "Delete is where the back would be"): in the goal menu, Delete moves up to the header, across from the
   goal's name, away from where a thumb lands to swipe the sheet away. It still asks twice, and the second tap only
   counts 0.6 s after the first, so a double tap can't delete a goal. */
(function () {
  if (window.__kzgm1104) return; window.__kzgm1104 = 1;
  function lift(m) {
    if (m.__kzgm4) return; var hd = m.querySelector('.kzgm-hd'), del = m.querySelector('.kzm-it[data-k="del"]'); if (!hd || !del) return;
    m.__kzgm4 = 1; m.classList.add('kzgm4');
    // keep the header where it is (the tile layout keys off it), just put the name in a span and Delete beside it
    if (!hd.querySelector('.kzgm4-nm')) { var nm = document.createElement('span'); nm.className = 'kzgm4-nm'; nm.textContent = hd.textContent; hd.textContent = ''; hd.appendChild(nm); }
    var grp = del.parentNode; hd.appendChild(del); del.classList.add('kzgm4-del');
    if (grp && grp !== m && !grp.querySelector('.kzm-it')) grp.classList.add('kzgm4-empty');
  }
  function run() { q = 0; [].forEach.call(document.querySelectorAll('.kzm.kzgm'), lift); }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
  soon();
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kzm-it[data-k="del"]'); if (!b) return;
    if (!b.classList.contains('sure')) { b.__kzSureAt = Date.now(); return; }
    if (Date.now() - (b.__kzSureAt || 0) < 600) { e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsb-1106.js ==== */
;try {
/* Nov 6 · copy of kzsb-1103c: the Milestones box on Progress also has the class .kzm, so opening the medals counted as an open
   sheet (tab bar hidden, page scroll locked: the founder got stuck). Milestones are now excluded. */
/* Nov 3 c · also tells the app to hide its own tab bar (the phone's bar is native, not this page's).
   Nov 3 b · also the add sheet (New to-do, Quit…), edit sheets and any open dialog (the founder's Quit screenshot).
   Nov 3 · the founder: the tab bar (Today / Plan / Growth / Progress / Me) sometimes showed on top of a sheet (timer, quick menu,
   goal menu) and the sheets left room for it at the bottom. While any sheet is open the bar now goes away (html.kzsb), and
   it comes back a moment after the sheet closes so it can't flash through the closing animation. Styles: kzsb-1103.css */
(function () {
  if (window.__kzsb1103) return; window.__kzsb1103 = 1;
  var de = document.documentElement, off = 0, q = 0;
  var KNOWN = '.kztm-pick.on, .kz-planmodal:not([hidden]), .kzm:not([hidden]):not(.kza .kzm):not(.kza > .kzm), .kzf-qs.on, .kzf-qs:not([hidden]) .kzf-qs-in, .kz-addsheet:not([hidden]), .kzo-sheet, [role=dialog]:not([hidden]), dialog[open]';
  function vis(x) {
    for (var e = x; e && e !== document.body; e = e.parentElement) { var c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; }
    return true;
  }
  function sheetOpen() {
    var vh = innerHeight, vw = innerWidth, k = document.querySelectorAll(KNOWN);
    for (var i = 0; i < k.length; i++) { var r = k[i].getBoundingClientRect(); if (r.height > 40 && vis(k[i])) return true; }
    var all = document.body.querySelectorAll('div, section, aside, dialog, form');
    for (var j = 0; j < all.length; j++) { var x = all[j];
      if (x.closest('.kz-tabbar')) continue;
      var r2 = x.getBoundingClientRect(); if (r2.width < vw * .9 || r2.height < vh * .22 || r2.top < vh * .12 || Math.abs(r2.bottom - vh) > 3) continue;
      var c = getComputedStyle(x); if (c.position !== 'fixed' && c.position !== 'absolute') continue;
      if ((parseInt(c.zIndex, 10) || 0) < 50) continue;
      if (vis(x)) return true; }
    return false;
  }
  // Nov 3 c · on the phone the tab bar is the app's own (native) bar: tell the app to hide it, the same message other sheets
  // send (pageScroll on:false hides the bar and holds the page still; on:true brings both back)
  var told = null;
  function post(open) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: !open }); } catch (e) {} }
  // the founder's phone still showed the bar over the timer, so while a sheet stays open the hide is repeated (harmless if it's hidden)
  var again = 0;
  function tell(open) { if (told === open) return; told = open; post(open); clearInterval(again); if (open) again = setInterval(function () { if (told === true && !document.hidden) post(true); }, 700); }
  function run() {
    q = 0; var o = sheetOpen();
    if (o) { clearTimeout(off); off = 0; if (!de.classList.contains('kzsb')) de.classList.add('kzsb'); tell(true); }
    else if (de.classList.contains('kzsb') && !off) off = setTimeout(function () { off = 0; if (!sheetOpen()) { de.classList.remove('kzsb'); tell(false); } }, 380);
  }
  function soon() { if (!q) { q = 1; requestAnimationFrame(run); } }
  function start() {
    run();
    new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) { var t = m[i].target; if (t === de) continue; var e = t.nodeType === 1 ? t : t.parentElement; if (e && e.closest && e.closest('#kzt2, #kz-today-s1 > .kz-wrap49, .kzmx-sc, .kz-week7, .kztb, .kzcl-hw, .kzsc')) continue;   /* Dec 16 · the top bar fade and the Achievements trail change while you scroll; they never open a sheet */ soon(); return; } })
      .observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'style', 'open', 'aria-hidden'] });
    document.addEventListener('click', function () { soon(); setTimeout(soon, 120); setTimeout(soon, 400); }, true);
    addEventListener('resize', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzsheets-1106.js ==== */
;try {
/* Nov 6 · the founder picked sheet mockups: Journal C (write first), Timer B + Stopwatch C under one shared tab header,
   Goal options C (goal first). Restyles the existing sheets; every action still goes through the sheets' own buttons
   or the same saves (K.addNote, the 'journal' map) so nothing about what gets stored changes. Styles: kzsheets-1106.css */
(function () {
  var K = window.KZ; if (window.__kzsh6) return; window.__kzsh6 = 1;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var clean = function (t) { return String(t || '').replace(/\s*NEXT\s*$/, '').trim(); };

  /* ---------- Timer B / Stopwatch C ---------- */
  var RING = '<div class="kzs6-ring" aria-hidden="true"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="104" fill="none" stroke="#2C2C2E" stroke-width="12"/>' +
    '<path d="M120 28v10M212 120h-10M120 212v-10M28 120h10" stroke="#48484A" stroke-width="2" stroke-linecap="round"/></svg><div><b>0:00</b><span>counts up</span></div></div>';
  function timer(ps) {
    var body = ps.querySelector('.kztm-body'), go = ps.querySelector('[data-kztm-go]'); if (!body || !go) return;
    if (!ps.querySelector('.kzs6-ring')) { var r = document.createElement('div'); r.className = 'kzs6-rw'; r.innerHTML = RING; body.insertBefore(r, body.firstChild); }
    var on = ps.classList.contains('kztmd-on'), d = ps.querySelector('.kztmd'), n = d ? parseInt(d.getAttribute('aria-valuenow'), 10) || 0 : 0;
    var lab = on ? (n > 0 ? 'Start ' + (n >= 60 && n % 60 === 0 ? (n / 60) + ' hr' : n + ' min') : 'Start') : 'Start';
    if (go.textContent !== lab) go.textContent = lab;
  }
  /* ---------- Journal C: write first ---------- */
  function journal(s) {
    var pane = s.querySelector('.kzf-qs-in'); if (!pane || pane.querySelector('.kzj6')) return;
    var x = pane.querySelector('[data-q="x"]'), qq = pane.querySelector('[data-q="q"]'), qa = pane.querySelector('[data-q="a"]');
    if (!x || !K || !K.addNote) return;
    var question = qa ? (qa.querySelector('span') || qa).textContent.trim() : '';
    var day = K.key ? K.key(K.today()) : new Date().toISOString().slice(0, 10);
    var ans = function () { var m = K.get('journal', {}) || {}; return m[day] || ''; };
    s.classList.add('kzj6-on');
    var w = document.createElement('div'); w.className = 'kzj6';
    w.innerHTML = '<div class="kzj6-top"><button type="button" data-j6="x">Cancel</button><span>Journal</span><button type="button" data-j6="save" disabled>Save</button></div>' +
      '<div class="kzj6-chips" role="tablist" aria-label="What to add">' +
      '<button type="button" role="tab" data-j6m="note" aria-selected="true">Note</button>' +
      (qa ? '<button type="button" role="tab" data-j6m="ask" aria-selected="false">Question</button>' : '') +
      (qq ? '<button type="button" data-j6m="quote">Quote</button>' : '') + '</div>' +
      '<p class="kzj6-q" hidden>' + esc(question) + '</p>' +
      '<label class="kzj6-sr" for="kzj6-ta">Journal entry</label><textarea id="kzj6-ta" class="kzj6-ta" rows="6" maxlength="2000" placeholder="What’s on your mind?"></textarea>' +
      '<p class="kzj6-msg" aria-live="polite">Saved to Journal → Notes. Private to you.</p>';
    pane.insertBefore(w, pane.firstChild);
    var ta = w.querySelector('textarea'), save = w.querySelector('[data-j6="save"]'), msg = w.querySelector('.kzj6-msg'), qp = w.querySelector('.kzj6-q'), mode = 'note';
    function setMode(m) {
      mode = m; [].forEach.call(w.querySelectorAll('[data-j6m]'), function (b) { if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', String(b.getAttribute('data-j6m') === m)); });
      qp.hidden = m !== 'ask'; ta.placeholder = m === 'ask' ? 'Anything on your mind.' : 'What’s on your mind?';
      if (m === 'ask') { ta.value = ans(); msg.textContent = ans() ? 'Saved. You can change it any time today.' : 'Saved to Journal → Reflections. Private to you.'; }
      else { if (ta.value === ans()) ta.value = ''; msg.textContent = 'Saved to Journal → Notes. Private to you.'; }
      upd();
    }
    function upd() { var v = ta.value.trim(); save.disabled = !v || (mode === 'ask' && v === ans()); }
    ta.addEventListener('input', upd);
    w.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; e.stopPropagation();
      var m = b.getAttribute('data-j6m');
      if (m === 'quote') { qq.click(); return; }
      if (m) { setMode(m); return; }
      if (b.getAttribute('data-j6') === 'x') { x.click(); return; }
      if (b.getAttribute('data-j6') === 'save') {
        var v = ta.value.trim(); if (!v) return;
        try {
          if (mode === 'ask') { var mm = K.get('journal', {}) || {}; mm[day] = v; K.set('journal', mm); try { K.track('kz_reflection_saved', { length: v.length }); } catch (er) {} }
          else K.addNote(v);
          ['kz:changed', 'kz:notes'].forEach(function (n) { document.dispatchEvent(new CustomEvent(n)); });
          post({ type: 'dirty' }); post({ type: 'haptic', n: 2 });
          save.disabled = true; save.textContent = 'Saved'; msg.textContent = mode === 'ask' ? 'Saved to your journal.' : 'Saved to Journal → Notes.';
          setTimeout(function () { x.click(); }, 700);
        } catch (er) { msg.textContent = 'Couldn’t save. Try again.'; }
      }
    });
  }
  /* ---------- Goal options C: goal first ---------- */
  var ICON = { up: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>' };
  function goalInfo(name) {
    try { var gs = (K.allGoals ? K.allGoals() : K.goals ? K.goals() : []) || [], g = gs.filter(function (x) { return x && !x.archived && clean(x.title || x.name) === name; })[0]; if (!g) return '';
      var bits = []; if (g.due) { var dd = Math.round((new Date(g.due + 'T12:00') - new Date(K.key(K.today()) + 'T12:00')) / 864e5); if (!isNaN(dd)) bits.push(dd > 1 ? dd + ' days left' : dd === 1 ? 'Due tomorrow' : dd === 0 ? 'Due today' : 'Past due'); }
      var tk = K.key(K.today()), done = (K.get('done', {}) || {})[g.id]; bits.push(done && done[tk] ? 'Worked on today' : 'Not yet today'); return bits.join(' · ');
    } catch (e) { return ''; } }
  /* No nodes are moved (the menu's own code rebuilds its groups): the order and the layout are CSS (kzsheets-1106.css),
     here only labels and the info line. */
  function goal(m) {
    if (!m.querySelector('[data-k="view"]') || !m.querySelector('[data-k="del"]') || !m.classList.contains('kzgm')) return;
    if (!m.classList.contains('kzg6')) m.classList.add('kzg6');
    var nm = m.querySelector('.kzgm4-nm') || m.querySelector('.kzgm-hd');
    if (nm && !nm.querySelector('*')) { var c = clean(nm.textContent); if (nm.textContent !== c) nm.textContent = c;
      var info = goalInfo(c); if (nm.getAttribute('data-kzg6i') !== info) nm.setAttribute('data-kzg6i', info); }
    var al = m.getAttribute('aria-label') || '', al2 = 'Actions for ' + clean(al.replace(/^Actions for\s+/, '')); if (al !== al2) m.setAttribute('aria-label', al2);
    var v = m.querySelector('[data-k="view"] > span'); if (v && v.textContent !== 'View goal') v.textContent = 'View goal';
    var w = m.querySelector('[data-k="won"] > span'); if (w && w.textContent !== 'Achieved') w.textContent = 'Achieved';
    ['up', 'down'].forEach(function (k) { var b = m.querySelector('[data-k="' + k + '"]'), l = k === 'up' ? 'Move up' : 'Move down'; if (b && b.getAttribute('aria-label') !== l) b.setAttribute('aria-label', l); });
  }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kztm-pick.on .kztm-ps'), timer);
    [].forEach.call(document.querySelectorAll('.kzf-qs'), journal);
    [].forEach.call(document.querySelectorAll('.kzm.kzs.kzgm'), goal);
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(function () { requestAnimationFrame(run); }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzj6, .kzs6-rw')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-valuenow'] });
  document.addEventListener('input', function (e) { if (e.target.closest && e.target.closest('.kztm-ps')) soon(); }, true);
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzv1-1110.js ==== */
;try {
/* Nov 10 (v1 simplification): Kaizen 66 is the only mountain.
   Every other daily habit is a plain checklist row: no altitude, no checkpoints, no climb art.
   Display only: nothing in saved data changes, so a habit's history is still there if it becomes the Kaizen 66. */
(function () {
  var K = window.KZ; if (!K || window.__kzv1) return; window.__kzv1 = 1;
  var D = document, H = D.documentElement; H.classList.add('kzv1');
  function live66() { try { var st = K.k66 && K.k66.state(), r = st && st.run; return r && (r.state === 'live' || !r.state) && r.goal ? r.goal : null; } catch (e) { return null; } }
  function goals() { try { return K.goals() || []; } catch (e) { return []; } }
  function byId(id) { var gs = goals(); for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i]; return null; }
  function isHabit(g) { return g && !g.quit && !(K.bd && K.bd.isMs && K.bd.isMs(g)) && !(g.ms && g.ms.length) && g.kind !== 'todo'; }   // anything that climbs today (daily or legacy 'long' with a daily step)
  function idOf(row) { if (row.dataset.goal) return row.dataset.goal; var b = row.querySelector('[data-kz-done]'); return b ? b.getAttribute('data-kz-done') : ''; }
  function hide(e, on) { if (on) { if (e.style.getPropertyValue('display') !== 'none') e.style.setProperty('display', 'none', 'important'); } else if (e.style.getPropertyValue('display') === 'none') e.style.removeProperty('display'); }
  function setText(el, t) { if (el.textContent !== t) el.textContent = t; }

  function rows(L) {
    [].forEach.call(D.querySelectorAll('.kz-goal'), function (row) {
      var id = idOf(row), g = id && byId(id); if (!g) return;
      var plain = isHabit(g) && id !== L;
      row.classList.toggle('kzv1-plain', plain);
      [].forEach.call(row.querySelectorAll('.kzc-line, .kz-gstage, .kzmgc-sub, .kzmgc-bar, .kz-gdots'), function (e) { hide(e, plain); });
      var body = row.querySelector('.kz-gbody'); if (!body) return;
      var s = body.querySelector(':scope > .kzv1-step');
      if (!plain) { if (s) s.remove(); return; }
      var t = (g.step || g.mini || '').trim(); if (!t || t === g.name) { if (s) s.remove(); return; }
      var shown = [].some.call(body.querySelectorAll('span, p, em, small'), function (e) { return e !== s && !e.contains(s) && e.getClientRects().length && e.style.display !== 'none' && e.textContent.trim() === t; });
      if (shown) { if (s) s.remove(); return; }   // the row already says it
      if (!s) { s = D.createElement('span'); s.className = 'kzv1-step'; var nm = body.querySelector('.kz-gname'); if (nm) nm.insertAdjacentElement('afterend', s); else body.appendChild(s); }
      setText(s, t);
    });
  }

  // Nov 11 · the founder: every goal keeps its own mountain on its goal page; only the lists (Today, My goals) stay plain.
  function goalPage(L) {
    if (!D.getElementById('kz-goalpage')) return;
    H.classList.remove('kzv1-gp-plain');
    ['kzmx-scene', 'kzmx-pager'].forEach(function (k) { var e = D.getElementById(k); if (e) hide(e, false); });
    [].forEach.call(D.querySelectorAll('.kzmx-miss, .kz-g1stats > div'), function (e) { hide(e, false); });
  }

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function idIn(a) { return ((a.getAttribute('href') || '').match(/id=([^&]+)/) || [])[1] || ''; }
  // Nov 11 · the founder: on Growth the Kaizen 66 is THE mountain - big and centered. The other climbs are still there, one tap down.
  function hero(root, L) {
    var h = root.querySelector('.kzv1-hero'), car = root.querySelector('.kzmx-car');
    var run = L && car && [].filter.call(car.querySelectorAll('.kzmx-tile'), function (t) { return idIn(t) === L; })[0];
    if (!run || !K.mtnScene) { if (h) h.remove(); if (car) hide(car, false); return false; }
    var name = (run.querySelector('.kzmx-tx b') || {}).textContent || '', sub = (run.querySelector('.kzmx-tx em') || {}).textContent || '';
    var sig = L + '|' + name + '|' + sub;
    if (!h || h.getAttribute('data-sig') !== sig) {
      var W = Math.round(Math.min(358, root.clientWidth || 350)), Hh = Math.round(W * 1.12), inner = null;
      try { inner = K.mtnSceneFull ? K.mtnSceneFull(L, W, Hh) : null; } catch (e) { inner = null; }
      if (!inner) { if (h) h.remove(); hide(car, false); return false; }
      var m = /Day\s+(\d+)/i.exec(sub), ft = /([\d,]+)\s*ft/i.exec(sub);
      if (!h) { h = D.createElement('a'); h.className = 'kzv1-hero'; car.insertAdjacentElement('beforebegin', h); }
      h.setAttribute('href', '/pages/goal?id=' + encodeURIComponent(L)); h.setAttribute('aria-label', name + ', your focus habit. ' + sub);
      h.innerHTML = '<span class="kzv1-hsc"><span class="kzmx-sc climb" style="height:' + Hh + 'px;width:' + W + 'px">' + inner + '</span></span><span class="kzv1-hx"><i>KAIZEN 66' + (m ? ' · DAY ' + m[1] + ' OF 66' : '') + '</i><b>' + esc(name) + '</b>' + '' + '</span>';
      h.setAttribute('data-sig', sig);
    }
    hide(car, true);
    return true;
  }
  function others(root, L, heroOn) {
    var now = root.querySelector('.kzmx-now'), det = root.querySelector('.kzv1-others');
    var rows = now ? [].filter.call(now.querySelectorAll(':scope > .kzmx-row'), function (r) { return idIn(r) !== L; }) : [];
    [].forEach.call(now ? now.querySelectorAll(':scope > .kzmx-row') : [], function (r) { hide(r, heroOn || idIn(r) !== L); });
    [].forEach.call(root.querySelectorAll('h2.kzmx-sh'), function (hh) { if (/climbing now/i.test(hh.textContent)) hide(hh, true); });
    if (!rows.length) { if (det) det.remove(); return; }
    var sig = rows.map(function (r) { return r.getAttribute('aria-label'); }).join('|');
    if (!det) { det = D.createElement('details'); det.className = 'kzv1-others'; (now || root).insertAdjacentElement(now ? 'afterend' : 'beforeend', det); }
    if (det.getAttribute('data-sig') !== sig) {
      var open = det.open;
      det.innerHTML = '<summary><span>Other climbs</span><i>' + rows.length + '</i></summary><div class="kzmx-list">' + rows.map(function (r) { var c = r.cloneNode(true); c.style.removeProperty('display'); return c.outerHTML; }).join('') + '</div>';
      det.setAttribute('data-sig', sig); det.open = open;
    }
  }

  function growth(L) {
    var root = D.getElementById('kzmx-g'); if (!root) return;
    var heroOn = hero(root, L);
    var tiles = root.querySelectorAll('.kzmx-car > .kzmx-tile'), shown = 0, earned = 0;
    [].forEach.call(tiles, function (t) {
      var keep = t.classList.contains('gold') || (!heroOn && L && idIn(t) === L);
      if (t.classList.contains('gold')) earned++;
      hide(t, !keep); if (keep) shown++;
    });
    if (heroOn) { var car = root.querySelector('.kzmx-car'); if (car) hide(car, true); }
    others(root, L, heroOn);
    var first = root.querySelector('h2.kzmx-first'); if (first) setText(first, L ? 'YOUR KAIZEN 66' : earned ? 'HABITS YOU EARNED' : 'YOUR KAIZEN 66');
    root.classList.toggle('kzv1-one', heroOn || shown <= 1);
    var empty = root.querySelector('.kzv1-empty');
    if (!heroOn && !shown) {
      if (!empty) {
        empty = D.createElement('div'); empty.className = 'kzv1-empty';
        empty.innerHTML = '<b>No climb running</b><span>Pick one daily habit for your focus habit. Your tree grows with every check-off.</span><a href="/pages/my-goals">Choose a habit</a>';
        var c2 = root.querySelector('.kzmx-car'); if (c2) c2.insertAdjacentElement('beforebegin', empty); else root.appendChild(empty);
      }
    } else if (empty) empty.remove();
  }

  var busy = false;
  function paint() {
    if (busy) return; busy = true;
    try { var L = live66(); rows(L); goalPage(L); growth(L); } catch (e) {}
    busy = false;
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(paint, 40); }
  // Nov 15 · the founder saw the old Growth layout flash when coming back to the tab: the mountain code redraws the old
  // tiles + "Climbing now" list, and this used to convert it 40 ms later (after a frame was already on screen).
  // Observer callbacks run before the next paint, so Growth is converted right here, in the same frame.
  function nowGrowth() { if (busy) return; busy = true; try { growth(live66()); } catch (e) {} busy = false; }
  new MutationObserver(function (ms) {
    var hit = false, g = false;
    for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n.nodeType === 1 && n.closest && n.closest('.kzv1-step, .kzv1-empty, .kzv1-hero, .kzv1-others')) continue; hit = true; if (n.nodeType === 1 && n.closest && n.closest('#kzmx-g')) g = true; else for (var j = 0; j < ms[i].addedNodes.length; j++) { var a = ms[i].addedNodes[j]; if (a.nodeType === 1 && (a.id === 'kzmx-g' || (a.querySelector && a.querySelector('#kzmx-g')))) g = true; } }
    if (g) nowGrowth();
    if (hit) soon();
  }).observe(D.body, { childList: true, subtree: true });
  D.addEventListener('kz:changed', soon); D.addEventListener('kz:sync', soon);
  paint(); setTimeout(paint, 300); setTimeout(paint, 1200);

  // A satisfying finish: the last open item of the day gets the stronger "success" tap
  var wasLeft = -1;
  function leftCount() { try { var l = K.notifyLeft && K.notifyLeft(K.key(K.today()), { inc: { habits: 1, todos: 1, quit: 0, k66: 1 } }); return l ? l.names.length + (l.k66 ? 1 : 0) : -1; } catch (e) { return -1; } }
  D.addEventListener('kz:changed', function () {
    var n = leftCount(); if (wasLeft > 0 && n === 0) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 2 }); } catch (e) {} }
    wasLeft = n;
  });
  setTimeout(function () { wasLeft = leftCount(); }, 800);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzmehv-1203.js ==== */
;try {
/* Dec 3 · the founder: "Progress should be integrated on the Me tab", laid out like his Hevy profile (mockup approved).
   Me now shows: photo + name with Days / Streak / Habits earned, the Kaizen 66 day, a weekly bar chart (check-offs, days, Kaizen 66;
   last 3 months / 6 months / year), Balance by area, and a Dashboard (Statistics, Goals, Journal, Calendar). Settings stay below.
   The Progress tab is gone from the tab bar (ContentView); its page still opens from Statistics / Calendar. */
(function () {
  var K = window.KZ; if (!K || window.__kzhv) return; window.__kzhv = 1;
  var Q = ':not(#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q#Q)', OR = '#EBC055';
  var css = [
    '.kzhv-hide' + Q + '{display:none!important}',
    '.kzhv' + Q + '{display:block;color:#fff;font-family:var(--kz-sans, -apple-system, system-ui, sans-serif)}',
    '.kzhv-prof' + Q + '{display:flex;align-items:center;gap:18px;padding:6px 0 4px}',
    '.kzhv-av' + Q + '{width:84px;height:84px;border-radius:50%;flex:none;overflow:hidden;border:0;padding:0;background:#1C1C1E;display:flex;align-items:center;justify-content:center;color:#8E8E93;font:600 32px/1 var(--kz-sans,-apple-system,system-ui,sans-serif)}',
    '.kzhv-av > *' + Q + '{width:100%!important;height:100%!important;margin:0!important}',
    '.kzhv-nm' + Q + '{font:600 21px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);margin:0 0 8px;color:#fff}',
    '.kzhv-st' + Q + '{display:flex;gap:22px}',
    '.kzhv-st span' + Q + '{text-align:center;font:400 13px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-st b' + Q + '{display:block;text-align:center;font:400 19px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;margin-top:3px;font-variant-numeric:tabular-nums}',
    '.kzhv-k66' + Q + '{font:400 15px/1.3 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#EBEBF5;margin:12px 0 0}',
    '.kzhv-chh' + Q + '{display:flex;justify-content:space-between;align-items:baseline;margin:26px 0 0;gap:10px}',
    '.kzhv-chh h2' + Q + '{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;font:700 18px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);margin:0;color:#fff}',
    '.kzhv-chh h2 span' + Q + '{font-weight:400;color:#8E8E93}',
    '.kzhv-rng' + Q + '{border:0;background:none;color:' + OR + ';font:400 15px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);padding:8px 0 8px 8px;white-space:nowrap}',
    '.kzhv-bars' + Q + '{position:relative;height:150px;margin-top:14px;display:flex;align-items:flex-end;gap:var(--g,8px);padding-left:30px;border-bottom:1px solid #2C2C2E}',
    '.kzhv-bars i' + Q + '{flex:1;background:' + OR + ';border-radius:4px 4px 0 0;display:block;min-height:0;transition:height .3s}',
    '.kzhv-bars i.now' + Q + '{background:#A5863A}',
    '.kzhv-gl' + Q + '{position:absolute;left:30px;right:0;height:0;border-top:1px solid #1C1C1E}',
    '.kzhv-yl' + Q + '{position:absolute;left:0;font:400 11px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#636366;transform:translateY(50%)}',
    '.kzhv-xl span' + Q + '{white-space:nowrap}',
    '.kzhv-xl' + Q + '{display:flex;justify-content:space-between;padding:8px 0 0 30px;font:400 11px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#636366}',
    '.kzhv-hm' + Q + '{display:flex;align-items:flex-start;gap:12px;margin-top:12px;background:#111;border-radius:16px;padding:12px 14px 10px 12px}',
    '.kzhv-hw' + Q + '{flex:none}',
    '.kzhv-hm.wide' + Q + '{flex-direction:column}', '.kzhv-hm.wide .kzhv-lg' + Q + '{flex-direction:row;margin-left:0;gap:14px}',
    '.kzhv-hg' + Q + '{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,var(--s,12px));grid-auto-columns:var(--s,12px);gap:var(--g,3px)}',
    '.kzhv-hg i' + Q + '{display:block;width:var(--s,12px);height:var(--s,12px);border-radius:var(--r,3px);background:#1f1f22;pointer-events:none}',
    '.kzhv-hg i.l1' + Q + '{background:#443A22}', '.kzhv-hg i.l2' + Q + '{background:#8E763A}', '.kzhv-hg i.l3' + Q + '{background:' + OR + '}',
    '.kzhv-hm.pick .kzhv-hg i:not(.sel)' + Q + '{opacity:.35}',
    '.kzhv-hg i.sel' + Q + '{opacity:1}',
    '.kzhv-sh' + Q + '{position:fixed;inset:0;z-index:9998;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;opacity:0;transition:opacity .2s}',
    '.kzhv-sh.on' + Q + '{opacity:1}',
    '.kzhv-sh > div' + Q + '{width:100%;background:#1C1C1E;border-radius:22px 22px 0 0;padding:10px 0 calc(env(safe-area-inset-bottom) + 14px);transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1)}',
    '.kzhv-sh.on > div' + Q + '{transform:none}',
    '.kzhv-sh i.gr' + Q + '{display:block;width:36px;height:5px;border-radius:3px;background:#3A3A3C;margin:0 auto 8px}',
    '.kzhv-sh button' + Q + '{display:flex;justify-content:space-between;align-items:center;width:100%;border:0;background:none;color:#fff;font:400 17px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);padding:17px 22px}',
    '.kzhv-sh button b' + Q + '{color:#EBC055;font-weight:600}',
    '.kzhv-hg i.fut' + Q + '{background:transparent}',
    '.kzhv-hg.wk' + Q + '{grid-auto-flow:row;grid-template-rows:var(--s,12px);grid-template-columns:repeat(7,var(--s,12px))}',
    '.kzhv-sc' + Q + '{max-width:100%;min-width:0}',
    '.kzhv-hm.scroll' + Q + '{padding-right:0}',
    '.kzhv-hm.scroll .kzhv-sc' + Q + '{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;width:100%;padding-right:14px;box-sizing:border-box}',
    '.kzhv-hm.scroll .kzhv-sc::-webkit-scrollbar' + Q + '{display:none}',
    '.kzhv-hg i.today' + Q + '{box-shadow:inset 0 0 0 1.5px #fff}',
    '.kzhv-foot' + Q + '{display:flex;align-items:center;gap:10px;margin-top:8px}',
    '.kzhv-ml' + Q + '{position:relative;margin-top:7px;height:13px;font:400 12px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-ml span' + Q + '{position:absolute;top:0;white-space:nowrap}',
    '.kzhv-lg' + Q + '{display:flex;flex-direction:column;justify-content:center;gap:8px;flex:none;margin-left:auto;font:400 13px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-lg span' + Q + '{display:flex;align-items:center;gap:4px;font-size:11px}',
    '.kzhv-lg i' + Q + '{width:9px;height:9px;border-radius:2px;display:inline-block}',
    '.kzhv-cap' + Q + '{margin:-4px 0 10px;font:400 13px/1.3 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-wh' + Q + '{display:flex;justify-content:space-between;align-items:baseline}',
    '.kzhv-wh span' + Q + '{font:400 14px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-wbar' + Q + '{height:6px;border-radius:3px;background:#1f1f22;overflow:hidden;margin:2px 0 12px}',
    '.kzhv-wbar i' + Q + '{display:block;height:100%;border-radius:3px;background:' + OR + '}',
    '.kzhv-card' + Q + '{background:#111;border-radius:16px;overflow:hidden}',
    '.kzhv-row' + Q + '{display:flex;align-items:center;gap:12px;padding:13px 14px;text-decoration:none;color:#fff;border-top:1px solid #1C1C1E}',
    '.kzhv-row:first-child' + Q + '{border-top:0}',
    '.kzhv-row:active' + Q + '{background:#1C1C1E}',
    '.kzhv-row b' + Q + '{flex:1;min-width:0;font:500 16px/1.25 var(--kz-sans,-apple-system,system-ui,sans-serif);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#fff}',
    '.kzhv-row em' + Q + '{flex:none;font:400 14px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);font-style:normal;color:#8E8E93}',
    '.kzhv-row em.kzhv-add' + Q + '{color:' + OR + '}',
    '.kzhv-dots' + Q + '{flex:none;display:flex;gap:4px}',
    '.kzhv-dots i' + Q + '{width:10px;height:10px;border-radius:50%;background:#2a2a2d}',
    '.kzhv-dots i.on' + Q + '{background:' + OR + '}',
    '.kzhv-dots i.no' + Q + '{background:transparent;box-shadow:inset 0 0 0 1px #2a2a2d}',
    '.kzhv-gbar' + Q + '{flex:none;width:90px;height:6px;border-radius:3px;background:#1f1f22;overflow:hidden}',
    '.kzhv-gbar i' + Q + '{display:block;height:100%;border-radius:3px;background:' + OR + '}',
    '.kzhv-don' + Q + '{display:flex;align-items:center;gap:18px;padding:16px;background:#111;border-radius:16px}',
    '.kzhv-don svg' + Q + '{flex:none}',
    '.kzhv-lgr' + Q + '{display:flex;align-items:center;gap:8px;font:400 13px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#EBEBF5;padding:3px 0}',
    '.kzhv-lgr i' + Q + '{flex:none;width:10px;height:10px;border-radius:3px}',
    '.kzhv-lgr b' + Q + '{margin-left:auto;font-weight:600;padding-left:10px}',
    '.kzhv-rng' + Q + '{display:inline-flex!important;align-items:center!important;gap:4px!important}',
    '.kzhv-rng svg' + Q + '{width:12px;height:12px;flex:none;display:block}',
    '.kzhv-chips' + Q + '{display:flex;gap:6px;margin:14px 0 0;overflow-x:auto;scrollbar-width:none}',
    '.kzhv-chips button' + Q + '{flex:none;border:0;padding:8px 12px;border-radius:20px;background:#1C1C1E;color:#fff;font:500 14px/1 var(--kz-sans,-apple-system,system-ui,sans-serif)}',
    '.kzhv-chips button.on' + Q + '{background:#fff;color:#000}',
    '.kzhv-h' + Q + '{font:700 20px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);margin:30px 0 12px;color:#fff}',
    '.kzhv-bal' + Q + '{background:#111;border-radius:16px;padding:10px 16px}',
    '.kzhv-br' + Q + '{display:flex;align-items:center;gap:12px;padding:8px 0}',
    '.kzhv-br em' + Q + '{width:104px;font:400 14px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif);font-style:normal;color:#EBEBF5}',
    '.kzhv-br u' + Q + '{flex:1;height:8px;background:#2C2C2E;border-radius:4px;overflow:hidden;text-decoration:none}',
    '.kzhv-br u s' + Q + '{display:block;height:100%;background:#fff;border-radius:4px;text-decoration:none}',
    '.kzhv-br b' + Q + '{width:40px;text-align:right;font:500 13px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93}',
    '.kzhv-grid' + Q + '{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.kzhv-tile' + Q + '{background:#1C1C1E;border-radius:14px;height:62px;display:flex;align-items:center;gap:12px;padding:0 16px;font:500 16px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;text-decoration:none}',
    '.kzhv-tile:active' + Q + '{background:#2C2C2E}',
    '.kzhv-tile svg' + Q + '{width:22px;height:22px;flex:none;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var RANGES = [[1, '1 week'], [5, '1 month'], [13, '3 months'], [26, '6 months'], [52, '1 year'], [0, 'All time']];   // Dec 4 · the founder
  var METRICS = [['habit', 'Habits', 'habits done', 'habit done'], ['long', 'Goals', 'goal steps', 'goal step'], ['todo', 'To-dos', 'to-dos done', 'to-do done'], ['k66', 'Kaizen 66', 'Kaizen 66 days', 'Kaizen 66 day'], ['all', 'All', 'check-offs', 'check-off']];
  function kindOf(g) { return g.kind === 'long' ? 'long' : g.kind === 'todo' ? 'todo' : 'habit'; }
  var RSHORT = ['1W', '1M', '3M', '6M', '1Y', 'All'];   // Dec 4 g · short, it sits at the end of the filter row
  var ui = { r: 2, m: 4 }, selW = -1;
  try { var sv = JSON.parse(localStorage.getItem('kzhv_ui3') || '{}'); if (sv.r != null) ui.r = sv.r; if (sv.m != null) ui.m = sv.m; } catch (e) {}
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - x.getDay()); return x; }
  function key(d) { return K.key(d); }
  function series(n, metric) {
    var done = K.get('done', {}) || {}, start = weekStart(K.today()), out = [];
    var log = {}; try { var s = K.k66 && K.k66.state && K.k66.state(); if (s && s.run && s.run.log) log = s.run.log; } catch (e) {}
    var perDay = {};
    Object.keys(done).forEach(function (gid) { Object.keys(done[gid] || {}).forEach(function (k) { if (done[gid][k]) perDay[k] = (perDay[k] || 0) + 1; }); });
    for (var w = n - 1; w >= 0; w--) {
      var ws = new Date(start); ws.setDate(ws.getDate() - 7 * w); var v = 0;
      for (var i = 0; i < 7; i++) { var d = new Date(ws); d.setDate(ws.getDate() + i); var k = key(d);
        if (metric === 'checks') v += perDay[k] || 0; else if (metric === 'days') v += perDay[k] ? 1 : 0; else v += log[k] === 'c' ? 1 : 0; }
      out.push({ ws: ws, v: v });
    }
    return out;
  }
  function nice(m) { if (m <= 4) return 4; if (m <= 7) return 7; var s = Math.pow(10, Math.floor(Math.log10(m))), f = m / s; return (f <= 2 ? 2 : f <= 5 ? 5 : 10) * s; }
  // Dec 3 (later) · the founder: the Progress tab's "this week" habits and goal bars live at the top of Me now (3 tabs)
  function week() {
    var done = K.get('done', {}) || {}, t = K.today(), tk = K.key(t), dow = (t.getDay() + 6) % 7, wk = [];
    for (var i = 0; i < 7; i++) wk.push(K.key(K.addDays(t, i - dow)));
    var H = [], G = [], due = 0, hit = 0;
    (K.goals ? K.goals() : []).filter(function (g) { return !g.archived && g.kind !== 'todo'; }).forEach(function (g) {
      var dm = done[g.id] || {};
      if (g.kind === 'long') { var p = { n: 0, t: 0, frac: 0 }; try { p = K.bd.prog(g); } catch (e) {} G.push({ g: g, n: p.n || 0, t: p.t || 0, f: p.frac || 0 }); return; }
      var dots = '', d = 0, h = 0;
      wk.forEach(function (k) {
        var on = !!dm[k], isDue = k <= tk;
        try { if (isDue && K.dueOn) isDue = K.dueOn(g, k) !== false; } catch (e) {}
        if (g.created && k < g.created) isDue = false;
        if (k === tk && !on) isDue = false;
        if (isDue || on) { d++; if (on) h++; }
        dots += '<i class="' + (on ? 'on' : k > tk || (k !== tk && !isDue) ? 'no' : '') + '"></i>';
      });
      due += d; hit += h; H.push({ g: g, dots: dots, r: d ? h / d : 0 });
    });
    var href = function (g) { return '/pages/goal?id=' + encodeURIComponent(g.id); };
    var html = '';
    if (H.length) html += '<div class="kzhv-wh"><h2 class="kzhv-h">This week</h2><span>' + hit + ' of ' + due + ' done</span></div><div class="kzhv-wbar"><i style="width:' + (due ? Math.round(100 * hit / due) : 0) + '%"></i></div><div class="kzhv-card">' +
      H.sort(function (x, y) { return y.r - x.r; }).map(function (x) { return '<a class="kzhv-row" href="' + href(x.g) + '"><b>' + esc(x.g.name) + '</b><span class="kzhv-dots">' + x.dots + '</span></a>'; }).join('') + '</div>';
    if (G.length) html += '<div class="kzhv-wh"><h2 class="kzhv-h">Goals</h2></div><div class="kzhv-card">' +
      G.sort(function (x, y) { return y.f - x.f; }).map(function (x) { return '<a class="kzhv-row" href="' + href(x.g) + '"><b>' + esc(x.g.name) + '</b>' + (x.t ? '<em>' + x.n + '/' + x.t + '</em><span class="kzhv-gbar"><i style="width:' + Math.round(x.f * 100) + '%"></i></span>' : '<em class="kzhv-add">Add steps ›</em>') + '</a>'; }).join('') + '</div>';
    return html;
  }
  // Dec 3 (later) · the founder: "Where your effort goes" replaces the Balance bars on Me
  function effort() {
    var now = []; try { now = K.pathRates(28) || []; } catch (e) {}
    var tot = now.reduce(function (s, p) { return s + (p.done || 0); }, 0); if (!tot) return '';
    var cols = ['#EBC055', '#EBEBF5', '#AEAEB2', '#8E8E93', '#636366', '#48484A', '#3A3A3C'], C = 2 * Math.PI * 52, off = 0, arcs = '', lg = '';
    now.filter(function (p) { return p.done; }).sort(function (x, y) { return y.done - x.done; }).forEach(function (p, i) {
      var f = p.done / tot, len = Math.max(0, C * f - 2), c = p.color || cols[Math.min(i, cols.length - 1)];   // Dec 3 · the founder: each area in its own color, same as the check circles on Today
      arcs += '<circle cx="70" cy="70" r="52" fill="none" stroke="' + c + '" stroke-width="18" stroke-dasharray="' + len.toFixed(1) + ' ' + C.toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '" transform="rotate(-90 70 70)"/>';
      off += C * f; lg += '<div class="kzhv-lgr"><i style="background:' + c + '"></i>' + esc(p.name) + '<b>' + Math.round(100 * f) + '%</b></div>';
    });
    return '<h2 class="kzhv-h">Where your effort goes</h2><p class="kzhv-cap">Share of your check-offs by area, last 4 weeks.</p><div class="kzhv-don"><svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">' + arcs +
      '<text x="70" y="74" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-weight="600" font-size="20" fill="#fff">' + tot + '</text><text x="70" y="91" text-anchor="middle" font-family="-apple-system,system-ui,sans-serif" font-size="10" fill="#8E8E93">check-offs</text></svg><div style="flex:1;min-width:0">' + lg + '</div></div>';
  }
  function chart() {
    var n = RANGES[ui.r][0], met = METRICS[ui.m], done = K.get('done', {}) || {}, today = K.today(), tk = key(today);
    if (!n) { var first = tk; Object.keys(done).forEach(function (g) { Object.keys(done[g] || {}).forEach(function (k) { if (k < first) first = k; }); }); n = Math.max(2, Math.round((weekStart(today) - weekStart(new Date(first + 'T12:00:00'))) / 864e5 / 7) + 1); }   // Dec 4 · the founder: All time = from your first check-off
    var wv = [];
    var log = {}; try { var s0 = K.k66 && K.k66.state && K.k66.state(); if (s0 && s0.run && s0.run.log) log = s0.run.log; } catch (e) {}
    var perDay = {};
    var gl = K.goals ? K.goals() : [], gk = {}; gl.forEach(function (g) { gk[g.id] = kindOf(g); });
    var want = function (gid) { return met[0] === 'all' || gk[gid] === met[0]; };
    Object.keys(done).forEach(function (gid) { if (!want(gid)) return; Object.keys(done[gid] || {}).forEach(function (k) { if (done[gid][k]) perDay[k] = (perDay[k] || 0) + 1; }); });
    // Dec 4 · the founder: To-dos follow the plan. Each day = that day's planned items + to-dos; all checked off = full orange.
    var totDay = {};
    if (met[0] === 'todo') {
      perDay = {};
      var span = new Date(today); span.setDate(span.getDate() - 7 * (n + 1));
      for (var dd = new Date(span); key(dd) <= tk; dd.setDate(dd.getDate() + 1)) {
        var kk = key(dd), tot = 0, dn = 0;
        try { var pl = K.plan && K.plan(kk); (pl && pl.items || []).forEach(function (it) { tot++; if (it.done) dn++; }); } catch (e) {}
        try { (K.todos ? K.todos() : []).forEach(function (t) { var to = t.to || t.from; if (t.done === kk) { tot++; dn++; } else if (t.from <= kk && kk <= to && (!t.done || t.done > kk)) tot++; }); } catch (e) {}
        if (tot) totDay[kk] = tot; if (dn) perDay[kk] = dn;
      }
    }
    var active = gl.filter(function (g) { return !g.archived && (met[0] === 'all' ? g.kind !== 'long' : kindOf(g) === met[0]); }).length || 1;
    var start = weekStart(today); start.setDate(start.getDate() - 7 * (n - 1));
    // Dec 4 · the founder: "way too small". 1 week = one row of big days; 1 month and 3 months fill the box; 6 months and a year
    // keep readable squares and scroll sideways, opened at today.
    var full = Math.max(240, (document.querySelector('#kz-me') || document.body).clientWidth - 32 - 26), wk = n <= 1, scroll = n >= 26;
    var wide = wk || scroll, gp = wk ? 8 : 3, cw = full - (wide ? 0 : 96), sz, gw;
    if (wk) { sz = Math.min(40, Math.floor((cw - 6 * gp) / 7)); gw = 7 * sz + 6 * gp; }
    else if (scroll) { sz = 13; gw = n * sz + (n - 1) * gp; }
    else { sz = Math.max(8, Math.min(n <= 5 ? 22 : 20, Math.floor((cw - (n - 1) * gp) / n))); gw = n * sz + (n - 1) * gp; }
    var cells = '', labs = '', lastLabCol = -9, lastMon = -1, now = 0, thisWeek = weekStart(today);
    for (var c = 0; c < n; c++) {
      var ws = new Date(start); ws.setDate(start.getDate() + 7 * c);
      for (var r = 0; r < 7; r++) {
        var d = new Date(ws); d.setDate(ws.getDate() + r); var k = key(d), lv = 0;
        if (k > tk) { cells += '<i class="fut" data-w="' + c + '"></i>'; continue; }
        var v = perDay[k] || 0;
        if (met[0] === 'k66') lv = log[k] === 'c' ? 3 : 0;
        else if (v) { var f = v / (met[0] === 'todo' ? (totDay[k] || v) : active); lv = f >= 1 ? 3 : f >= 0.5 ? 2 : 1; }
        var add = met[0] === 'k66' ? (log[k] === 'c' ? 1 : 0) : v; wv[c] = (wv[c] || 0) + add;
        if (d >= thisWeek) now += add;
        cells += '<i data-w="' + c + '" class="' + (lv ? 'l' + lv : '') + (k === tk ? ' today' : '') + (selW === c ? ' sel' : '') + '"></i>';
      }
      var md = new Date(ws); md.setDate(ws.getDate() + 6); var m = md.getMonth();   // Dec 4: a month's label sits on the week its 1st falls in
      if (!wk && m !== lastMon && (c - lastLabCol) * (sz + gp) >= 34 && c * (sz + gp) <= gw - sz) { labs += '<span style="left:' + (c * (sz + gp)) + 'px">' + MS[m].slice(0, 3) + '</span>'; lastLabCol = c; }   // Dec 4 · the founder: Nov, Dec, Jan   // Dec 3 · the founder: one letter per month, never touching
      lastMon = m;
    }
    if (wk) { for (var q = 0; q < 7; q++) { var dq = new Date(start); dq.setDate(start.getDate() + q); labs += '<span style="left:' + (q * (sz + gp) + sz / 2) + 'px;transform:translateX(-50%)">' + 'SMTWTFS'.charAt(dq.getDay()) + '</span>'; } }
    var gap = gp + 'px', rad = (sz >= 24 ? 8 : sz >= 10 ? 3 : 1) + 'px';   // Dec 3 · the founder: squares, not rectangles
    var legend = met[0] === 'k66' ? '<span><i style="background:' + OR + '"></i>Done</span><span><i style="background:#1f1f22"></i>Not done</span>'
      : '<span><i style="background:' + OR + '"></i>All done</span><span><i style="background:#8E763A"></i>Some</span><span><i style="background:#443A22"></i>Few</span>';
    if (selW >= n) selW = -1;
    var shown = selW >= 0 ? (wv[selW] || 0) : now, ago = n - 1 - selW, when = selW < 0 || ago === 0 ? 'this week' : ago === 1 ? 'last week' : ago + ' weeks ago';
    return { shown: shown, when: when, html: '<div class="kzhv-hm' + (wide ? ' wide' : '') + (scroll ? ' scroll' : '') + '"><div class="kzhv-sc"' + (scroll ? ' data-end="1"' : '') + '><div class="kzhv-hw" style="width:' + gw + 'px"><div class="kzhv-hg' + (wk ? ' wk' : '') + '" style="--g:' + gap + ';--r:' + rad + ';--s:' + sz + 'px">' + cells + '</div><div class="kzhv-ml">' + labs + '</div></div></div><div class="kzhv-lg">' + legend + '</div></div>', now: now, met: met, sig: n + met[0] + cells.length + now + '/' + selW };
  }
  var IC = {
    stats: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
    goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    journal: '<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h6"/>',
    ach: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a4 4 0 0 1-3 4M7 5H4v2a4 4 0 0 0 3 4"/>'
  };
  var tile = function (href, ic, t) { return '<a class="kzhv-tile" href="' + href + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + IC[ic] + '</svg>' + t + '</a>'; };
  function paint() {
    var top = document.querySelector('#kz-me .kz-top49'); if (!top) return;
    var prof = top.querySelector('.kzpb-profcard'), stats = top.querySelector('.kzpb-stats');
    if (!prof || !stats) return;
    var box = top.querySelector('.kzhv');
    if (!box) { box = document.createElement('div'); box.className = 'kzhv'; top.insertBefore(box, prof); }
    [prof, stats].forEach(function (e) { e.classList.add('kzhv-hide'); });
    // hide "Your stuff" (its two links are Dashboard tiles now)
    [].forEach.call(top.querySelectorAll('.kz-set-h'), function (p) { if (/your stuff/i.test(p.textContent)) { p.classList.add('kzhv-hide'); var n = p.nextElementSibling; if (n && n.tagName === 'NAV') n.classList.add('kzhv-hide'); } });
    var earned = (stats.querySelector('b') || {}).textContent || '0';
    var fpr = null; try { fpr = JSON.parse(localStorage.getItem('kzfr.profile') || 'null'); } catch (e) {}   // Dec 15 · the founder: Me shows your account name
    var name = (fpr && (fpr.display_name || fpr.username)) || (prof.querySelector('.kz-set-id b') || {}).textContent || K.get('username', '') || '';
    var days = K.daysShownUp ? K.daysShownUp() : 0, streak = K.streak ? K.streak() : 0;
    var k66 = ''; try { var s = K.k66 && K.k66.state && K.k66.state(); if (s && s.run) k66 = 'Kaizen 66 · Day ' + Math.min(66, s.run.covered || 0) + ' of 66'; } catch (e) {}
    var wkh = '', c = chart(), rates = (K.pathRates ? K.pathRates() : []).filter(function (p) { return p.goals; });
    var sig = [wkh, name, earned, days, streak, k66, ui.r, ui.m, c.sig, JSON.stringify(rates.map(function (p) { return p.rate; }))].join('|');
    if (box.__sig === sig) return; box.__sig = sig;
    var av = prof.querySelector('.kz-set-av');
    box.innerHTML =
      '<div class="kzhv-prof"><button type="button" class="kzhv-av" aria-label="Change photo or name"></button><div><p class="kzhv-nm">' + esc(name) + '</p>' +
      '<div class="kzhv-st"><span>Days<b>' + days + '</b></span><span>Streak<b>' + streak + '</b></span></div></div></div>' +
      (k66 ? '<p class="kzhv-k66">' + k66 + '</p>' : '') +
      '<div class="kzhv-chh"><h2>' + c.shown + ' <span>' + esc(c.shown === 1 ? c.met[3] : c.met[2]) + ' ' + c.when + '</span></h2>' + '<div class="kzhv-chips">' + [4, 0, 1, 2, 3].map(function (i) { var m = METRICS[i]; return '<button type="button" data-kzhv-m="' + i + '" class="' + (i === ui.m ? 'on' : '') + '">' + m[1] + '</button>'; }).join('') + '</div>' + '<button type="button" class="kzhv-rng" data-kzhv-r>' + RSHORT[ui.r] + '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>' +
      c.html +
      '<h2 class="kzhv-h">Dashboard</h2><div class="kzhv-grid">' + tile('/pages/profile', 'stats', 'Progress') + tile('/pages/my-goals', 'goals', 'Goals') + tile('/pages/journal', 'journal', 'Journal') + tile('/pages/calendar?only=ms', 'ach', 'Growth') + '</div>' +
      (window.__kzFeedHtml ? window.__kzFeedHtml() : '<div class="kzfd"></div>');   // Dec 6 · the founder: "Where your effort goes" moved to Progress; your notes and reflections list here
    var avb = box.querySelector('.kzhv-av');
    if (av) { var cl = av.cloneNode(true); cl.removeAttribute('id'); avb.appendChild(cl); } else avb.textContent = (name || '?').charAt(0);
  }
  function sheet() {
    var s = document.createElement('div'); s.className = 'kzhv-sh'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', 'Time range');
    s.innerHTML = '<div><i class="gr"></i>' + RANGES.map(function (r, i) { return '<button type="button" data-i="' + i + '">' + r[1] + (i === ui.r ? '<b>✓</b>' : '') + '</button>'; }).join('') + '</div>';
    var pm = function (on) { try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pageScroll', on: on }); } catch (er) {} };
    document.body.appendChild(s); pm(false); requestAnimationFrame(function () { s.classList.add('on'); });   // tab bar steps aside like other sheets
    var close = function () { s.classList.remove('on'); pm(true); setTimeout(function () { s.remove(); }, 260); };
    s.addEventListener('click', function (e) { var b = e.target.closest('button[data-i]'); if (b) { ui.r = +b.getAttribute('data-i'); selW = -1; try { localStorage.setItem('kzhv_ui3', JSON.stringify(ui)); } catch (er) {} paint(); } if (b || e.target === s) close(); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-kzhv-r],[data-kzhv-m],.kzhv-av'); if (!t) return;
    if (t.classList.contains('kzhv-av')) { var b = document.querySelector('#kz-me .kz-set-prof'); if (b) b.click(); return; }
    if (t.hasAttribute('data-kzhv-r')) { sheet(); return; } else { ui.m = +t.getAttribute('data-kzhv-m'); selW = -1; }
    try { localStorage.setItem('kzhv_ui3', JSON.stringify(ui)); } catch (er) {}
    paint();
  });
  var pend = 0;
  function toEnd() { [].forEach.call(document.querySelectorAll('.kzhv-sc[data-end]'), function (sc) { sc.removeAttribute('data-end'); sc.scrollLeft = sc.scrollWidth; }); }
  new MutationObserver(function () { if (pend) return; pend = 1; requestAnimationFrame(function () { pend = 0; paint(); toEnd(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', paint); document.addEventListener('kz:changed', paint); window.addEventListener('pageshow', paint);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzbio-1204.js ==== */
;try{(function(){
/* Dec 4 · the founder: the "Kaizen 66 · Day 26 of 66" line under the profile is gone. In its place a bio you write and edit:
   who you want to be a year from now, your testament. Saved on the phone (K 'bio'). Tap it to edit in a sheet. */
  if (window.__kzbio) return; window.__kzbio = 1;
  var OR='#EBC055', Q=''; for (var i=0;i<60;i++) Q+=':not(#Q)';
  function K(){ return window.KZ||window.K; }
  function get(){ try{ return String(K().get('bio')||''); }catch(e){ return ''; } }
  function put(v){ try{ K().set('bio', v); }catch(e){} }
  function post(m){ try{ window.webkit.messageHandlers.kaizen.postMessage(m); }catch(e){} }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  var M='html body'+Q;
  var css=M+' .kzhv-k66{display:none!important}'+
    '.kzbio{display:block;width:100%;text-align:left;margin:14px 0 4px;padding:0;background:none;border:0;color:inherit;font:inherit;-webkit-tap-highlight-color:transparent}'+
    '.kzbio-t{font-size:15px;line-height:1.45;color:#EBEBF5;white-space:pre-wrap;word-wrap:break-word;margin:0}'+
    '.kzbio-e{display:inline-block;margin-top:6px;font-size:13px;font-weight:600;color:#8E8E93}'+
    '.kzbio.empty{border:1.5px dashed #3A3A3C;border-radius:16px;padding:14px 16px}'+
    '.kzbio.empty .kzbio-t{color:#8E8E93}.kzbio.empty .kzbio-e{color:'+OR+'}'+
    '.kzbio-sh{position:fixed;inset:0;z-index:9000;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(0,0,0,0);transition:background .25s ease}'+
    '.kzbio-sh.on{background:rgba(0,0,0,.55)}'+
    '.kzbio-pn{background:#1C1C1E;border-radius:24px 24px 0 0;padding:14px 18px calc(env(safe-area-inset-bottom,0px) + 18px);transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1)}'+
    '.kzbio-sh.on .kzbio-pn{transform:none}'+
    '.kzbio-gr{width:36px;height:5px;border-radius:3px;background:#48484A;margin:0 auto 12px}'+
    '.kzbio-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}'+
    '.kzbio-hd button{background:none;border:0;padding:6px 0;font-size:16px;color:#8E8E93;font-family:inherit}'+
    '.kzbio-hd button.sv{color:'+OR+';font-weight:700}'+
    '.kzbio-hd b{font-size:17px;font-weight:700;color:#fff}'+
    '.kzbio-hint{font-size:14px;color:#8E8E93;margin:0 0 10px;line-height:1.4}'+
    '.kzbio-ta{display:block;width:100%;box-sizing:border-box;min-height:220px;max-height:46vh;resize:none;background:#2C2C2E;border:0;border-radius:14px;padding:14px;color:#fff;font:400 16px/1.45 inherit;font-family:inherit;outline:none}'+
    M+' .kzbio-ta,'+M+' .kzbio-ta:focus{border:0!important;outline:none!important;box-shadow:none!important}'+'.kzbio-n{text-align:right;font-size:12px;color:#636366;margin-top:6px}';
  var st=document.createElement('style'); st.id='kzbio-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  var MAX=600;
  function paint(){
    var hv=document.querySelector('.kzhv'), prof=hv&&hv.querySelector('.kzhv-prof'); if(!prof) return;
    var b=hv.querySelector('.kzbio');
    if(!b){ b=document.createElement('div'); b.className='kzbio'; b.setAttribute('role','group'); b.addEventListener('click',function(e){   // Dec 7 · tap the text to expand it; Edit (or the empty prompt) opens the editor
      if(e.target.closest('.kzbio-e')||b.classList.contains('empty')){ open(); return; }
      var t=b.querySelector('.kzbio-t'); if(!t) return;
      if(b.classList.contains('x')){ b.classList.remove('x'); return; }
      if(t.scrollHeight>t.clientHeight+2) b.classList.add('x'); else open(); }); }
    if(b.previousElementSibling!==prof) prof.parentNode.insertBefore(b, prof.nextSibling);
    var v=get().trim(), html=v?'<span class="kzbio-h">Who I’m becoming</span><p class="kzbio-t">'+esc(v)+'</p><span class="kzbio-e">Edit</span>':'<p class="kzbio-t">Who do you want to be a year from now?</p><span class="kzbio-e">Write who you’re becoming ›</span>';
    if(b.getAttribute('data-v')!==v){ b.setAttribute('data-v',v); b.innerHTML=html; b.classList.toggle('empty',!v); }
  }
  function open(){
    if(document.querySelector('.kzbio-sh')) return;
    var sh=document.createElement('div'); sh.className='kzbio-sh'; sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true');
    sh.innerHTML='<div class="kzbio-pn"><div class="kzbio-gr"></div><div class="kzbio-hd"><button type="button" data-x="c">Cancel</button><b>Who I’m becoming</b><button type="button" class="sv" data-x="s">Save</button></div>'+
      '<p class="kzbio-hint">Write it like it\'s already true. Who are you a year from now? How do you spend your days, what do you stand for?</p>'+
      '<textarea class="kzbio-ta" maxlength="'+MAX+'" placeholder="A year from now I am..."></textarea><div class="kzbio-n"></div></div>';
    document.body.appendChild(sh);
    var ta=sh.querySelector('textarea'), n=sh.querySelector('.kzbio-n');
    ta.value=get(); function cnt(){ n.textContent=ta.value.length+' / '+MAX; } cnt(); ta.addEventListener('input',cnt);
    post({type:'pageScroll',on:false});
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ sh.classList.add('on'); setTimeout(function(){ try{ ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length);}catch(e){} },280); }); });
    function close(){ sh.classList.remove('on'); ta.blur(); setTimeout(function(){ post({type:'pageScroll',on:true}); },120); setTimeout(function(){ sh.remove(); },340); }
    sh.addEventListener('click',function(e){
      var x=e.target.closest('[data-x]'); if(x){ if(x.getAttribute('data-x')==='s'){ put(ta.value.trim().slice(0,MAX)); paint(); try{navigator.vibrate(8)}catch(er){} } close(); return; }
      if(e.target===sh) close();
    });
  }
  window.KZopenBio=open;
  var q=0; function soon(){ if(!q) q=requestAnimationFrame(function(){ q=0; try{paint()}catch(e){} }); }
  new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var t=ms[i].target; if(t.closest&&t.closest('.kzbio,.kzbio-sh')) continue; soon(); return; } }).observe(document.documentElement,{childList:true,subtree:true});
  soon(); setTimeout(soon,500); setTimeout(soon,1500);
})();}catch(kzbioErr){setTimeout(function(){throw kzbioErr},0)}

/* ==== kzme1-1204.js ==== */
;try{(function(){
/* Dec 4 · the founder picked Me mockup 1: one profile card (photo, name, days + streak, your bio inside it), the chart, then the
   Dashboard as a list where each line says what's going on there. Settings moved behind a gear in the header: a Settings page
   with Profile, Your plan, Daily nudges, Feel and Data. Every row drives the real control (nothing is a dummy). */
  if (window.__kzme1) return; window.__kzme1 = 1;
  var K=window.KZ; if(!K) return;
  var OR='#EBC055', Q=''; for (var i=0;i<300;i++) Q+=':not(#Q)';
  var M='html body #kz-me'+Q, F='var(--kz-sans,-apple-system,system-ui,sans-serif)';
  function post(m){ try{ window.webkit.messageHandlers.kaizen.postMessage(m); }catch(e){} }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  var css=
    M+' .kz-set-h,'+M+' .kz-set-card,'+M+' .kz-set-legal{display:none!important}'+
    // Dec 4 b · the founder went with Me mockup 2: profile row (photo, name, bio line, settings cog on the right), a strip of four
    // stats, the chart, then the Dashboard as 2×2 tiles that each say what's going on there.
    M+' .kzhv-prof{position:relative;padding:6px 44px 2px 0!important;gap:14px!important}'+
    M+' .kzhv-av{width:56px!important;height:56px!important}'+
    M+' .kzhv-nm{font:700 22px/1.2 '+F+'!important;margin:0!important}'+
    M+' .kzhv-st{display:none!important}'+
    M+' .kzbio{margin:6px 0 0!important;padding:0!important;border:0!important;background:none!important;border-radius:0!important}'+
    M+' .kzbio .kzbio-t{font-size:14px!important;color:#8E8E93!important;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'+
    M+' .kzbio.empty .kzbio-t{display:none!important}'+
    M+' .kzbio .kzbio-e{margin-top:2px!important}'+
    M+' .kzbio.empty .kzbio-e{margin-top:0!important;font-size:14px!important}'+
    M+' .kzme-cog{position:absolute;right:0;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;border:0;background:#1C1C1E;color:#fff;display:flex;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}'+
    M+' .kzme-cog svg{width:21px;height:21px}'+
    M+' .kzhv-chh h2{display:none!important}'+M+' .kzhv-chh{justify-content:flex-end!important}'+   // Dec 4 g · the founder picked option 2: filter chips and the range share one row above the chart
    M+' .kzhv-chh{align-items:center!important;justify-content:space-between!important;margin:20px 0 12px!important;gap:8px!important}'+
    M+' .kzhv-chh .kzhv-chips{flex:1 1 auto!important;min-width:0!important;margin:0!important;padding-right:14px!important;-webkit-mask-image:linear-gradient(90deg,#000 86%,transparent);mask-image:linear-gradient(90deg,#000 86%,transparent)}'+
    M+' .kzhv-chh .kzhv-chips::-webkit-scrollbar{display:none}'+
    M+' .kzhv-chh .kzhv-chips button{padding:8px 13px!important;font-weight:600!important;font-size:14px!important}'+
    M+' .kzhv-chh .kzhv-rng{flex:none!important;background:#1C1C1E!important;border-radius:20px!important;padding:8px 12px!important;font:600 14px/1 '+F+'!important;color:#fff!important}'+   // Dec 4: neutral, orange stays for data and actions
    M+' .kzhv-chh .kzhv-chips button.on{background:#fff!important;color:#000!important}'+
   // Dec 4 · the founder: no "22 check-offs this week" line
    M+' .kzme-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0 6px}'+
    M+' .kzme-strip div{background:#111;border-radius:14px;padding:10px 4px;text-align:center}'+
    M+' .kzme-strip b{display:block;font:800 20px/1.1 '+F+';color:#fff;font-variant-numeric:tabular-nums}'+
    M+' .kzme-strip b.or{color:'+OR+'}'+
    M+' .kzme-strip span{display:block;margin-top:3px;font:500 11px/1.2 '+F+';color:#8E8E93;white-space:nowrap;letter-spacing:-.2px}'+M+' .kzme-strip div{display:flex;flex-direction:column;justify-content:center}'+
    M+' .kzhv-grid{display:grid!important;grid-template-columns:1fr 1fr!important;gap:10px!important;background:none!important;padding:0!important}'+
    M+' .kzhv-tile{background:#111!important;border-radius:18px!important;height:auto!important;min-height:104px;padding:14px!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;border:0!important}'+
    M+' .kzhv-tile svg{stroke:'+OR+'!important;width:20px!important;height:20px!important}'+
    M+' .kzhv-tile .kzme-tx{display:flex;flex-direction:column;gap:3px;min-width:0;width:100%}'+
    M+' .kzhv-tile .kzme-tx b{font:700 15px/1.2 '+F+';color:#fff}'+
    M+' .kzhv-tile .kzme-tx small{font:500 11px/1.3 '+F+';color:#8E8E93;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
    M+' .kzhv-tile .kzme-tx small.hot{color:'+OR+'}'+
    'html body'+Q+' .kzme-gear{display:inline-flex!important;align-items:center;justify-content:center;width:34px;height:34px;border:0;background:none;padding:0;color:#fff;-webkit-tap-highlight-color:transparent}'+
    'html body'+Q+' .kzme-gear svg{width:22px;height:22px}'+
    '.kzst{position:fixed;inset:0;z-index:60;background:#000;color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;transform:translateX(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);font-family:'+F+'}'+
    '.kzst.on{transform:none}'+
    '.kzst-top{position:sticky;top:0;z-index:2;background:#000;display:flex;align-items:center;gap:6px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 8px}'+
    '.kzst-top button{background:none;border:0;color:#fff;padding:6px;display:flex}'+
    '.kzst-top b{font:700 26px/1.2 '+F+'}'+
    '.kzst-in{padding:0 16px calc(var(--tabh,90px) + 40px)}'+
    '.kzst h3{font:600 13px/1 '+F+';color:#8E8E93;text-transform:uppercase;letter-spacing:.04em;margin:20px 4px 8px}'+
    '.kzst-g{background:#111;border-radius:16px;padding:0 14px}'+
    '.kzst-r{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:50px;padding:0;border:0;border-top:1px solid #1C1C1E;background:none;color:#fff;font:400 16px/1.2 '+F+';text-align:left;text-decoration:none;-webkit-tap-highlight-color:transparent}'+
    '.kzst-g>.kzst-r:first-child{border-top:0}'+
    '.kzst-r em{font-style:normal;color:#8E8E93;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}'+
    '.kzst-r em::after{content:" ›";color:#48484A}'+
    '.kzst-r.sw em::after{content:none}'+
    '.kzst-r.dg{color:#FF453A}'+
    '.kzst-sw{flex:none;width:50px;height:30px;border-radius:15px;background:#3A3A3C;position:relative;transition:background .2s}'+
    '.kzst-sw::after{content:"";position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 2px 4px rgba(0,0,0,.3)}'+
    '.kzst-sw.on{background:'+OR+'}.kzst-sw.on::after{transform:translateX(20px)}'+
    '.kzst-leg{text-align:center;margin:22px 0 0;font:400 13px/1.6 '+F+';color:#636366}.kzst-leg a{color:#8E8E93;text-decoration:none}';
  var st=document.createElement('style'); st.id='kzme1-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  // ---------- live lines on the dashboard ----------
  function weekHabits(){
    var done=K.get('done',{})||{}, t=K.today(), tk=K.key(t), dow=(t.getDay()+6)%7, due=0, hit=0;
    (K.goals?K.goals():[]).forEach(function(g){
      if(g.archived||g.kind==='long'||g.kind==='todo') return; var dm=done[g.id]||{};
      for(var i=0;i<=dow;i++){ var k=K.key(K.addDays(t,i-dow)), on=!!dm[k], ok=true;
        try{ if(K.dueOn) ok=K.dueOn(g,k)!==false; }catch(e){}
        if(g.created&&k<g.created) ok=false; if(k===tk&&!on) ok=false;
        if(ok||on){ due++; if(on) hit++; } }
    });
    return due?Math.round(100*hit/due):null;
  }
  function goalLine(){
    var gs=(K.goals?K.goals():[]).filter(function(g){return !g.archived&&g.kind==='long';});
    if(!gs.length) return 'No goals yet';
    var best=null; gs.forEach(function(g){ var p={n:0,t:0}; try{p=K.bd.prog(g);}catch(e){} if(p.t&&p.n<p.t&&(!best||p.n/p.t>best.p.n/best.p.t)) best={g:g,p:p}; });
    return best? best.g.name+' · '+best.p.n+' of '+best.p.t+' steps' : gs.length+' goal'+(gs.length===1?'':'s');
  }
  function lines(){
    var hp=weekHabits(), j=K.get('journal',{})||{}, jt=!!j[K.key(K.today())];
    return { '/pages/profile':[hp==null?'Your week at a glance':hp+'% of habits this week',false],
      '/pages/my-goals':[goalLine(),false],
      '/pages/journal':[jt?'Today’s reflection written ✓':'Today’s question is waiting',null]   /* Dec 18 · the Journal dot is set by kzdots-1218 */,
      '/pages/calendar?only=ms':['Your medals and milestones',null] };   /* Dec 16 · the new-medal dot is set by kzround6 alone; setting it here too made it blink */
  }
  function dash(){
    var L=lines();
    [].forEach.call(document.querySelectorAll('#kz-me .kzhv-tile'),function(a){
      var h=a.getAttribute('href'), l=L[h]; if(!l) return;
      var tx=a.querySelector('.kzme-tx');
      if(!tx){ var label=''; [].slice.call(a.childNodes).forEach(function(n){ if(n.nodeType===3){ label+=n.textContent; n.remove(); } });
        tx=document.createElement('span'); tx.className='kzme-tx'; tx.innerHTML='<b>'+esc(label.trim())+'</b><small></small>'; a.appendChild(tx); }
      var sm=tx.querySelector('small'); if(sm.textContent!==l[0]) sm.textContent=l[0]; if(l[1]!==null&&sm.classList.contains('hot')!==l[1]) sm.classList.toggle('hot',l[1]);
    });
  }

  // ---------- gear + Settings page ----------
  var GEAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  function weekAll(){
    var done=K.get('done',{})||{}, t=K.today(), dow=(t.getDay()+6)%7, ws=K.key(K.addDays(t,-dow)), tk=K.key(t), n=0;
    Object.keys(done).forEach(function(g){ Object.keys(done[g]||{}).forEach(function(k){ if(done[g][k]&&k>=ws&&k<=tk) n++; }); });
    try{ (K.todos?K.todos():[]).forEach(function(x){ if(x.done&&x.done>=ws&&x.done<=tk) n++; }); }catch(e){}
    return n;
  }
  function gear(){
    var me=document.getElementById('kz-me'); if(!me) return;
    var old=document.querySelector('#kz-header .kzme-gear'); if(old) old.remove();
    var prof=me.querySelector('.kzhv-prof');
    if(prof&&!prof.querySelector('.kzme-cog')){ var b=document.createElement('button'); b.type='button'; b.className='kzme-cog'; b.setAttribute('aria-label','Settings'); b.innerHTML=GEAR; b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); open(); }); prof.appendChild(b); }
    var hv=me.querySelector('.kzhv'); if(!hv||!prof) return;
    var sts=prof.querySelectorAll('.kzhv-st b'), days=sts[0]?sts[0].textContent:'0', streak=sts[1]?sts[1].textContent:'0';
    var k6=(hv.querySelector('.kzhv-k66')||{}).textContent||'', km=/Day\s+(\d+)/.exec(k6), k66=km?km[1]:'–';
    var html='<div><b>'+esc(days)+'</b><span>Days</span></div><div><b class="or">'+esc(streak)+'</b><span>Streak</span></div><div><b>'+weekAll()+'</b><span>Done this week</span></div><div><b>'+k66+'</b><span>Kaizen 66</span></div>';
    var sp=hv.querySelector('.kzme-strip'), after=hv.querySelector('.kzbio')||prof;
    if(!sp){ sp=document.createElement('div'); sp.className='kzme-strip'; }
    if(sp.previousElementSibling!==after) after.parentNode.insertBefore(sp,after.nextSibling);
    if(sp.innerHTML!==html) sp.innerHTML=html;
  }
  function q(s){ return document.querySelector(s); }
  function soundOn(){ var c=q('#kz-me [data-kz-sound]'); return !!(c&&c.checked); }
  function remState(){ var e=q('#kz-me [data-kz-rem-state]'); return e?e.textContent.trim():''; }
  function areasN(){ try{ return (K.PATHS||[]).length; }catch(e){ return 0; } }
  function sw(on){ return '<span class="kzst-sw'+(on?' on':'')+'"></span>'; }
  function body(){
    var nm=(q('#kz-me [data-m="name"]')||{}).textContent||''; var bio=String(K.get('bio','')||'').trim(); var an=areasN();
    var leg=[].map.call(document.querySelectorAll('#kz-me .kz-set-legal a'),function(a){return '<a href="'+esc(a.getAttribute('href'))+'">'+esc(a.textContent)+'</a>';}).join(' · ');
    return '<h3>You</h3><div class="kzst-g"><button class="kzst-r" data-a="bio"><span>Who I’m becoming</span><em>'+(bio?'Edit':'Write it')+'</em></button></div>'+   // Dec 11 · the founder: name and photo live on your Friends profile now
      '<h3>Your plan</h3><div class="kzst-g"><button class="kzst-r" data-a="areas"><span>Areas</span><em>'+(an?an+' areas':'Edit')+'</em></button><a class="kzst-r" href="/pages/my-goals"><span>Manage goals</span><em></em></a></div>'+
      '<h3>Notifications</h3><div class="kzst-g"><button class="kzst-r" data-a="rem"><span>Reminders</span><em>'+esc(remState()||'Set up')+'</em></button></div>'+   // Dec 6 audit: the two switches below are pop-ups inside the app, not notifications; they read like reminders before
      // Dec 19 · the founder: the When you open Kaizen switches are gone; nothing pops up on open since build 104
      '<h3>Feel</h3><div class="kzst-g"><button class="kzst-r sw" data-a="snd"><span>Sound effects</span>'+sw(soundOn())+'</button></div>'+
      '<h3>Your data</h3><div class="kzst-g"><button class="kzst-r" data-a="exp"><span>Export my data</span><em>'+esc(((q('#kz-me [data-kz-backup-when]')||{}).textContent||'').trim())+'</em></button><button class="kzst-r" data-a="res"><span>Restore from a backup</span><em></em></button><button class="kzst-r dg" data-a="del"><span>Delete my data</span></button></div>'+
      '<p class="kzst-leg">'+leg+'</p>';
  }
  var pg=null;
  function render(){ if(pg) pg.querySelector('.kzst-in').innerHTML=body(); }
  function open(){
    if(pg) return;
    pg=document.createElement('div'); pg.className='kzst'; pg.setAttribute('role','region'); pg.setAttribute('aria-label','Settings');   // Dec 4 · not a dialog: the tab bar stays put (hiding and restoring it left only "Me" showing)
    pg.innerHTML='<div class="kzst-top"><button type="button" data-a="back" aria-label="Back"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><b>Settings</b></div><div class="kzst-in"></div>';
    document.body.appendChild(pg); render();
    hold(true);   // Dec 19 · the founder: the tab bar steps aside while Settings is open, like any page
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ pg&&pg.classList.add('on'); }); });
    pg.addEventListener('click',act);
    var sx=0,sy=0; pg.addEventListener('touchstart',function(e){ sx=e.touches[0].clientX; sy=e.touches[0].clientY; },{passive:true});
    pg.addEventListener('touchend',function(e){ var t=e.changedTouches[0]; if(sx<40&&t.clientX-sx>80&&Math.abs(t.clientY-sy)<60) close(); },{passive:true});   // swipe from the left edge = back
  }
  function close(){ if(!pg) return; var p=pg; pg=null; p.classList.remove('on'); hold(false); setTimeout(function(){ p.remove(); },340); }
  function hold(on){ try{ window.webkit.messageHandlers.kaizen.postMessage({type:'barHold',on:on}); }catch(e){} }
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&pg) hold(true); });
  window.KZopenSettings=open; window.KZcloseSettings=function(){ if(!pg) return false; close(); return true; };
  function click(s){ var e=q(s); if(e){ e.click(); return true; } return false; }
  function act(e){
    var r=e.target.closest('[data-a]'); if(!r) return; var a=r.getAttribute('data-a');
    if(a==='back'){ close(); return; }
    if(a==='prof'){   // Dec 6 · the founder: the name pop-up opens over Settings instead of closing it and jumping back to Me
      var p=q('#kz-me .kz-set-prof'); if(p) p.click();
      var em=r.querySelector('em'), upd=function(){ var nm=(q('#kz-me [data-m="name"]')||{}).textContent||''; if(em) em.textContent=nm.trim()||'Add'; };
      var iv=setInterval(function(){ if(!q('.kzmn')){ clearInterval(iv); upd(); setTimeout(upd,500); } },250);
      return; }
    if(a==='bio'){ if(window.KZopenBio) window.KZopenBio(); return; }
    if(a==='areas'){ if(window.KZopenAreas) window.KZopenAreas(function(){ render(); }); return; }
    if(a==='rem'){ if(!click('#kz-me [data-kz-open-reminders]')&&K.openReminders) K.openReminders(); return; }
    if(a==='abio'){ K.set('autoBio', K.get('autoBio',true)===false); render(); return; }
    if(a==='aq'){ K.set('autoQuote', K.get('autoQuote',true)===false); render(); return; }
    if(a==='aqq'){ K.set('autoQuestion', K.get('autoQuestion',true)===false); render(); return; }
    if(a==='snd'){ var c=q('#kz-me [data-kz-sound]'); if(c){ c.click(); } setTimeout(render,30); return; }
    if(a==='exp'){ click('#kz-me [data-kz-backup]'); setTimeout(render,400); return; }
    if(a==='res'){ click('#kz-me [data-kz-restore]'); return; }
    if(a==='del'){ if(!click('#kz-me [data-kz-open-delete]')&&K.openDelete) K.openDelete(); return; }
  }
  document.addEventListener('kz:changed',function(){ if(pg) render(); });
  // the profile editor opened from Settings folds away again when you're done
  document.addEventListener('submit',function(e){ if(e.target.closest&&e.target.closest('#kz-me .kz-set-name')) setTimeout(function(){ var c=q('#kz-me .kz-set-card'); if(c) c.style.removeProperty('display'); },300); },true);

  var pend=0; function tick(){ if(pend) return; pend=1; requestAnimationFrame(function(){ pend=0; try{ gear(); dash(); }catch(e){} }); }
  new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var t=ms[i].target; if(t.closest&&t.closest('.kzst,.kzme-tx,.kzme-strip,.kzme-cog')) continue; tick(); return; } }).observe(document.documentElement,{childList:true,subtree:true});
  tick(); document.addEventListener('DOMContentLoaded',tick); window.addEventListener('pageshow',tick);
})();}catch(kzme1Err){setTimeout(function(){throw kzme1Err},0)}

/* ==== kzdash-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: the dashboard tiles (Progress, Goals, Journal, Achievements) were too big. Hevy-style compact tiles:
  // icon + label on one 56px row. Status lines are hidden; the Journal tile keeps a small orange dot while today's question waits.
  var Q=''; for(var i=0;i<320;i++) Q+=':not(#Q)';
  var M='html body #kz-me'+Q, F='var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css=
    M+' .kzhv-grid{gap:10px!important}'+
    'html body'+Q+' .kzmn{z-index:200!important}'+   // above the Settings page (z 60)
    M+' .kz-set-card{display:none!important}'+   // Dec 6 · the old profile card (photo + name) showed at the bottom of Me after editing the name
    M+' .kzhv-hg.wk i.fut{background:transparent!important;box-shadow:inset 0 0 0 1.5px #2C2C2E!important}'+   // Dec 6 · 1W on a Sunday showed one lone square: the rest of the week is drawn as empty outlines
    M+' .kzhv-tile{min-height:0!important;height:56px!important;padding:0 14px!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:11px!important;background:#1C1C1E!important;border-radius:14px!important;border:0!important;box-shadow:none!important;outline:0!important}'+
    M+' .kzhv-tile:active{background:#2C2C2E!important}'+
    M+' .kzhv-tile svg{stroke:#fff!important;width:21px!important;height:21px!important;flex:none!important}'+
    M+' .kzhv-tile .kzme-tx{flex-direction:row!important;align-items:center!important;gap:8px!important;flex:1 1 auto!important;min-width:0!important}'+
    M+' .kzhv-tile .kzme-tx b{font:600 15.5px/1.2 '+F+'!important;color:#fff!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;letter-spacing:-.2px}'+
    M+' .kzhv-tile .kzme-tx small{display:none!important}'+
    M+' .kzhv-tile .kzme-tx small.hot{display:block!important;flex:none!important;width:7px!important;height:7px!important;border-radius:50%!important;background:#EBBC46!important;font-size:0!important;color:transparent!important;overflow:hidden!important;margin-left:auto!important}';
  var st=document.createElement('style'); st.id='kzdash-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzfeed-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder picked feed mockup 1 (no "Your writing" heading): under the Dashboard, your notes and nightly reflections,
  // newest first, 5 at a time. "Show more" adds 6, "Open Journal" goes to the Journal. Private (locked) notes never show.
  // Live: a new note or reflection re-draws the list straight away.
  var K=window.KZ; if(!K) return;
  var Q=''; for(var i=0;i<320;i++) Q+=':not(#Q)';
  var M='html body #kz-me'+Q+' .kzfd', F='var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var shown=5, kind='all';   // Dec 6 (later) · the founder: heading "Your writing" back, with All / Notes / Reflections from mockup 3
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';';});};
  var FACE={1:'😞',2:'😕',3:'😐',4:'🙂',5:'😄'};
  var PEN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  function pad(n){return (n<10?'0':'')+n;}
  function dkey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function when(d,withTime){
    var t=K.today?K.today():new Date(), tk=dkey(t), y=new Date(t); y.setDate(y.getDate()-1);
    var k=dkey(d), lab;
    if(k===tk) lab='Today'; else if(k===dkey(y)) lab='Yesterday';
    else lab=d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+(d.getFullYear()!==t.getFullYear()?', '+d.getFullYear():'');
    if(withTime) lab+=' · '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
    return lab;
  }
  function pathName(id){ var p=(K.PATHS||[]).filter(function(x){return x&&x.id===id;})[0]; return p?p.name:''; }
  function items(){
    var out=[];
    var notes=[]; try{ notes=K.get('notes',[])||[]; }catch(e){}
    if(Array.isArray(notes)) notes.forEach(function(n){
      if(!n||!n.id||typeof n.txt!=='string'||!n.txt.trim()||n.locked||n.priv) return;
      var d=new Date(n.t||n.u||0); if(isNaN(d)) return;
      out.push({k:'n',id:n.id,d:d,txt:n.txt,ti:n.title||'',path:pathName(n.path)});
    });
    var j=K.get('journal',{})||{}, mood=K.get('mood',{})||{};
    Object.keys(j).forEach(function(dk){
      var txt=String(j[dk]||'').trim(); if(!txt||!/^\d{4}-\d\d-\d\d$/.test(dk)) return;
      var q=''; try{ q=K.tonightQ?K.tonightQ(dk):''; }catch(e){}
      out.push({k:'r',dk:dk,d:new Date(dk+'T20:00:00'),txt:txt,q:q||'',m:mood[dk]||0});
    });
    // Dec 14 · habit and goal journal entries (Journal › Growth) show here too, so the snapshot is never empty while the journal has words
    try{ var gn=K.get('gnotes',{})||{}, gl=K.get('goals',[])||[]; Object.keys(gn).forEach(function(gid){ var g=gl.filter(function(x){return x&&x.id===gid;})[0]; if(!g||g.archived) return; var m=gn[gid]||{}; Object.keys(m).forEach(function(dk){ var txt=String(m[dk]||'').trim(); if(!txt||!/^\d{4}-\d\d-\d\d$/.test(dk)) return; out.push({k:'g',id:gid,d:new Date(dk+'T19:00:00'),txt:txt,ti:g.title||g.name||''}); }); }); }catch(e){}
    // Dec 14 b · the founder: quote reviews (your stars and take on the quote of the day) show here too
    try{ var rt=K.get('rate',{})||{}, th=K.get('thought',{})||{}, QD={}; ((window.KZQ&&window.KZQ.all)||[]).forEach(function(q){ QD[q.d]=q; });
      Object.keys(Object.assign({},rt,th)).forEach(function(dk){ if(!/^\d{4}-\d\d-\d\d$/.test(dk)||!(rt[dk]||th[dk])) return; var q=QD[dk]; out.push({k:'q',dk:dk,d:new Date(dk+'T12:00:00'),txt:String(th[dk]||'').trim(),qt:q?q.q:'',qa:q?q.a:'',st:+rt[dk]||0}); }); }catch(e){}
    if(kind!=='all') out=out.filter(function(x){return x.k===kind;});
    return out.sort(function(a,b){return b.d-a.d;});
  }
  function html(){
    var L=items(), head='<h2 class="kzfd-h">Your writing</h2><div class="kzfd-seg" role="group" aria-label="Show">'+[['all','All'],['n','Notes'],['g','Growth'],['r','Reflections'],['q','Quotes']].map(function(c){return '<button type="button" data-fd-kind="'+c[0]+'" class="'+(kind===c[0]?'on':'')+'" aria-pressed="'+(kind===c[0])+'">'+c[1]+'</button>';}).join('')+'</div>';
    if(!L.length) return '<div class="kzfd kzfd-empty">'+head+'<p>'+({n:'No notes yet.',g:'No habit journal entries yet.',r:'No reflections yet.',q:'No quote reviews yet.'}[kind]||'Your notes, reflections and quote reviews will show up here.')+'</p><a class="kzfd-go" href="/pages/journal">Open Journal →</a></div>';
    var h='<div class="kzfd">'+head;
    L.slice(0,shown).forEach(function(x){
      if(x.k==='q'){ var stars=''; for(var si=1;si<=5;si++) stars+=si<=x.st?'★':'☆'; h+='<a class="kzfd-it" href="/pages/journal#quotes"><span class="kzfd-hd"><span class="kzfd-tt"><b>Quote'+(x.st?' <span class="kzfd-stars">'+stars+'</span>':'')+'</b><small>'+esc(when(x.d,false))+'</small></span></span><span class="kzfd-tx">'+(x.qt?'<i>“'+esc(x.qt)+'”</i>'+(x.txt?'<br>':''):'')+esc(x.txt.length>200?x.txt.slice(0,200)+'…':x.txt)+'</span></a>'; return; }
      if(x.k==='g'){ h+='<a class="kzfd-it" href="/pages/goal?id='+encodeURIComponent(x.id)+'"><span class="kzfd-hd"><span class="kzfd-tt"><b>'+esc(x.ti||'Habit journal')+'</b><small>'+esc(when(x.d,false))+'</small></span></span><span class="kzfd-tx">'+esc(x.txt.length>220?x.txt.slice(0,220)+'…':x.txt)+'</span></a>'; return; }
      if(x.k==='n') h+='<button type="button" class="kzfd-it" data-fd-note="'+esc(x.id)+'"><span class="kzfd-hd"><span class="kzfd-tt"><b>Note</b><small>'+esc(when(x.d,true))+'</small></span>'+(x.path?'<span class="kzfd-chip">'+esc(x.path)+'</span>':'')+'</span>'+(x.ti?'<span class="kzfd-ti">'+esc(x.ti)+'</span>':'')+'<span class="kzfd-tx">'+esc(x.txt)+'</span></button>';
      else h+='<a class="kzfd-it" href="/pages/journal#answers"><span class="kzfd-hd"><span class="kzfd-tt"><b>Reflection'+(x.m&&FACE[x.m]?' <span class="kzfd-face">'+FACE[x.m]+'</span>':'')+'</b><small>'+esc(when(x.d,false))+'</small></span></span>'+(x.q?'<span class="kzfd-q">'+esc(x.q)+'</span>':'')+'<span class="kzfd-tx">'+esc(x.txt)+'</span></a>';
    });
    if(L.length>shown) h+='<button type="button" class="kzfd-more" data-fd-more="1">Show more</button>';
    return h+'<a class="kzfd-go" href="/pages/journal">Open Journal →</a></div>';
  }
  window.__kzFeedHtml=html;
  function redraw(){ var el=document.querySelector('#kz-me .kzfd'); if(!el) return; var t=document.createElement('div'); t.innerHTML=html(); var n=t.firstChild; if(el.outerHTML!==n.outerHTML) el.replaceWith(n); }
  document.addEventListener('click',function(e){
    var kb=e.target.closest&&e.target.closest('#kz-me [data-fd-kind]'); if(kb){ e.preventDefault(); kind=kb.getAttribute('data-fd-kind'); shown=5; redraw(); return; }
    var m=e.target.closest&&e.target.closest('#kz-me [data-fd-more]'); if(m){ e.preventDefault(); shown+=6; redraw(); return; }
    var n=e.target.closest&&e.target.closest('#kz-me [data-fd-note]'); if(n){ e.preventDefault(); try{ if(K.openNote) K.openNote(n.getAttribute('data-fd-note')); else location.href='/pages/journal'; }catch(er){} }
  },true);
  ['kz:notes','kz:tonight','kz:data'].forEach(function(ev){ document.addEventListener(ev,function(){ setTimeout(redraw,0); }); });
  window.addEventListener('storage',redraw); window.addEventListener('pageshow',redraw);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) redraw(); });
  var css=
    M+'{margin:26px 0 0;display:block}'+
    M+' .kzfd-h{font:700 20px/1.2 '+F+';color:#fff;margin:0 0 12px;padding:0}'+
    M+' .kzfd-seg{display:flex;gap:8px;margin:0 -20px 4px;padding:0 20px;overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;-webkit-overflow-scrolling:touch}.kzfd-seg::-webkit-scrollbar{display:none}.kzfd-seg>button{flex:0 0 auto}.kzfd-stars{color:#F2C14E;font-size:.85em;letter-spacing:1px;margin-left:4px}'+
    M+' .kzfd-seg button{border:0;padding:7px 13px;border-radius:16px;background:#1C1C1E;color:#fff;font:600 13.5px/1 '+F+';-webkit-tap-highlight-color:transparent}'+
    M+' .kzfd-seg button.on{background:#fff;color:#000}'+
    M+' .kzfd-ti{display:block;font:700 16px/1.3 '+F+';color:#fff;margin-bottom:3px}'+
    M+' .kzfd-it{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #1C1C1E;padding:15px 0;color:#fff;text-decoration:none;font-family:'+F+';-webkit-tap-highlight-color:transparent;border-radius:0}'+
    M+' .kzfd-it:active{opacity:.6}'+
    M+' .kzfd-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}'+
    M+' .kzfd-ic{width:34px;height:34px;border-radius:50%;background:#1C1C1E;display:flex;align-items:center;justify-content:center;flex:none}'+
    M+' .kzfd-ic svg{width:17px;height:17px;stroke:#fff;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'+
    M+' .kzfd-tt{display:flex;flex-direction:column;gap:2px;min-width:0}'+
    M+' .kzfd-tt b{font:600 14px/1.2 '+F+';color:#fff}'+
    M+' .kzfd-tt small{font:500 12px/1.2 '+F+';color:#8E8E93}'+
    M+' .kzfd-face{font-size:14px}'+
    M+' .kzfd-chip{margin-left:auto;flex:none;font:600 11px/1 '+F+';color:#8E8E93;background:#1C1C1E;border-radius:10px;padding:5px 8px}'+
    M+' .kzfd-q{display:block;font:600 13px/1.35 '+F+';color:#8E8E93;margin-bottom:4px}'+
    M+' .kzfd-tx{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font:400 15px/1.45 '+F+';color:#E5E5EA;white-space:pre-line;word-break:break-word}'+
    M+' .kzfd-more{display:block;width:100%;background:none;border:0;padding:16px 0 12px;font:600 15px/1 '+F+';color:#8E8E93;text-align:center}'+
    M+' .kzfd-go{display:flex;align-items:center;justify-content:center;height:50px;border-radius:25px;background:#1C1C1E;color:#fff;font:600 15px/1 '+F+';text-decoration:none;margin-top:4px}'+
    M+' .kzfd-go:active{background:#2C2C2E}'+
    'html body #kz-me'+Q+' .kzfd.kzfd-empty p{font:400 14px/1.4 '+F+';color:#8E8E93;margin:4px 0 12px}';
  var st=document.createElement('style'); st.id='kzfeed-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
  setTimeout(redraw,0);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzbiox-1207.js ==== */
;try{(function(){
/* Dec 7 · the founder: a title above the bio on Me, and tapping the cut-off text (the …) opens it all the way. */
  var Q=''; for(var i=0;i<400;i++) Q+=':not(#Q)'; var M='html body'+Q, F='var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var st=document.createElement('style'); st.id='kzbiox-css';
  st.textContent=M+' .kzbio-h{display:block;font:700 11px/1.2 '+F+';letter-spacing:.08em;text-transform:uppercase;color:#EBC055;margin:4px 0 4px}'+
    M+' .kzbio.empty .kzbio-h{display:none}'+
    M+' .kzbio{cursor:pointer;-webkit-tap-highlight-color:transparent}'+
    M+' .kzbio.x .kzbio-t{display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important;color:#EBEBF5!important}';
  (document.head||document.documentElement).appendChild(st);
})();}catch(kzbioxErr){setTimeout(function(){throw kzbioxErr},0)}


/* ==== kzreselect-1207.js ==== */
;try{(function(){
/* Dec 7 · the founder: "if you click into something like settings then hit Me again it brings you back to the main Me page".
   The native tab bar calls KZtabReselect when you tap the tab you're already on; returns true if it closed something. */
  window.KZtabReselect=function(){
    var did=false;
    [].forEach.call(document.querySelectorAll('.kzbio-sh [data-x="c"]'),function(b){ b.click(); did=true; });   // bio editor: Cancel
    if(window.KZcloseSettings&&window.KZcloseSettings()) did=true;
    if(did){ try{ window.scrollTo(0,0); }catch(e){} }
    return did;
  };
})();}catch(kzrsErr){setTimeout(function(){throw kzrsErr},0)}


/* ==== kzmechart-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder picked option B for the Me page: one slim strip (Days showed up · Day streak · Kaizen 66) and one
  // glowing chart card with W / M / 6M / 1Y and All / Habits / Goals / To-dos. Bars: a day each (W, M), a week each (6M),
  // a month each (1Y). Best bar lit orange, the current one outlined, future ones faint. Replaces the 4 tiles, the
  // chips and the square heatmap (hidden, not deleted). Streak = days in a row with at least one check-off, the same
  // rule as Today's "This week" card.
  if (window.__kzmechart) return; window.__kzmechart = 1;
  var K = window.KZ; if (!K) return;
  var pad = function (n) { return ('0' + n).slice(-2); }, key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var MON = ['January','February','March','April','May','June','July','August','September','October','November','December'], MS = MON.map(function (m) { return m.slice(0, 3); });
  var DN = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var css = [
    'html body' + Q + ' .kzhv > .kzme-strip, html body' + Q + ' .kzhv > .kzhv-chh, html body' + Q + ' .kzhv > .kzhv-hm{display:none!important}',
    '.kzmc-strip{display:none!important}',   // Dec 8 b · the founder: strip removed (streak and Kaizen 66 live on Today)
    '.kzmc-strip-old{display:flex;margin:14px 0 0;border-radius:18px;background:#141416;border:1px solid #232326;padding:16px}',
    '.kzmc-strip div{flex:1;min-width:0}.kzmc-strip div+div{border-left:1px solid #26262a;padding-left:14px}',
    '.kzmc-strip b{display:block;font:800 26px/1.1 var(--kz-sans);letter-spacing:-.02em;color:#fff}.kzmc-strip b small{font-size:13px;color:#8E8E93;font-weight:600}.kzmc-strip span{font:400 12px/1.3 var(--kz-sans);color:#8E8E93}.kzmc-strip .o b{color:#EBC055}',
    '.kzmc{margin:16px 0 0;border-radius:18px;padding:16px;background:radial-gradient(120% 140% at 0% 0%, rgba(235,192,85,.28) 0%, rgba(235,192,85,.06) 45%, #141416 75%);border:1px solid rgba(235,192,85,.25)}',
    '.kzmc-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px}',
    '.kzmc-hd > div:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kzmc-hd b{font:700 17px var(--kz-sans);color:#fff}.kzmc-hd em{font:600 12px var(--kz-sans);font-style:normal;color:#8E8E93;margin-left:4px}',
    '.kzmc-seg{display:flex;flex:0 0 auto;background:#1C1C1E;border-radius:10px;padding:3px;gap:2px}',
    '.kzmc-seg button{border:0;background:none;font:600 13px var(--kz-sans);color:#8E8E93;padding:6px 10px;border-radius:8px;-webkit-tap-highlight-color:transparent}.kzmc-seg button.on{background:#3A3A3C;color:#fff}',
    '.kzmc-ch{display:flex;gap:8px;flex-wrap:wrap}.kzmc-ch button{border:0;font:600 13px var(--kz-sans);color:#8E8E93;padding:6px 12px;border-radius:999px;background:#1C1C1E;-webkit-tap-highlight-color:transparent}.kzmc-ch button.on{background:#fff;color:#000}',
    '.kzmc-bars{display:flex;align-items:flex-end;height:130px;margin-top:16px;padding-bottom:22px;position:relative}',
    '.kzmc-bars i{flex:1;display:block;border-radius:4px 4px 2px 2px;background:#2A2A2E;position:relative;transform-origin:bottom;animation:kzmcG .5s cubic-bezier(.2,.9,.3,1) both}',
    '@keyframes kzmcG{from{transform:scaleY(0)}}',
    '.kzmc-bars i.hi{background:linear-gradient(0deg,#FFD64A 0%,#FFA82E 55%,#FF6A30 100%);box-shadow:0 0 14px rgba(255,150,46,.55),0 0 28px rgba(255,112,48,.28)}',   /* Dec 13 · the founder: neon sunset, yellow at the bottom into orange */
    '.kzmc-bars i.td{background:#3A3A3C;box-shadow:inset 0 0 0 1.5px #fff}',
    '.kzmc-bars i.fut{background:#1f1f22;height:4px!important;border-radius:2px;animation:none}',
    '.kzmc-bars i span{position:absolute;bottom:-20px;left:-12px;right:-12px;text-align:center;font:400 11px var(--kz-sans);font-style:normal;color:#8E8E93;white-space:nowrap}',
    '.kzmc-sum{display:flex;gap:8px;margin-top:12px}.kzmc-sum span{flex:1;min-width:0;background:rgba(0,0,0,.25);border-radius:12px;padding:9px 10px;font:400 12px/1.3 var(--kz-sans);color:#8E8E93}.kzmc-sum b{display:block;color:#fff;font:600 16px/1.25 var(--kz-sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzmechart-1208'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var R = K.get('meRange', 'W'); if (['W','M','6M','1Y'].indexOf(R) < 0) R = 'W';
  var F = K.get('meKind', 'all'); if (['all','hab','goal','todo'].indexOf(F) < 0) F = 'all';
  function count(k, f) {
    var done = K.get('done', {}) || {}, gs = (K.goals ? K.goals() : []) || [], n = 0;
    if (f !== 'todo') gs.forEach(function (g) { var isHab = g.kind === 'daily'; if (f === 'hab' && !isHab) return; if (f === 'goal' && isHab) return; if ((done[g.id] || {})[k]) n++; });
    if (f === 'all' || f === 'todo') {
      // Dec 8 · the founder: To-dos showed 0. Daily to-dos (Shower, Breakfast…) live in Plan's per-day list (kz_plans),
      // one-offs in kz_todos. Count both, once each (same text on the same day = one).
      var seen = {};
      try { (K.todosDoneOn ? K.todosDoneOn(k) : []).forEach(function (t) { seen[String(t.txt || t.id).trim().toLowerCase()] = 1; }); } catch (e) {}
      try { var pl = (K.plans ? K.plans() : K.get('plans', {}) || {})[k]; (pl && pl.items || []).forEach(function (it) { if (it.done) seen[String(it.txt || it.t || it.name || it.id).trim().toLowerCase()] = 1; }); } catch (e) {}
      n += Object.keys(seen).length;
    }
    return n;
  }
  function streak() { var t = K.today ? K.today() : new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate()), n = 0; if (!count(key(d), 'all')) d.setDate(d.getDate() - 1); while (n < 9999 && count(key(d), 'all')) { n++; d.setDate(d.getDate() - 1); } return n; }
  function k66() { try { var s = K.k66.state(), r = s && s.run; if (!r) return null; var c = +r.covered || 0, today = key(K.today ? K.today() : new Date()); return Math.min(66, c + ((r.log || {})[today] ? 0 : 1)); } catch (e) { return null; } }
  function series() {
    var t = K.today ? K.today() : new Date(), T = new Date(t.getFullYear(), t.getMonth(), t.getDate()), tk = key(T), B = [], title = '', sub = '', sum = [];
    if (R === 'W' || R === 'M') {
      var start = R === 'W' ? new Date(T.getFullYear(), T.getMonth(), T.getDate() - ((T.getDay() + 6) % 7)) : new Date(T.getFullYear(), T.getMonth(), 1);
      var n = R === 'W' ? 7 : new Date(T.getFullYear(), T.getMonth() + 1, 0).getDate();
      for (var i = 0; i < n; i++) { var d = new Date(start); d.setDate(start.getDate() + i); var k = key(d); B.push({ v: k > tk ? null : count(k, F), cur: k === tk, lab: R === 'W' ? 'MTWTFSS'[i] : ([0, 7, 14, 21].indexOf(i) > -1 || i === n - 1 ? String(i + 1) : ''), name: R === 'W' ? DN[d.getDay()] : MS[d.getMonth()] + ' ' + d.getDate() }); }
      var past = B.filter(function (b) { return b.v != null; }), shown = past.filter(function (b) { return b.v > 0; }).length;
      sub = R === 'W' ? 'this week' : 'in ' + MON[T.getMonth()];
      sum.push('<b>' + shown + ' of ' + past.length + '</b>days showed up');
    } else if (R === '6M') {
      var mon0 = new Date(T.getFullYear(), T.getMonth(), T.getDate() - ((T.getDay() + 6) % 7)), lastM = -1;
      for (var w = 25; w >= 0; w--) { var ws = new Date(mon0); ws.setDate(mon0.getDate() - 7 * w); var v = 0, any = false; for (var j = 0; j < 7; j++) { var d2 = new Date(ws); d2.setDate(ws.getDate() + j); var k2 = key(d2); if (k2 > tk) break; any = true; v += count(k2, F); }
        var lab = ws.getMonth() !== lastM ? MS[ws.getMonth()] : ''; lastM = ws.getMonth(); B.push({ v: any ? v : null, cur: w === 0, lab: lab, name: 'Week of ' + MS[ws.getMonth()] + ' ' + ws.getDate() }); }
      sub = '6 months';
      var act = B.filter(function (b) { return b.v; }); sum.push('<b>' + (act.length ? Math.round(act.reduce(function (a, b) { return a + b.v; }, 0) / act.length) : 0) + ' / wk</b>average');
    } else {
      for (var m = 0; m < 12; m++) { var v2 = 0, any2 = false, dm = new Date(T.getFullYear(), m + 1, 0).getDate(); for (var dd = 1; dd <= dm; dd++) { var k3 = T.getFullYear() + '-' + pad(m + 1) + '-' + pad(dd); if (k3 > tk) break; any2 = true; v2 += count(k3, F); }
        B.push({ v: any2 ? v2 : null, cur: m === T.getMonth(), lab: MON[m][0], name: MON[m] }); }
      sub = 'in ' + T.getFullYear();
      var first = B.findIndex(function (b) { return b.v; }); sum.push(first > -1 ? '<b>Since ' + MS[first] + '</b>you started' : '<b>Just starting</b>this year');
    }
    var tot = B.reduce(function (a, b) { return a + (b.v || 0); }, 0); title = tot + ' done';
    var bi = -1, bv = 0; B.forEach(function (b, i) { if (b.v > bv) { bv = b.v; bi = i; } });
    var unit = R === 'W' || R === 'M' ? 'day' : R === '6M' ? 'week' : 'month';
    sum.push(bi > -1 ? '<b>' + B[bi].name + '</b>best ' + unit + ' · ' + bv : '<b>Nothing yet</b>check something off');
    return { B: B, title: title, sub: sub, sum: sum, bi: bi, max: Math.max(1, bv) };
  }
  function html() {
    var S = series(), gap = R === '1Y' ? 8 : R === 'W' ? 10 : 3;
    var bars = S.B.map(function (b, i) { var cls = b.v == null ? 'fut' : (i === S.bi ? 'hi' : '') + (b.cur && i !== S.bi ? ' td' : ''); var h = b.v == null ? 0 : Math.max(4, Math.round(100 * b.v / S.max)); return '<i class="' + cls + '" style="height:' + h + '%;animation-delay:' + (i * (R === 'M' || R === '6M' ? 12 : 35)) + 'ms">' + (b.lab ? '<span>' + b.lab + '</span>' : '') + '</i>'; }).join('');
    var seg = ['W','M','6M','1Y'].map(function (r) { return '<button type="button" data-mcr="' + r + '" class="' + (r === R ? 'on' : '') + '" aria-pressed="' + (r === R) + '">' + r + '</button>'; }).join('');
    var ch = [['all','All'],['hab','Habits'],['goal','Goals'],['todo','To-dos']].map(function (c) { return '<button type="button" data-mck="' + c[0] + '" class="' + (c[0] === F ? 'on' : '') + '" aria-pressed="' + (c[0] === F) + '">' + c[1] + '</button>'; }).join('');
    return '<div class="kzmc-hd"><div><b>' + S.title + '</b><em>' + S.sub + '</em></div><div class="kzmc-seg" role="group" aria-label="Range">' + seg + '</div></div><div class="kzmc-ch" role="group" aria-label="Show">' + ch + '</div>' +
      '<div class="kzmc-bars" style="gap:' + gap + 'px" aria-hidden="true">' + bars + '</div><div class="kzmc-sum"><span>' + S.sum[0] + '</span><span>' + S.sum[1] + '</span></div>';
  }
  function stripHtml() {
    var old = document.querySelector('.kzhv > .kzme-strip b'), days = old ? (old.textContent || '').trim() : '0', k = k66();
    return '<div><b>' + days + '</b><span>Days showed up</span></div><div class="o"><b>' + streak() + '</b><span>Day streak</span></div>' + (k ? '<div><b>' + k + '<small>/66</small></b><span>Kaizen 66</span></div>' : '<div><b>–</b><span>Kaizen 66</span></div>');
  }
  var sig = '';
  function sync(force) {
    var hv = document.querySelector('.kzhv'), anchor = hv && (hv.querySelector(':scope > .kzbio') || hv.querySelector(':scope > .kzme-strip')); if (!hv || !anchor) return;
    var strip = hv.querySelector(':scope > .kzmc-strip'), card = hv.querySelector(':scope > .kzmc');
    if (!strip) { strip = document.createElement('div'); strip.className = 'kzmc-strip'; }
    if (!card) { card = document.createElement('div'); card.className = 'kzmc'; }
    // place once; moving nodes restarts their animations, and other modules re-render around them
    if (strip.parentNode !== hv) anchor.parentNode.insertBefore(strip, anchor.nextSibling);
    if (card.parentNode !== hv) strip.parentNode.insertBefore(card, strip.nextSibling);
    var s1 = stripHtml(), s2 = R + F + JSON.stringify(series().B.map(function (b) { return b.v; }));
    if (force || strip.__s !== s1) { strip.__s = s1; strip.innerHTML = s1; }
    if (force || card.__s !== s2) { card.__s = s2; card.innerHTML = html(); }
  }
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('[data-mcr]'), c = e.target.closest && e.target.closest('[data-mck]'); if (!r && !c) return;
    e.preventDefault(); e.stopPropagation();
    if (r) { R = r.getAttribute('data-mcr'); K.set('meRange', R); } else { F = c.getAttribute('data-mck'); K.set('meKind', F); }
    sync(true); try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
  }, true);
  var q = 0; new MutationObserver(function () { if (q) return; q = 1; setTimeout(function () { q = 0; sync(false); }, 120); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('kz:changed', function () { sync(false); });
  // Dec 14 c · the founder: the two boxes under the chart are gone. Press a bar that has check-offs and the title shows that
  // bar (that day, that week, that month); slide your finger across to move between bars. Let go and it goes back.
  (function () {
    var cs = document.createElement('style');
    cs.textContent = 'html body' + Q + ' .kzmc .kzmc-sum{display:none!important}' +
      'html body' + Q + ' .kzmc-bars{touch-action:pan-y;-webkit-user-select:none;user-select:none}' +
      'html body' + Q + ' .kzmc-bars i{transition:opacity .18s ease,filter .18s ease}' +
      'html body' + Q + ' .kzmc.kzmc-scrub .kzmc-bars i:not(.kzmc-on){opacity:.35}' +
      'html body' + Q + ' .kzmc.kzmc-scrub .kzmc-bars i.kzmc-on{filter:brightness(1.25)}' +
      'html body' + Q + ' .kzmc-hd b,html body' + Q + ' .kzmc-hd em{transition:opacity .12s}';
    (document.head || document.documentElement).appendChild(cs);
    var on = false, card = null, B = null, cur = -1, sx = 0, sy = 0, decided = false, keep = null;
    function barAt(x) {
      var bs = card.querySelectorAll('.kzmc-bars > i'); if (!bs.length) return -1;
      var best = -1, bd = 1e9;
      for (var i = 0; i < bs.length; i++) { var r = bs[i].getBoundingClientRect(), c = r.left + r.width / 2, d = Math.abs(x - c); if (d < bd) { bd = d; best = i; } }
      return best;
    }
    function label(b) {
      var n = String(b.name || '');
      if (R === 'W' || R === 'M') return 'on ' + n;
      if (R === '6M') return n.replace(/^Week of/, 'week of');
      return 'in ' + n;
    }
    function show(i) {
      if (i < 0 || !B || !B[i] || !B[i].v) return;   // only bars with check-offs
      if (i === cur) return; cur = i;
      var bs = card.querySelectorAll('.kzmc-bars > i'); for (var j = 0; j < bs.length; j++) bs[j].classList.toggle('kzmc-on', j === i);
      var hb = card.querySelector('.kzmc-hd b'), he = card.querySelector('.kzmc-hd em');
      if (hb) hb.textContent = B[i].v + ' done'; if (he) he.textContent = label(B[i]);
      card.classList.add('kzmc-scrub');
      try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
    }
    function end() {
      if (!on) return; on = false;
      if (card) {
        card.classList.remove('kzmc-scrub');
        [].forEach.call(card.querySelectorAll('.kzmc-bars > i.kzmc-on'), function (x) { x.classList.remove('kzmc-on'); });
        var hb = card.querySelector('.kzmc-hd b'), he = card.querySelector('.kzmc-hd em');
        if (keep && hb && he) { hb.textContent = keep[0]; he.textContent = keep[1]; }
      }
      cur = -1; card = null; B = null; keep = null;
    }
    document.addEventListener('touchstart', function (e) {
      var bars = e.target.closest && e.target.closest('.kzmc-bars'); if (!bars) return;
      card = bars.closest('.kzmc'); if (!card) return;
      var t = e.touches[0]; sx = t.clientX; sy = t.clientY; decided = false; on = true; cur = -1;
      B = series().B;
      var hb = card.querySelector('.kzmc-hd b'), he = card.querySelector('.kzmc-hd em'); keep = [hb ? hb.textContent : '', he ? he.textContent : ''];
      show(barAt(sx));
    }, { passive: true, capture: true });
    document.addEventListener('touchmove', function (e) {
      if (!on) return; var t = e.touches[0];
      if (!decided) {
        var dx = Math.abs(t.clientX - sx), dy = Math.abs(t.clientY - sy);
        if (dx < 6 && dy < 6) return;
        decided = true; if (dy > dx) { end(); return; }   // a scroll up or down: let the page scroll
      }
      if (e.cancelable) e.preventDefault();
      show(barAt(t.clientX));
    }, { passive: false, capture: true });
    ['touchend', 'touchcancel'].forEach(function (ev) { document.addEventListener(ev, end, { passive: true, capture: true }); });
    // mouse (for testing in a browser)
    document.addEventListener('mousedown', function (e) { var bars = e.target.closest && e.target.closest('.kzmc-bars'); if (!bars) return; card = bars.closest('.kzmc'); on = true; decided = true; B = series().B; var hb = card.querySelector('.kzmc-hd b'), he = card.querySelector('.kzmc-hd em'); keep = [hb.textContent, he.textContent]; show(barAt(e.clientX)); });
    document.addEventListener('mousemove', function (e) { if (on && card) show(barAt(e.clientX)); });
    document.addEventListener('mouseup', end);
  })();
  sync(true);
})();}catch(kzmcErr){setTimeout(function(){throw kzmcErr},0)}

/* ==== kzbiogap-1208 ==== */ ;try{(function(){function f(){var b=document.querySelector('.kzhv > .kzbio');if(b&&b.style.getPropertyValue('margin-top')!=='20px')b.style.setProperty('margin-top','20px','important');}f();new MutationObserver(f).observe(document.documentElement,{childList:true,subtree:true});})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzdots-1218 ==== Dec 18 · the founder: the Journal and Achievements dots on Me are notification dots. They kept
   popping in and out because two pieces of code each set them. Now one place decides, and the dot is drawn from a
   class on <html>, so a tile that gets redrawn never loses it.
   · Achievements: a dot while you've unlocked something you haven't seen. Tapping the tile clears it.
   · Journal: a dot while today's reflection or today's quote is still waiting for you and you haven't opened
     Journal today. Tapping the tile clears it until tomorrow's new ones. */
;try{(function(){
  var K=window.KZ; if(!K||window.__kzdots) return; window.__kzdots=1;
  if(!/\/me(\.html)?$|\/pages\/me$/.test(location.pathname)) return;
  var H=document.documentElement;
  var Q=''; for(var i=0;i<330;i++) Q+=':not(#Q)';
  var DOT='display:block!important;flex:none!important;width:7px!important;height:7px!important;border-radius:50%!important;background:#EBBC46!important;font-size:0!important;color:transparent!important;overflow:hidden!important;margin-left:auto!important';
  var st=document.createElement('style'); st.id='kzdots-1218';
  st.textContent=
    'html body #kz-me'+Q+' .kzhv-tile .kzme-tx small.hot{display:none!important}'+
    'html.kz-achnew body #kz-me'+Q+' a.kzhv-tile[href*="only=ms"] .kzme-tx small{'+DOT+'}'+
    'html.kz-jrnew body #kz-me'+Q+' a.kzhv-tile[href="/pages/journal"] .kzme-tx small{'+DOT+'}';
  (document.head||H).appendChild(st);
  function tk(){ return K.key(K.today()); }
  function achSig(){ return K.water?K.water.state().medals.length:0; }
  function jrNew(){ var d=tk(); if(K.get('jrseen',null)===d) return false;
    var j=K.get('journal',{})||{}, r=K.get('rate',{})||{};
    return !String(j[d]||'').trim() || !r[d]; }
  function paint(){
    try{ var seen=K.get('medseen',null), sig=achSig(); if(!K.water) return; if(seen==null){ K.set('medseen',sig); seen=sig; } H.classList.toggle('kz-achnew', sig>seen); }catch(e){}
    try{ H.classList.toggle('kz-jrnew', jrNew()); }catch(e){}
  }
  // a tap clears the dot at once, before the page opens
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('#kz-me a.kzhv-tile'); if(!a) return;
    var h=a.getAttribute('href')||'';
    if(/only=ms/.test(h)){ try{ K.set('medseen',achSig()); }catch(x){} H.classList.remove('kz-achnew'); }
    else if(h==='/pages/journal'){ try{ K.set('jrseen',tk()); }catch(x){} H.classList.remove('kz-jrnew'); }
  },true);
  paint();
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) paint(); });
  addEventListener('pageshow',paint); addEventListener('focus',paint);
  setInterval(function(){ if(!document.hidden) paint(); },2000);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzweektile-1218 ==== Dec 18 · the founder: nothing pops up on open, so last week's recap lives on Me as a tile.
   Tapping it switches to Today and opens the recap there. */
;try{(function(){
  return;   // Dec 19 · the founder: the Dashboard is just Journal and Achievements, no Your week tile

  var K=window.KZ; if(!K||window.__kzwt) return; window.__kzwt=1;
  if(!/\/me(\.html)?$|\/pages\/me$/.test(location.pathname)) return;
  var ICON='<svg class="kzr6-ic" viewBox="0 0 32 32" aria-hidden="true" style="width:30px;height:30px;flex:none;fill:none;stroke:#D1D1D6;stroke-width:2.4;stroke-linecap:round;overflow:visible"><path d="M7 25V17M13 25V9M19 25V14M25 25V6"/></svg>';
  function place(){
    var grid=document.querySelector('#kz-me .kzhv-grid'), jr=grid&&grid.querySelector('a.kzhv-tile[href="/pages/journal"]'); if(!grid||!jr) return;
    if(grid.querySelector('a.kzhv-tile[data-kzwt]')) return;
    var a=jr.cloneNode(true); a.setAttribute('href','/'); a.setAttribute('data-kzwt','1'); a.removeAttribute('style');
    var ic=a.querySelector('svg'); if(ic) ic.outerHTML=ICON;
    var b=a.querySelector('.kzme-tx b'), sm=a.querySelector('.kzme-tx small'); if(b) b.textContent='Your week'; if(sm){ sm.textContent='Last week’s recap'; sm.classList.remove('hot'); }
    a.addEventListener('click',function(){ try{ localStorage.setItem('kz_openweek','1'); }catch(e){} },true);
    grid.appendChild(a);
  }
  function start(){ place(); var g=document.getElementById('kz-me'); if(g) new MutationObserver(place).observe(g,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzbiofloat-1219 ==== */ ;try{(function(){
/* Dec 19 · the founder: "Who I'm becoming" floats on the page (no grey card), title included. Three lines under your photo and name,
   ending in "..." when there's more; tap it to read it all. It folds back to three lines when you leave Me (another tab, Settings,
   Journal, Achievements), not when a pop-up like the timer or the quote opens over it. A 3 dot button (no card) opens Edit, which
   lets you type right there, and Delete, which clears it. */
  if (window.__kzbiofloat) return; window.__kzbiofloat = 1;
  var Q = ':not(' + Array(901).join('#Q') + ')', M = 'html body' + Q + ' ', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  function K(){ return window.KZ || window.K; }
  function get(){ try { return String(K().get('bio') || ''); } catch (e) { return ''; } }
  function put(v){ try { K().set('bio', v); } catch (e) {} }
  function post(m){ try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function esc(s){ return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var DOTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
  var B = M + '.kzbio.kzb2';
  var st = document.createElement('style'); st.id = 'kzbiofloat-1219';
  st.textContent =
    B + '{display:block!important;position:relative!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:16px 0 2px!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;cursor:default}' +
    B + '::before,' + B + '::after{display:none!important}' +
    B + ' .kzb2-hd{display:flex;align-items:center;justify-content:space-between;min-height:30px;margin:0 0 4px}' +
    B + ' .kzbio-h{display:block!important;margin:0!important;padding:0!important;font:700 11px/1.2 ' + F + '!important;letter-spacing:.08em!important;text-transform:uppercase!important;color:#EBC055!important}' +
    B + ' .kzbio-e{display:none!important}' +
    B + ' .kzb2-dots{display:flex;align-items:center;justify-content:center;width:36px;height:30px;margin:0 -8px 0 0;padding:0;border:0;background:none!important;box-shadow:none!important;color:#8E8E93;-webkit-tap-highlight-color:transparent}' +
    B + ' .kzb2-dots svg{width:20px;height:20px;fill:currentColor}' +
    B + ' .kzb2-done{border:0;background:none!important;padding:4px 0;font:600 15px/1.2 ' + F + ';color:#EBC055;-webkit-tap-highlight-color:transparent}' +
    B + ' .kzbio-t{display:-webkit-box!important;-webkit-box-orient:vertical!important;-webkit-line-clamp:3!important;overflow:hidden!important;max-height:none!important;margin:0!important;font:400 15px/1.45 ' + F + '!important;color:#EBEBF5!important;white-space:pre-wrap!important;word-wrap:break-word!important;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    B + '.kzb2-x .kzbio-t{display:block!important;-webkit-line-clamp:unset!important;overflow:visible!important}' +
    B + '.empty .kzbio-t{display:block!important;color:#8E8E93!important}' +
    B + '.kzb2-ed .kzbio-t{display:none!important}' +
    B + ' .kzb2-ta{display:block!important;width:100%!important;box-sizing:border-box!important;margin:0!important;padding:0!important;min-height:0!important;border:0!important;border-radius:0!important;outline:none!important;box-shadow:none!important;background:none!important;resize:none;overflow:hidden;font:400 15px/1.45 ' + F + '!important;letter-spacing:normal!important;color:#fff!important;caret-color:#EBC055;-webkit-appearance:none}' +
    B + ' .kzb2-ta::placeholder{color:#636366}' +
    B + ' .kzb2-menu{position:absolute;right:-4px;top:32px;z-index:60;min-width:168px;padding:6px;border-radius:16px;background:rgba(44,44,46,.96);border:1px solid rgba(255,255,255,.08);box-shadow:0 12px 32px rgba(0,0,0,.5);transform-origin:top right;animation:kzb2in .16s ease-out}' +
    '@keyframes kzb2in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}' +
    B + ' .kzb2-menu button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:11px 12px;border:0;border-radius:10px;background:none!important;font:500 16px/1.2 ' + F + ';color:#fff;text-align:left;-webkit-tap-highlight-color:transparent}' +
    B + ' .kzb2-menu button:active{background:rgba(255,255,255,.08)!important}' +
    B + ' .kzb2-menu button.del{color:#FF453A}' +
    B + ' .kzb2-menu svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}';
  (document.head || document.documentElement).appendChild(st);

  var PEN = '<svg viewBox="0 0 24 24"><path d="M15.2 4.3l4.5 4.5L9 19.5 3.6 20.4l.9-5.4z"/></svg>';
  var BIN = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
  function bio(){ return document.querySelector('.kzhv > .kzbio'); }
  function render(b){
    var v = get().trim();
    b.setAttribute('data-v', v); b.setAttribute('data-k2', v); b.classList.add('kzb2'); b.classList.toggle('empty', !v);
    b.classList.remove('kzb2-x', 'kzb2-ed', 'x');
    b.innerHTML = '<div class="kzb2-hd"><span class="kzbio-h">Who I’m becoming</span><button type="button" class="kzb2-dots" aria-label="Who I’m becoming options">' + DOTS + '</button></div>' +
      '<p class="kzbio-t">' + (v ? esc(v) : 'Who do you want to be a year from now? Tap to write it.') + '</p>';
  }
  function ensure(){
    var b = bio(); if (!b) return;
    if (b.classList.contains('kzb2-ed')) return;
    if (b.getAttribute('data-k2') !== get().trim() || !b.querySelector('.kzb2-hd')) render(b);
  }
  function closeMenu(){ var m = document.querySelector('.kzb2-menu'); if (m) m.remove(); }
  function fold(){ var b = bio(); if (b) b.classList.remove('kzb2-x'); closeMenu(); }
  function edit(b){
    closeMenu(); b.classList.remove('kzb2-x'); b.classList.add('kzb2-ed');
    var hd = b.querySelector('.kzb2-hd'), dots = hd.querySelector('.kzb2-dots');
    var done = document.createElement('button'); done.type = 'button'; done.className = 'kzb2-done'; done.textContent = 'Done';
    hd.replaceChild(done, dots);
    var ta = document.createElement('textarea'); ta.className = 'kzb2-ta'; ta.maxLength = 600; ta.rows = 3;
    ta.placeholder = 'A year from now I am...'; ta.value = get();
    b.appendChild(ta);
    function size(){ ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
    size(); ta.addEventListener('input', size);
    post({ type: 'kbHold' });
    try { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
    var saved = false;
    function save(){ if (saved) return; saved = true; put(ta.value.trim().slice(0, 600)); try { navigator.vibrate(8); } catch (e) {} render(b); }
    done.addEventListener('pointerdown', function (e) { e.preventDefault(); });   // keep the keyboard until Done saves
    b._kzb2done = function () { save(); ta.blur(); };
    ta.addEventListener('blur', function () { setTimeout(save, 0); });
  }
  function menu(b){
    if (document.querySelector('.kzb2-menu')) { closeMenu(); return; }
    var m = document.createElement('div'); m.className = 'kzb2-menu'; m.setAttribute('role', 'menu');
    m.innerHTML = '<button type="button" role="menuitem" data-k="e">Edit' + PEN + '</button>' + (b.classList.contains('empty') ? '' : '<button type="button" role="menuitem" class="del" data-k="d">Delete' + BIN + '</button>');
    b.appendChild(m);
  }
  // Capture phase: the older bio module's own tap handling (expand, or open its editor sheet) never runs
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kzhv > .kzbio.kzb2');
    if (!b) { if (!e.target.closest || !e.target.closest('.kzb2-menu')) closeMenu(); return; }
    e.stopPropagation();
    if (b.classList.contains('kzb2-ed')) { if (e.target.closest('.kzb2-done') && b._kzb2done) { e.preventDefault(); b._kzb2done(); } return; }
    var k = e.target.closest('[data-k]');
    if (k) { e.preventDefault(); if (k.getAttribute('data-k') === 'e') edit(b); else { closeMenu(); put(''); render(b); } return; }
    if (e.target.closest('.kzb2-dots')) { e.preventDefault(); menu(b); return; }
    if (e.target.closest('.kzb2-menu')) return;
    closeMenu();
    if (e.target.closest('.kzbio-t')) {
      if (b.classList.contains('empty')) { edit(b); return; }
      var t = b.querySelector('.kzbio-t');
      if (b.classList.contains('kzb2-x')) b.classList.remove('kzb2-x');
      else if (t.scrollHeight > t.clientHeight + 2) b.classList.add('kzb2-x');
    }
  }, true);
  // Leaving Me folds it back: another tab or a pushed page (Journal, Achievements, Your week) hides this page; Settings opens from the cog
  document.addEventListener('visibilitychange', function () { if (document.hidden) fold(); });
  window.addEventListener('pagehide', fold);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.kzme-cog,.kz-hadd,.kzhv-tile,a[href]')) fold(); }, true);
  var q = 0;
  function soon(){ if (!q) q = requestAnimationFrame(function () { q = 0; ensure(); }); }
  function start(){
    ensure();
    var g = document.getElementById('kz-me') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target, bb = t.closest && t.closest('.kzbio'); if (bb && (bb.querySelector('.kzb2-hd') || bb.classList.contains('kzb2-ed'))) continue; soon(); return; } }).observe(g, { childList: true, subtree: true });
    document.addEventListener('kz:changed', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmcempty-1221 ==== */ ;try{(function(){
/* Dec 21 · UX review fix 10: an empty progress chart says what to do next. A brand new profile gets "Complete an activity
   to see your progress" with a View Today button; a filter with nothing in it gets Show all. Weeks that are simply empty
   for someone who has used the app stay as they are. */
  if (window.__kzmcempty) return; window.__kzmcempty = 1;
  var Q = ':not(' + Array(41).join('#Q') + ')', M = 'html body' + Q + ' ', F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var st = document.createElement('style'); st.id = 'kzmcempty-1221';
  st.textContent =
    M + '.kzmc{position:relative}' +
    M + '.kzmc .kzmc-empty{position:absolute;left:16px;right:16px;top:118px;bottom:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;pointer-events:none}' +
    M + '.kzmc .kzmc-empty p{margin:0;max-width:240px;font:500 15px/1.35 ' + F + ';color:rgba(235,235,245,.72)}' +
    M + '.kzmc .kzmc-empty a,' + M + '.kzmc .kzmc-empty button{pointer-events:auto;display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:0 18px;border-radius:19px;border:1px solid rgba(235,192,85,.38);background:linear-gradient(135deg,#352c14,#1c0f07 55%,#141414);font:600 15px/1 ' + F + ';color:#EBC055;text-decoration:none;-webkit-tap-highlight-color:transparent}';
  (document.head || document.documentElement).appendChild(st);
  function K(){ return window.KZ; }
  function ever(){
    var k = K(); if (!k) return true;
    try { if (k.daysShownUp && k.daysShownUp() > 0) return true; } catch (e) {}
    try { if (k.todos && k.todos().some(function (t) { return t.done; })) return true; } catch (e) {}
    return false;
  }
  function paint(){
    var c = document.querySelector('.kzmc'); if (!c) return;
    var b = c.querySelector('.kzmc-hd b'), n = b ? parseInt(b.textContent, 10) || 0 : 0;
    var kind = (c.querySelector('[data-mck].on') || {}).getAttribute ? c.querySelector('[data-mck].on').getAttribute('data-mck') : 'all';
    var want = n > 0 ? '' : !ever() ? 'new' : kind !== 'all' ? 'filter' : '';
    var e = c.querySelector(':scope > .kzmc-empty');
    if (!want) { if (e) e.remove(); return; }
    if (e && e.getAttribute('data-k') === want) return;
    if (!e) { e = document.createElement('div'); e.className = 'kzmc-empty'; c.appendChild(e); }
    e.setAttribute('data-k', want);
    e.innerHTML = want === 'new' ? '<p>Complete an activity to see your progress.</p><a href="/">View Today</a>' : '<p>Nothing here for this stretch yet.</p><button type="button" data-kzmc-all>Show all</button>';
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-kzmc-all]'); if (!b) return; var a = document.querySelector('.kzmc [data-mck="all"]'); if (a) a.click(); }, true);
  var q = 0; function soon(){ if (!q) q = requestAnimationFrame(function () { q = 0; paint(); }); }
  function start(){ paint(); var g = document.getElementById('kz-me') || document.body; new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && ((t.closest('.kzmc') && !t.closest('.kzmc-empty')) || [].some.call(ms[i].addedNodes, function (a) { return a.nodeType === 1 && (a.matches('.kzmc') || a.querySelector('.kzmc')); }))) { soon(); return; } } }).observe(g, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); document.addEventListener('kz:changed', soon); document.addEventListener('visibilitychange', soon); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
