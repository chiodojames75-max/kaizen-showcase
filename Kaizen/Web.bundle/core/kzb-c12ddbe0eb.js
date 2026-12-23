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
/* ==== kzsecdrag-1027.js ==== */
;try {
/* Oct 27 · replaces kzsecdrag-1026l.js: swaps need a clear 24 px past halfway and 240 ms between them (no flip-flop).
   Oct 26 l · Reorder Today's sections (the founder): press and hold a section's title row (Daily habits, Long-term goals, Quit,
   To-dos), then drag. When the lifted section covers half of its neighbour, the neighbour springs into the gap; let go and
   it settles into its slot. The order is saved as kz_secorder and applied with flex `order` (inline, so it wins over the
   default order in kztweak-1026k.css). A goal row's own hold-to-move is untouched: only the title row starts this.
   Styles: kzsecdrag-1026l.css. */
(function () {
  var K = window.KZ; if (!K || window.__kzSecDrag) return; window.__kzSecDrag = 1;
  var KEYS = ['daily', 'long', 'quit', 'todo'], HOLD = 400, SLOP = 8;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  function keyOf(s) { if (s.classList.contains('kz-todosec')) return 'todo'; if (s.classList.contains('kzq-sec')) return 'quit'; var k = s.getAttribute('data-kind'); return k === 'daily' || k === 'long' ? k : null; }
  function box() { return document.querySelector('#kz-today-s1 .kz-tgroups'); }
  function secs() { var b = box(); if (!b) return []; return [].filter.call(b.children, function (s) { return keyOf(s) && !s.classList.contains('kzq-empty') && s.offsetParent !== null; }); }
  function order() { var o = K.get('secorder', null); o = Array.isArray(o) ? o.filter(function (k) { return KEYS.indexOf(k) > -1; }) : []; KEYS.forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); }); return o; }
  function setOrd(s, n) { if (s.style.getPropertyValue('order') !== String(n) || s.style.getPropertyPriority('order') !== 'important') s.style.setProperty('order', String(n), 'important'); }
  function apply() { var b = box(); if (!b) return; var o = order(); [].forEach.call(b.children, function (s) { var k = keyOf(s); if (k) setOrd(s, o.indexOf(k) + 1); }); }
  function haptic() { try { if (navigator.vibrate) navigator.vibrate(6); } catch (e) {} }

  // ---------- the drag ----------
  var d = null, swallow = false;
  function isHead(t) { var h = t.closest && t.closest('#kz-today-s1 .kz-tgroups > section > .kz-tsec-h'); if (!h) return null; if (t.closest('button, a, input, textarea, select, [role="switch"]')) return null; return h; }
  document.addEventListener('pointerdown', function (e) {
    if (d || e.button > 0) return;
    var h = isHead(e.target); if (!h) return; var s = h.parentNode; if (!keyOf(s) || secs().length < 2) return;
    d = { s: s, x0: e.clientX, y0: e.clientY, y: e.clientY, pid: e.pointerId, live: false };
    d.wait = setTimeout(function () { if (d && !d.live) lift(); }, e.pointerType === 'mouse' ? 250 : HOLD);
  });
  function tm(e) { if (!d) return; if (e.touches && e.touches[0]) { d.y = e.touches[0].clientY; if (!d.live && (Math.abs(e.touches[0].clientX - d.x0) > SLOP || Math.abs(d.y - d.y0) > SLOP)) cancel(); } if (d && d.live) e.preventDefault(); }
  document.addEventListener('pointermove', function (e) {
    if (!d || e.pointerId !== d.pid) return; d.y = e.clientY;
    if (!d.live && (Math.abs(e.clientX - d.x0) > SLOP || Math.abs(e.clientY - d.y0) > SLOP)) cancel(); // a scroll, not a hold
  });
  function cancel() { if (!d) return; clearTimeout(d.wait); d = null; /* listener stays (Oct 27) */ }
  function layoutTop(s) { var b = s.offsetParent ? s.offsetParent.getBoundingClientRect().top + scrollY : 0; return b + s.offsetTop; } // where the box sits in the page, without any transform
  function lift() {
    var s = d.s; d.live = true; d.sy0 = scrollY; d.top0 = layoutTop(s);
    s.classList.add('kzsd-lift'); document.body.classList.add('kzsd-on'); haptic();
    try { var sel = getSelection(); if (sel) sel.removeAllRanges(); } catch (e) {}
    loop();
  }
  function follow() {
    var s = d.s, want = d.top0 + (d.y - d.y0) + (scrollY - d.sy0), dy = want - layoutTop(s);
    s.__dy = dy; s.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0) scale(1.02)';
  }
  function swapCheck() {
    var list = secs().sort(function (a, b) { return (+getComputedStyle(a).order) - (+getComputedStyle(b).order); }), i = list.indexOf(d.s); if (i < 0) return;
    // layout boxes (offsetTop ignores the springs still playing on the neighbours, so a swap never flip-flops)
    var top = d.s.offsetTop + (d.s.__dy || 0), bot = top + d.s.offsetHeight, prev = list[i - 1], next = list[i + 1], other = null;
    // Oct 27: hysteresis + a short rest after each swap. Without it a finger resting near the halfway line (every real
    // finger trembles a few px) swapped the sections back and forth every frame: the Quit "flickering and glitching".
    if (Date.now() - (d.lastSwap || 0) < 240) return;
    var M = 24;
    if (prev && top < prev.offsetTop + prev.offsetHeight / 2 - M) other = prev;
    if (!other && next && bot > next.offsetTop + next.offsetHeight / 2 + M) other = next;
    if (!other) return;
    d.lastSwap = Date.now();
    // FLIP: everyone except the lifted box springs from where it was to where it now belongs
    var before = list.map(function (x) { return x === d.s ? 0 : x.getBoundingClientRect().top; });
    var o = list.map(keyOf), a = o.indexOf(keyOf(d.s)), b = o.indexOf(keyOf(other)); o[a] = keyOf(other); o[b] = keyOf(d.s);
    var vis = {}, q2 = o.slice(), merged = []; o.forEach(function (k) { vis[k] = 1; }); // hidden sections keep their places
    order().forEach(function (k) { merged.push(vis[k] ? q2.shift() : k); });
    K.set('secorder', merged); apply(); follow();
    list.forEach(function (x, j) { if (x === d.s) return; var dlt = before[j] - x.getBoundingClientRect().top; if (dlt && x.animate && !reduce) x.animate([{ transform: 'translateY(' + dlt + 'px)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.9,.25,1.08)' }); });
    haptic();
  }
  function loop() {
    if (!d || !d.live) return;
    var edge = 90, vh = innerHeight;
    if (d.y < edge) scrollBy(0, -Math.ceil((edge - d.y) / 5)); else if (d.y > vh - edge) scrollBy(0, Math.ceil((d.y - (vh - edge)) / 5));
    follow(); swapCheck(); requestAnimationFrame(loop);
  }
  function drop(e) {
    if (!d || (e && e.pointerId !== undefined && e.pointerId !== d.pid && e.type !== 'touchend')) return;
    if (e && e.type === 'pointercancel' && d.live) return; // the iPhone sends this mid-hold; touchend finishes the move
    var x = d; d = null; clearTimeout(x.wait); setTimeout(function () { /* listener stays (Oct 27) */ }, 0);
    if (!x.live) return;
    var s = x.s, from = s.__dy || 0; s.__dy = 0; swallow = true; setTimeout(function () { swallow = false; }, 400);
    s.classList.remove('kzsd-lift'); s.classList.add('kzsd-drop'); s.style.transform = '';
    var done = function () { s.classList.remove('kzsd-drop'); document.body.classList.remove('kzsd-on'); };
    if (s.animate && !reduce && Math.abs(from) > .5) { var an = s.animate([{ transform: 'translate3d(0,' + from + 'px,0) scale(1.02)' }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.9,.25,1.05)' }); an.onfinish = an.oncancel = done; } else done();
    haptic(); try { K.track('kz_sections_reordered', { order: order().join(',') }); } catch (er) {}
  }
  // Oct 27: one touchmove listener from page load. Added at pointerdown (old) it could arrive after iOS had already
  // decided the touch was a scroll, so preventDefault was ignored and the page scrolled under the lifted section (jitter).
  document.addEventListener('touchmove', tm, { passive: false });
  document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop); document.addEventListener('touchend', drop, { passive: true });
  document.addEventListener('click', function (e) { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (isHead(e.target)) e.preventDefault(); });

  addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.kz-goal .kz-gbody'); if (b) { var r = b.closest('.kz-goal'); if (r && r.classList.contains('open')) OPENED[r.getAttribute('data-goal')] = 0; } }, true);
  var q = 0; function soon() { if (q || (d && d.live)) return; q = requestAnimationFrame(function () { q = 0; try { apply(); } catch (e) {} }); }
  function boot() { apply(); var b = document.getElementById('kz-today-s1'); if (b) new MutationObserver(soon).observe(b, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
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
/* ==== kzltwork-1030.js ==== */
;try {
/* Oct 30 · the founder: "make it an optional extra. But make it easier to check off so you don't have to expand it. Like 10
   minutes a day, or just that you work towards it."
   Every long-term goal with a roadmap (kzbd isMs) gets a small "Worked on it today" pill right in its row on Today and
   My goals, under the roadmap bar, so it's one tap without unfolding anything. It's optional: it isn't the goal's daily
   check, so it never counts toward the day, the streak, reminders or "missed"; skipping it changes nothing.
   Tapped: gold "✓ Worked on it today" (the days this week are in its VoiceOver label). Tap again to undo.
   Stored on the goal as wk: ['YYYY-MM-DD', …] (newest last, at most 400). Replaces the roadmap's "Today's progress"
   row (kzroadday-1027.js, which used the daily check). Loaded before kzroad-1028.js so its tap never unfolds the row. */
(function () {
  var K = window.KZ; if (!K || K.__kzltwork) return; K.__kzltwork = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = K.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  function tk() { return K.key(K.today()); }
  function goals() { return K.get('goals', []) || []; }
  function goal(id) { return goals().filter(function (g) { return g.id === id; })[0]; }
  function isMs(g) { return !!(g && K.bd && K.bd.isMs && K.bd.isMs(g)); }
  function wk(g) { return Array.isArray(g && g.wk) ? g.wk.filter(function (d) { return typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d); }) : []; }
  function week(g) {   // days worked in the last 7 (today included)
    var from = K.key(K.addDays(K.today(), -6)), t = tk(); return wk(g).filter(function (d) { return d >= from && d <= t; }).length;
  }
  function toggle(id) {
    var t = tk(), on = false, all = goals().map(function (g) {
      if (g.id !== id) return g; var a = wk(g), i = a.indexOf(t);
      if (i >= 0) a.splice(i, 1); else { a.push(t); on = true; }
      g.wk = a.slice(-400); return g;
    });
    K.set('goals', all); return on;
  }
  function paint() {
    q = 0;
    Array.prototype.forEach.call(document.querySelectorAll('.kz-goal[data-goal] > .kz-gbody'), function (body) {
      var row = body.parentNode, id = row.getAttribute('data-goal'), g = goal(id), el = body.querySelector('.kzlw');
      if (!isMs(g)) { if (el) el.remove(); return; }
      var on = wk(g).indexOf(tk()) >= 0, n = week(g), sig = on + '|' + n + '|' + g.name;
      if (!el) { el = document.createElement('button'); el.type = 'button'; el.className = 'kzlw'; body.appendChild(el); }
      if (el.__s === sig) return; el.__s = sig;
      el.classList.toggle('on', on); el.setAttribute('aria-pressed', String(on)); el.setAttribute('data-lw', id);
      el.setAttribute('aria-label', (on ? 'You worked on ' : 'Mark that you worked on ') + g.name + ' today. Optional' + (n ? ', ' + n + ' of the last 7 days' : ''));
      el.innerHTML = '<i>' + TICK + '</i><span>Worked on it today</span>';
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(paint); }
  function hit(e) { return e.target && e.target.closest && e.target.closest('.kzlw[data-lw]'); }
  // keep the row's own handlers (unfold, open, drag, swipe) from seeing taps on the pill
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (n) {
    addEventListener(n, function (e) { if (hit(e)) e.stopPropagation(); }, true);
  });
  addEventListener('click', function (e) {
    var b = hit(e); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var on = toggle(b.getAttribute('data-lw'));
    post({ type: 'haptic', n: on ? 1 : 2 });
    b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop');
    b.__s = ''; paint();
  }, true);
  function boot() {
    paint();
    new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) { var t = l[i].target; if (t.closest && t.closest('.kzlw')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
    ['kz:changed', 'kz:goals', 'kz:step'].forEach(function (n) { document.addEventListener(n, soon); });
    addEventListener('pageshow', soon); document.addEventListener('visibilitychange', soon);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzroad-1028.js ==== */
;try {
/* kzroad-1028.js · Oct 28: replaces kzroad-1027.js (unfold/fold reworked, see below). */
/* Oct 27 · Long-term goal roadmap (the founder: "allow expansion of long-term goals to lay out the road map and check one off in
   the expansion"). Tap a long-term goal on Today / My goals: it unfolds (clipped height, 0.32 s, no springs) into a
   timeline of its milestones (g.ms from kzbd-1025zc). Each milestone has the glass check; tapping it calls K.bd.toggle
   (same as the goal page), the timeline repaints in place and the row's own heading/ring update through kzbd's events.
   Tap the goal again to fold. Goals without milestones show "No roadmap yet" and a pill to the goal page to set one.
   Taps are taken at window capture, so the old fold-to-title and the tap-opens-goal-page behaviours don't also run.
   Styles: kzroad-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kzroad) return; K.__kzroad = 1;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = K.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var openId = null, DUR = 320, EASE = 'cubic-bezier(.25,.1,.25,1)';
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9"/></svg>';
  function goal(id) { return (K.get('goals', []) || []).filter(function (g) { return g.id === id; })[0]; }
  function dt(s) { var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(s || ''); if (!m) return null; return new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : new Date(+m[1], +m[2], 0).getDate()); }
  function fmt(d, wk) { return d.toLocaleDateString('en-US', wk ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }); }
  function today() { var t = K.today ? K.today() : new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function isLong(row) { var g = goal(row.getAttribute('data-goal')); return g && g.kind !== 'daily' && g.kind !== 'quit'; }

  function html(g) {
    var ms = g.ms || [], done = ms.filter(function (m) { return m.d; }).length, t0 = today();
    if (!ms.length) return '<div class="kzrd-empty"><b>No roadmap yet</b><span>Give it a finish date and Kaizen lays out the milestones.</span></div>' +
      '<a class="kzrd-pill gold" href="/pages/goal?id=' + encodeURIComponent(g.id) + '">Set a finish date</a>';
    var nextI = -1; for (var i = 0; i < ms.length; i++) if (!ms[i].d) { nextI = i; break; }
    var by = dt(g.by) || dt(ms[ms.length - 1].by);
    var h = '<div class="kzrd-head"><b>Roadmap</b><span>' + done + ' of ' + ms.length + (by ? ' · finish ' + esc(fmt(by)) : '') + '</span></div>' +
      '<i class="kzrd-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + ms.length + '" aria-valuenow="' + done + '"><i style="width:' + Math.round(done / ms.length * 100) + '%"></i></i><ol class="kzrd-list">';
    ms.forEach(function (m, i) {
      var due = dt(m.by), sub, cls = m.d ? 'done' : i === nextI ? 'next' : '';
      if (m.d) { var dd = dt(m.d); sub = 'Done' + (dd ? ' ' + fmt(dd) : ''); }
      else if (due) {
        var left = Math.round((due - t0) / 864e5);
        sub = left < 0 ? 'Overdue · was due ' + fmt(due) : left === 0 ? 'Due today' : left === 1 ? 'Due tomorrow' : 'Due ' + fmt(due, true) + ' · ' + left + ' days';
        if (left < 0) cls += ' late'; else if (left === 0) cls += ' today';
      } else sub = 'No date';
      h += '<li class="kzrd-m ' + cls + '"><button type="button" class="kzrd-ck" data-rd-ck="' + esc(m.id) + '" aria-pressed="' + (m.d ? 'true' : 'false') + '" aria-label="' + (m.d ? 'Undo: ' : 'Check off: ') + esc(m.t) + '">' + TICK + '</button>' +
        '<span class="kzrd-t"><b>' + esc(m.t) + '</b><em>' + esc(sub) + '</em></span></li>';
    });
    h += '</ol>' + (done === ms.length ? '<p class="kzrd-won">★ Every milestone done</p>' : '') +
      '<a class="kzrd-pill" href="/pages/goal?id=' + encodeURIComponent(g.id) + '">View goal →</a>';
    return h;
  }
  function panelFor(row) { return row.querySelector(':scope > .kzrd'); }
  function build(row) {
    var g = goal(row.getAttribute('data-goal')); if (!g) return null;
    var p = document.createElement('div'); p.className = 'kzrd'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Roadmap for ' + g.name);
    p.innerHTML = html(g); row.appendChild(p); row.classList.add('kzrd-open'); return p;
  }
  // Oct 28 · kzroad-1028.js (replaces kzroad-1027.js; the founder's screen recording): the panel measured its height before
  // kzroadday added the "Today's progress" row (a moment later), so it opened to the wrong height with its content
  // spilling under the next goal, then snapped. Now: the panel starts closed, its full height is measured in the next
  // frame callback (after every add-on has filled it, before anything is painted), and the content fades in while the
  // box opens / fades out first when it closes, so text is never seen sliced by the row below.
  var CLOSED = 'height:0px;overflow:hidden;opacity:0';
  function unfold(p) {
    if (calm || !p.animate) return;
    p.style.cssText += ';' + CLOSED;
    requestAnimationFrame(function () {
      if (!p.isConnected) return;
      p.style.height = ''; p.style.opacity = '';
      var h = p.scrollHeight; p.style.height = '0px';
      var a = p.animate([{ height: '0px', opacity: 0, transform: 'translateY(-8px)' }, { opacity: 0, offset: 0.35 }, { opacity: 0.6, offset: 0.7 }, { height: h + 'px', opacity: 1, transform: 'none' }], { duration: DUR, easing: EASE });
      p.style.height = ''; p.style.opacity = '';
      a.onfinish = a.oncancel = function () { p.style.overflow = ''; p.style.height = ''; p.style.opacity = ''; };
    });
  }
  function fold(row, p) {
    row.classList.remove('kzrd-open');
    if (calm || !p.animate) { p.remove(); return; }
    var h = p.offsetHeight, o = getComputedStyle(p).opacity; p.getAnimations().forEach(function (x) { x.cancel(); });
    p.style.overflow = 'hidden';
    var a = p.animate([{ height: h + 'px', opacity: +o }, { opacity: 0, offset: 0.35 }, { height: '0px', opacity: 0 }], { duration: Math.round(DUR * .85), easing: EASE, fill: 'forwards' });
    a.onfinish = function () { p.remove(); };
  }
  function closeAll(except) { [].forEach.call(document.querySelectorAll('.kz-grow.kzrd-open'), function (r) { if (r !== except) { var p = panelFor(r); if (p) fold(r, p); else r.classList.remove('kzrd-open'); } }); }

  addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    // a milestone check inside the roadmap
    var ck = t.closest('.kzrd [data-rd-ck]');
    if (ck) {
      e.stopImmediatePropagation(); e.preventDefault();
      var row = ck.closest('.kz-grow'), gid = row && row.getAttribute('data-goal'); if (!gid || !K.bd) return;
      ck.classList.add('pop');
      K.bd.toggle(gid, ck.getAttribute('data-rd-ck'));
      setTimeout(function () { var r = document.querySelector('.kz-grow[data-goal="' + gid + '"].kzrd-open') || row, p = r && panelFor(r), g = goal(gid); if (p && g) p.innerHTML = html(g); }, 0);
      try { K.track('kz_ms_check', { via: 'roadmap' }); } catch (er) {}
      return;
    }
    if (t.closest('.kzrd')) { if (!t.closest('a')) e.stopImmediatePropagation(); return; }   // taps inside the panel never fold it
    var row2 = t.closest('.kz-grow'); if (!row2 || row2.closest('[data-no-expand]')) return;
    if (t.closest('button, a, input, textarea, .kz-gswipe, .kz-editbox, .kz-delbox') || row2.classList.contains('kz-swopen') || row2.classList.contains('kzr-open')) return;
    if (!isLong(row2)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    var id = row2.getAttribute('data-goal'), p0 = panelFor(row2);
    if (p0) { openId = null; fold(row2, p0); return; }
    closeAll(row2); openId = id;
    var p = build(row2); if (p) unfold(p);
    post({ type: 'tick' });
  }, true);

  // rows are re-rendered when data changes: keep the open roadmap open (no animation)
  new MutationObserver(function () {
    if (!openId) return;
    var r = document.querySelector('.kz-grow[data-goal="' + openId + '"]:not([data-no-expand])');
    if (r && !panelFor(r) && r.isConnected) build(r);
  }).observe(document.body, { childList: true, subtree: true });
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
/* ==== kzroadbar-1027.js ==== */
;try {
/* Oct 27 · the founder: "the bar that shows how far complete the roadmap is should always be there". Every long-term goal row
   with milestones (kzbd) gets a thin gold bar under its due line = milestones done / total, kept in step on every redraw. */
(function () {
  var K = window.KZ; if (!K || K.__kzroadbar) return; K.__kzroadbar = 1;
  function goal(id) { return (K.get('goals', []) || []).filter(function (g) { return g.id === id; })[0]; }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kz-grow[data-goal]'), function (r) {
      var g = goal(r.getAttribute('data-goal')), ms = g && g.kind !== 'daily' && g.ms && g.ms.length ? g.ms : null;
      var body = r.querySelector('.kz-gbody'), bar = r.querySelector('.kzrd-mini');
      if (!ms || !body) { if (bar) bar.remove(); return; }
      var done = ms.filter(function (m) { return m.d; }).length, w = Math.max(done ? 4 : 2, Math.round(done / ms.length * 100)) + '%';
      if (!bar) { bar = document.createElement('i'); bar.className = 'kzrd-mini'; bar.setAttribute('role', 'progressbar'); bar.innerHTML = '<i></i>'; body.appendChild(bar); }
      bar.setAttribute('aria-label', done + ' of ' + ms.length + ' milestones'); bar.setAttribute('aria-valuenow', String(done)); bar.setAttribute('aria-valuemax', String(ms.length));
      if (bar.firstChild.style.width !== w) bar.firstChild.style.width = w;
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzrd-mini')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  ['kz:goals', 'kz:changed', 'kz:step'].forEach(function (n) { document.addEventListener(n, soon); });
  soon();
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }
/* ==== kzltrow-1027.js ==== */
;try {
/* Oct 27 · the founder: "why was it showing up as daily when it's a long-term goal with dates and deadlines, and you couldn't
   check it off daily". On My goals the milestone treatment (kzbd + kzmsrow) only ran on Today, so a broken-down goal fell
   back to the daily-step look with a daily check. Here every long-term goal with milestones gets: its name, then
   "Next: <milestone> · Due <date> · N days left" (gold today, red overdue), and the milestones ring (done/total, gold) in
   place of the daily check; the ring opens the goal. Tapping the row opens the roadmap (kzroad-1027). Styles: kzltrow-1027.css */
(function () {
  var K = window.KZ; if (!K || K.__kzltrow) return; K.__kzltrow = 1;
  var esc = K.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function goal(id) { return (K.get('goals', []) || []).filter(function (g) { return g.id === id; })[0]; }
  function dt(s) { var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(s || ''); if (!m) return null; return new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : new Date(+m[1], +m[2], 0).getDate()); }
  function today() { var t = K.today ? K.today() : new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
  function ring(a, b) { var p = b ? a / b : 0, R = 16, L = 2 * Math.PI * R; return '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="' + R + '" class="t"/><circle cx="20" cy="20" r="' + R + '" class="f" stroke-dasharray="' + (L * p).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 20 20)"/></svg>'; }
  function run() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kz-grow[data-goal]:not(.kzbd-row)'), function (r) {
      var g = goal(r.getAttribute('data-goal')), ms = g && g.kind !== 'daily' && g.kind !== 'quit' && g.ms && g.ms.length ? g.ms : null;
      var body = r.querySelector('.kz-gbody'); if (!body) return;
      var line = body.querySelector('.kzlt-d'), rg = r.querySelector('.kzlt-ring');
      if (!ms) { r.classList.remove('kzlt'); if (line) line.remove(); if (rg) rg.remove(); return; }
      var done = ms.filter(function (m) { return m.d; }).length, nx = ms.filter(function (m) { return !m.d; })[0], txt, cls = '';
      if (!nx) txt = '★ Every milestone done';
      else { var due = dt(nx.by) || dt(g.by), left = due ? Math.round((due - today()) / 864e5) : null;
        txt = 'Next: ' + nx.t + (due ? ' · ' + (left < 0 ? 'Overdue' : left === 0 ? 'Due today' : 'Due ' + due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' · ' + left + (left === 1 ? ' day' : ' days') + ' left') : '');
        cls = left != null && left < 0 ? ' late' : left === 0 ? ' today' : ''; }
      var sig = done + '/' + ms.length + '|' + txt;
      r.classList.add('kzlt');
      if (!line) { line = document.createElement('span'); line.className = 'kzlt-d'; var nm = body.querySelector('.kz-gname'); (nm && nm.nextSibling) ? body.insertBefore(line, nm.nextSibling) : body.appendChild(line); }
      if (line.__s !== sig) { line.__s = sig; line.className = 'kzlt-d' + cls; line.textContent = txt; }
      if (!rg) { rg = document.createElement('a'); rg.className = 'kzlt-ring'; var ck = r.querySelector('.kz-check'); (ck && ck.parentNode) ? ck.parentNode.insertBefore(rg, ck) : r.appendChild(rg); }
      if (rg.__s !== sig) { rg.__s = sig; rg.href = '/pages/goal?id=' + encodeURIComponent(g.id); rg.setAttribute('aria-label', done + ' of ' + ms.length + ' milestones. Open ' + g.name); rg.innerHTML = ring(done, ms.length) + '<b>' + done + '/' + ms.length + '</b>'; }
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzlt-d, .kzlt-ring')) continue; soon(); return; } }).observe(document.body, { childList: true, subtree: true });
  ['kz:goals', 'kz:changed'].forEach(function (n) { document.addEventListener(n, soon); });
  soon();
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
/* ==== kzmove-1028.js ==== */
;try {
/* Oct 28 · Move up / Move down in a goal's ••• menu skipped nothing it couldn't see. With the Kaizen 66 card on, the
   Kaizen 66 goal's own row is hidden from Daily habits (as are Quit habits), so the habit just below it "moved up"
   by swapping places with that hidden row: nothing changed on screen (the founder: "the move up and move down buttons don't
   work"). Moves now count only the rows you can see; hidden ones keep their places. */
(function () {
  var K = window.KZ; if (!K || !K.moveGoal || K.moveGoal.__kzmv) return;
  var mg = K.moveGoal;
  function shown(id) { var r = document.querySelector('.kz-grow[data-goal="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); return !r || r.offsetParent !== null; }
  var w = function (id, dir, ids) { if (ids && ids.filter) ids = ids.filter(function (x) { return x === id || shown(x); }); return mg.call(this, id, dir, ids); };
  w.__kzmv = 1; K.moveGoal = w;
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
      var o = K.mtn(row.getAttribute('data-goal')); if (!o) return;
      if (o.kind === 'storm') {   // Dec 6 · the founder: quit cards still said "Young tree". Clean days, the same card as habits
        var sg = row.querySelector('.kzgp'); if (!sg) return;
        var cl = o.clean || 0, left = Math.max(0, o.toClear == null ? TOP - cl : o.toClear);
        setT(sg.querySelector('.kzgp-txt b'), left ? plural(cl, 'clean day') : 'Habit broken for good');
        setT(sg.querySelector('.kzgp-txt em'), left ? plural(left, 'more day') + ' to make it stick' : '66 clean days. You did it.');
        var sb = sg.querySelector('.kzgp-bar > i'), sw = (Math.max(0, Math.min(1, cl / TOP)) * 100).toFixed(1) + '%'; if (sb && sb.style.width !== sw) sb.style.width = sw;
        return;
      }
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
/* ==== kzfive-1102b.js ==== */
;try {
/* Nov 2 · "Just 5 min". the founder: "it's just to get you in the groove of starting the habit, or actually starting to work on your
   long-term goal for today. You could do 5 minutes and check it off, or do 5 minutes and keep going because you're in the groove."
   An optional starter, never a nag:
   - Daily habits (Kaizen 66 included): a small timer button beside the "…" on the row (and on the Kaizen 66 card), a "Just 5 min"
     button at the top of the unfolded row, and "Just 5 minutes" in the "…" menu. Hidden once the habit is checked off today.
   - Long-term goals (roadmap): a "5 min" pill beside "Worked on it today". Finishing logs the day worked (g.wk, the same list
     kzltwork-1030 keeps); it never completes a milestone, moves a date, changes progress or adds feet.
   - Quit goals: nothing (there's no 5 minutes of not doing something).
   It runs on the existing timer (kztimer-1030b: kz_timer, its "Time's up" notification, buzz, the full-screen clock), so there is
   still only one timer at a time. The timer state carries five: { id, k: 'h' | 'r' }. At 0:00 the clock offers Check it off (or
   Log today) / Keep going; Keep going turns it into a stopwatch with Check it off. 5 minutes is a full check-off: same path as a tap.
   Styles: kzfive-1102.css */
(function () {
  var K = window.KZ; if (!K || K.__kzfive || !K.startTimer) return; K.__kzfive = 1;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var esc = K.esc || function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.6M9.5 2.8h5M12 2.8V6"/></svg>';

  function goals() { return K.get('goals', []) || []; }
  function goal(id) { return goals().filter(function (g) { return g.id === id; })[0]; }
  function isQuit(g) { return !!(g && (g.quit || g.kind === 'quit')); }
  function isMs(g) { return !!(g && K.bd && K.bd.isMs && K.bd.isMs(g)); }
  function kindOf(g) { if (!g || isQuit(g)) return ''; if (isMs(g)) return 'r'; return g.kind === 'daily' ? 'h' : ''; }
  function tk() { return K.key(K.today()); }
  function doneToday(id) { try { return !!K.isDone(id); } catch (e) { return false; } }
  function workedToday(g) { return Array.isArray(g && g.wk) && g.wk.indexOf(tk()) >= 0; }
  function curStep(g) { var ms = (g && g.ms) || []; for (var i = 0; i < ms.length; i++) if (!ms[i].d) return ms[i].t; return ''; }
  function st() { var s = K.get('timer', null); return s && typeof s === 'object' && s.mode ? s : null; }
  function five() { var s = st(); return s && s.five && s.five.id ? s : null; }
  function running(id) { var s = five(); return !!(s && s.five.id === id); }

  // ---------- starting ----------
  function begin(id) {
    var g = goal(id), k = kindOf(g); if (!k) return;
    var s = st();
    if (s && !s.done && !(s.five && s.five.id === id)) { askSwitch(id, s); return; }
    if (s && s.five && s.five.id === id && !s.done) { reopen(); return; }
    var last = K.get('timerlast', null), alert = last && last.alert === 'buzz' ? 'buzz' : 'sound';
    K.startTimer('timer', 5, alert);
    var n = st(); if (n) { n.five = { id: id, k: k }; K.set('timer', n); }
    decorate(); paint();
  }
  function reopen() { var hb = document.querySelector('.kztm-hb'); if (hb) hb.click(); }

  var ask = null;
  function askSwitch(id, s) {
    closeAsk(); var g = goal(id), cur = s.five && goal(s.five.id);
    var what = cur ? '5 minutes on “' + esc(cur.name) + '”' : (s.mode === 'watch' ? 'a stopwatch' : 'a timer');
    ask = document.createElement('div'); ask.className = 'kzfv-ask'; ask.setAttribute('role', 'dialog'); ask.setAttribute('aria-modal', 'true'); ask.setAttribute('aria-label', 'Switch timers');
    ask.innerHTML = '<div class="kzfv-as"><b>You already have ' + what + ' running.</b><span>Switch to 5 minutes on “' + esc(g.name) + '”?</span>' +
      '<button type="button" class="kztm-btn gold" data-kzfv-sw="' + esc(id) + '">Switch</button><button type="button" class="kztm-btn" data-kzfv-sw="">Keep the current one</button></div>';
    document.body.appendChild(ask); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { if (ask) ask.classList.add('on'); });
    ask.addEventListener('click', function (e) {
      var b = e.target.closest('[data-kzfv-sw]'); if (!b && e.target !== ask) return;
      var to = b ? b.getAttribute('data-kzfv-sw') : ''; closeAsk(); post({ type: 'tick' });
      if (to) { K.set('timer', null); begin(to); }
    });
  }
  function closeAsk() { if (!ask) return; var a = ask; ask = null; a.remove(); setTimeout(function () { if (!document.querySelector('.kztm-over')) post({ type: 'pageScroll', on: true }); }, 60); }

  // ---------- finishing ----------
  function checkOff(id) {
    if (doneToday(id)) return;
    var sel = window.CSS && CSS.escape ? CSS.escape(id) : id, c = document.querySelector('.kz-check[data-kz-done="' + sel + '"]');
    if (c) { c.click(); return; }
    K.toggleDone(id); document.dispatchEvent(new CustomEvent('kz:changed'));
  }
  function logDay(id) {
    var t = tk(), all = goals().map(function (g) {
      if (g.id !== id) return g; var a = Array.isArray(g.wk) ? g.wk.slice() : []; if (a.indexOf(t) < 0) a.push(t); g.wk = a.slice(-400); return g;
    });
    K.set('goals', all); post({ type: 'haptic', n: 1 }); document.dispatchEvent(new CustomEvent('kz:changed'));
  }
  var pend = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kzfv-a]'); if (!b) return;
    var s = five(); pend = s ? { a: b.getAttribute('data-kzfv-a'), id: s.five.id, k: s.five.k } : null;
    // the button also carries data-kztm (close / reset), so the timer's own handler stops the buzz and closes the clock; then:
    setTimeout(function () {
      var p = pend; pend = null; if (!p) return;
      if (p.a === 'done') { if (p.k === 'r') logDay(p.id); else checkOff(p.id); }
      else if (p.a === 'go') { K.startTimer('watch'); var n = st(); if (n) { n.five = { id: p.id, k: p.k }; K.set('timer', n); } decorate(); }
      paint();
    }, 0);
  }, true);

  // ---------- the clock, dressed for 5 minutes ----------
  function decorate() {
    var L = document.querySelector('.kztm-over'), s = five();
    if (!L) return;
    if (!s) { if (L.classList.contains('kzfv')) { L.classList.remove('kzfv'); [].forEach.call(L.querySelectorAll('.kzfv-x'), function (x) { x.remove(); }); } return; }
    var g = goal(s.five.id); if (!g) return;
    var r = s.five.k === 'r', watch = s.mode === 'watch', already = r ? workedToday(g) : doneToday(g.id);
    var phase = watch ? (s.paused ? 'wp' : 'w') : s.done ? 'd' : (s.paused ? 'tp' : 't');
    var sig = phase + '|' + already + '|' + g.name + '|' + (g.mini || '');
    L.classList.add('kzfv'); L.classList.toggle('kzfv-groove', watch);
    var inr = L.querySelector('.kztm-in'); if (!inr) return;
    var head = inr.querySelector('.kzfv-head');
    if (!head) { head = document.createElement('div'); head.className = 'kzfv-head kzfv-x'; inr.insertBefore(head, inr.firstChild); }
    var foot = inr.querySelector('.kzfv-acts');
    if (!foot) { foot = document.createElement('div'); foot.className = 'kzfv-acts kzfv-x'; var ref = inr.querySelector('.kztm-acts'); inr.insertBefore(foot, ref ? ref.nextSibling : null); }
    if (L.__kzfv === sig) return; L.__kzfv = sig;
    var small = r ? (curStep(g) ? 'Today’s step: ' + curStep(g) : '') : (g.mini ? 'Bad-day version: ' + g.mini : '');
    head.innerHTML = '<em>' + (watch ? 'IN THE GROOVE' : 'JUST 5 MIN') + '</em><b>' + esc(g.name) + '</b>' + (small ? '<span>' + esc(small) + '</span>' : '');
    var doneLbl = r ? 'Log today' : 'Check it off', h = '';
    if (phase === 'd') {
      h = '<p class="kzfv-msg">' + (already ? (r ? 'Today is already logged.' : 'Already checked off today.') : '5 minutes done. That counts.') + '</p>' +
        (already ? '<button type="button" class="kztm-btn gold" data-kztm="close">Close</button>'
          : '<button type="button" class="kztm-btn gold" data-kztm="close" data-kzfv-a="done">' + doneLbl + '</button>' +
            '<button type="button" class="kztm-btn" data-kztm="close" data-kzfv-a="go">Keep going</button>' +
            '<button type="button" class="kzfv-q" data-kztm="close">Close without ' + (r ? 'logging' : 'checking off') + '</button>');
    } else if (watch) {
      h = '<p class="kzfv-msg">Check it off whenever you’re done.</p>' +
        (already ? '' : '<button type="button" class="kztm-btn gold" data-kztm="reset" data-kzfv-a="done">' + doneLbl + '</button>') +
        '<button type="button" class="kztm-btn" data-kztm="' + (s.paused ? 'resume' : 'pause') + '">' + (s.paused ? 'Resume' : 'Pause') + '</button>' +
        '<button type="button" class="kzfv-q" data-kztm="reset">End without ' + (r ? 'logging' : 'checking off') + '</button>';
    } else {
      h = '<p class="kzfv-why"><b>Starting is the hard part.</b> Give it 5 focused minutes. Once you\u2019ve started, it\u2019s easy to keep going, and if you stop at 5, it still counts.</p>' +
        '<button type="button" class="kztm-btn gold" data-kztm="' + (s.paused ? 'resume' : 'pause') + '">' + (s.paused ? 'Resume' : 'Pause') + '</button>' +
        '<button type="button" class="kztm-btn" data-kztm="end">Cancel</button>';
    }
    foot.innerHTML = h;
  }
  var kzOver = document.getElementsByClassName('kztm-over');   // Dec 4: live list, so the 120 ms check costs nothing while no timer is open
  setInterval(function () { if (kzOver.length) decorate(); }, 120);
  new MutationObserver(function (l) {
    for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].addedNodes.length; j++) { var n = l[i].addedNodes[j]; if (n.classList && n.classList.contains('kztm-over')) { decorate(); return; } }
  }).observe(document.body, { childList: true });

  // ---------- the buttons on the rows ----------
  function iconBtn(id, cls, name) {
    var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('data-kzfv', id);
    b.innerHTML = ICON; return b;
  }
  function label(b, g, on) {
    b.classList.toggle('on', on);
    b.setAttribute('aria-label', on ? '5 minutes on ' + g.name + ' is running. Open the timer.' : 'Just 5 minutes on ' + g.name + '. Optional timer.');
  }
  var q = 0;
  function paint() {
    q = 0;
    [].forEach.call(document.querySelectorAll('.kz-goal[data-goal]'), function (row) {
      var id = row.getAttribute('data-goal'), g = goal(id), k = kindOf(g), body = row.querySelector(':scope > .kz-gbody');
      var on = running(id);
      // habits: the small button beside "…", and the full one in the unfolded part
      var ib = row.querySelector(':scope > .kzfv-ib'), showH = k === 'h' && !doneToday(id) && !row.classList.contains('is-done');
      if (!showH) { if (ib) ib.remove(); row.classList.remove('kzfv-has'); }
      else {
        if (!ib) { ib = iconBtn(id, 'kzfv-ib'); var m = row.querySelector(':scope > .kz-gmore'); row.insertBefore(ib, m || null); }
        row.classList.add('kzfv-has'); label(ib, g, on);
      }
      var gx = row.querySelector(':scope > .kz-gx'), big = gx && gx.querySelector('.kzfv-big');
      if (!showH || !gx) { if (big) big.remove(); }
      else {
        if (!big) { big = document.createElement('div'); big.className = 'kzfv-big'; gx.insertBefore(big, gx.firstChild); big.__s = ''; }
        var sig = on + '';
        if (big.__s !== sig) {
          big.__s = sig;
          big.innerHTML = '<button type="button" class="kzfv-bb' + (on ? ' on' : '') + '" data-kzfv="' + esc(id) + '">' + ICON + '<span>' + (on ? 'Timer running · open it' : 'Just 5 min') + '</span></button>' +
            '<small>Starting is the hard part. 5 focused minutes gets you moving, and it counts even if you stop there.</small>';
        }
      }
      // long-term goals: a "5 min" pill beside "Worked on it today"
      var lw = body && body.querySelector('.kzlw'), pill = body && body.querySelector('.kzfv-p');
      if (k !== 'r' || !lw) { if (pill) { var w0 = pill.parentNode; pill.remove(); if (w0 && w0.classList.contains('kzfv-pr')) { while (w0.firstChild) w0.parentNode.insertBefore(w0.firstChild, w0); w0.remove(); } } }
      else {
        var wrap = lw.parentNode.classList.contains('kzfv-pr') ? lw.parentNode : null;
        if (!wrap) { wrap = document.createElement('span'); wrap.className = 'kzfv-pr'; lw.parentNode.insertBefore(wrap, lw); wrap.appendChild(lw); }
        if (!pill) { pill = document.createElement('button'); pill.type = 'button'; pill.className = 'kzfv-p'; pill.setAttribute('data-kzfv', id); wrap.appendChild(pill); }
        var ps = on + '';
        if (pill.__s !== ps) { pill.__s = ps; pill.innerHTML = ICON; label(pill, g, on); }
      }
      // the "…" menu
      var menu = row.querySelector(':scope > .kz-gmenu'), mi = menu && menu.querySelector('.kzfv-mi');
      var showM = (k === 'h' && !doneToday(id)) || k === 'r';
      if (!menu || !showM) { if (mi) mi.remove(); }
      else if (!mi) {
        mi = document.createElement('button'); mi.type = 'button'; mi.setAttribute('role', 'menuitem'); mi.className = 'kzfv-mi'; mi.setAttribute('data-kzfv', id);
        mi.innerHTML = '<span>Just 5 minutes</span>' + ICON;
        var view = menu.querySelector('a[role="menuitem"]'); menu.insertBefore(mi, view ? view.nextSibling : menu.firstChild);
      }
    });
    // the Kaizen 66 card
    var hero = document.querySelector('section.kzf-66'), top = hero && hero.querySelector('.kzf-top'), hb = top && top.querySelector('.kzfv-hb');
    var run = K.get('k66', null), hid = run && (run.goal || (run.run && run.run.goal)), hg = hid && goal(hid);
    if (!hg) { var r66 = document.querySelector('.kz-goal.kzf-is66[data-goal]'); hg = r66 && goal(r66.getAttribute('data-goal')); }
    var showK = !!(top && hg && kindOf(hg) === 'h' && !doneToday(hg.id));
    if (!showK) { if (hb) hb.remove(); }
    else {
      if (!hb) { hb = iconBtn(hg.id, 'kzfv-hb'); top.appendChild(hb); } hb.setAttribute('data-kzfv', hg.id); label(hb, hg, running(hg.id));
      var ck = top.querySelector('.kzf-ck');   // just left of the big check circle, centred on it
      if (ck && ck.offsetWidth) { var tr = top.getBoundingClientRect(), cr = ck.getBoundingClientRect(), L = Math.round(cr.left - tr.left - 44), T = Math.round(cr.top - tr.top + cr.height / 2 - 17);
        if (hb.__p !== L + ',' + T) { hb.__p = L + ',' + T; hb.style.left = L + 'px'; hb.style.top = T + 'px'; } }
    }
  }
  function soon() { if (!q) q = requestAnimationFrame(paint); }

  function hit(e) { return e.target && e.target.closest && e.target.closest('[data-kzfv]'); }
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (n) {
    addEventListener(n, function (e) { if (hit(e)) e.stopPropagation(); }, true);
  });
  addEventListener('click', function (e) {
    var b = hit(e); if (!b) return;
    e.stopImmediatePropagation(); e.preventDefault(); post({ type: 'tick' });
    var menu = b.closest('.kz-gmenu'); if (menu) { menu.hidden = true; var mb = menu.parentNode && menu.parentNode.querySelector('.kz-gmore'); if (mb) mb.setAttribute('aria-expanded', 'false'); }
    var id = b.getAttribute('data-kzfv'); if (running(id) && five() && !five().done) { reopen(); return; }
    begin(id);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ask) closeAsk(); });

  K.fiveStart = begin;   // for the evening reminder (opens straight into a 5-minute timer) and tests
  function boot() {
    paint();
    new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) { var t = l[i].target; if (t.closest && (t.closest('.kzfv-big, .kzfv-pr, .kztm-over'))) continue; soon(); return; }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    ['kz:changed', 'kz:goals', 'kz:step'].forEach(function (n) { document.addEventListener(n, soon); });
    addEventListener('pageshow', soon); document.addEventListener('visibilitychange', soon);
    setInterval(soon, 1500);   // the running/ended state of a timer changes without any DOM event
    // opened from the evening reminder: index.html?five=<goal id>
    try { var m = /[?&]five=([^&#]+)/.exec(location.search); if (m) setTimeout(function () { begin(decodeURIComponent(m[1])); }, 900); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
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
/* ==== kzmgc-1102.js ==== */
;try {
/* Nov 2 · My goals, mockup C "Each climb as a bar" (the founder): each habit is one line, "Day N of 66 · X ft" under it and a thin bar
   in its area's colour showing how far up its mountain it is. The 7-day dots and the stage pill are hidden; tapping the row
   still opens its details, and the handle, timer, ••• and check stay. Long-term goals keep their own milestone bar. */
(function () {
  var K = window.KZ; if (!K || K.__kzmgc1102) return; K.__kzmgc1102 = 1;
  function run() {
    q = 0; if (!K.mtn) return;
    [].forEach.call(document.querySelectorAll('.kz-goal[data-goal]:not(.kzbd-row):not(.kzlt)'), function (row) {
      var o = null; try { o = K.mtn(row.getAttribute('data-goal')); } catch (e) {} if (!o || o.kind !== 'climb') return;
      var body = row.querySelector(':scope > .kz-gbody'); if (!body) return; row.classList.add('kzmgc');
      var sub = o.mountain > 1 ? 'Mountain ' + o.mountain + ' of 7 · day ' + o.within + '' : o.atTop ? 'At the top' : 'Day ' + (o.within || 0) + ' of 66';
      var pct = Math.max(o.within ? 3 : 0, Math.round(Math.min(1, o.frac || 0) * 100));
      var s = body.querySelector(':scope > .kzmgc-sub'); if (!s) { s = document.createElement('span'); s.className = 'kzmgc-sub'; var nm = body.querySelector('.kz-gname'); body.insertBefore(s, nm ? nm.nextSibling : body.firstChild); }
      if (s.textContent !== sub) s.textContent = sub;
      var b = body.querySelector(':scope > .kzmgc-bar'); if (!b) { b = document.createElement('i'); b.className = 'kzmgc-bar'; b.setAttribute('aria-hidden', 'true'); b.innerHTML = '<i></i>'; s.parentNode.insertBefore(b, s.nextSibling); }
      var w = pct + '%'; if (b.firstChild.style.width !== w) b.firstChild.style.width = w;
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && (t.closest('.kzmgc-sub') || t.closest('.kzmgc-bar'))) continue; soon(); return; } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener('kz:changed', soon); soon();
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
/* ==== kztapguard-1106.js ==== */
;try {
/* Nov 6 · pre-launch (rapid-tap bug, regression B37). Two things made fast taps on a goal's check get lost or land on
   the wrong goal: (1) checking a goal re-orders Today at once, so a quick second tap meant as "undo" landed on whatever
   moved under the finger (the next goal got checked, or a roadmap opened); (2) the check re-draws while it animates, and
   a press whose button was replaced between finger-down and finger-up never becomes a click, so the tap did nothing.
   Now, for 0.7 s after a check is tapped, another tap within 36 pt of the same spot goes to that same goal's check,
   wherever it has moved (the press is caught before the row underneath sees it). (2) is left alone: synthesizing the lost
   tap double-counted under load, which is worse than a rare missed tap. */
(function () {
  if (window.__kztg) return; window.__kztg = 1;
  var WIN = 700, R = 36, last = null, down = null, eatClick = 0, firing = false;
  function pt(e) { var t = (e.changedTouches && e.changedTouches[0]) || (e.touches && e.touches[0]); return t ? { x: t.clientX, y: t.clientY } : { x: e.clientX, y: e.clientY }; }
  function near(p) { return last && Date.now() - last.t < WIN && Math.abs(scrollY - last.sy) < 4 && Math.abs(p.x - last.x) < R && Math.abs(p.y - last.y) < R; }
  function checkOf(e) { return e.target && e.target.closest ? e.target.closest('button.kz-check[data-kz-done]') : null; }
  function stop(e) { if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation(); }
  function visibleCheck(id) {
    var all = document.querySelectorAll('button.kz-check[data-kz-done="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    for (var i = 0; i < all.length; i++) { var r = all[i].getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(all[i]).visibility !== 'hidden') return all[i]; }
    return null;
  }
  function fire(id, p) { var t = visibleCheck(id); if (!t) return; last = { id: id, x: p.x, y: p.y, t: Date.now(), sy: scrollY }; firing = true; try { t.click(); } finally { firing = false; } }
  function onDown(e) {
    if (firing || !e.isTrusted) return; if (e.type === 'mousedown' && down && Date.now() - down.t < 800) return;   // the mouse twin of a touch/pointer press
    var p = pt(e), b = checkOf(e), id = b && b.getAttribute('data-kz-done');
    // only a tap on another goal's check or on a row's plain body is redirected; any other control (a to-do's check, a
    // link, a button) is the user's real target. Nothing is redirected if the page scrolled in between.
    var other = !id && e.target.closest && e.target.closest('button, a[href], input, select, textarea, label, [role=button], [role=switch], [role=tab]');
    if (near(p) && id !== last.id && !other) { down = { redirect: last.id, p: p, t: Date.now() }; stop(e); return; }
    down = id ? { id: id, p: p, t: Date.now(), clicked: false } : null;
  }
  function onUp(e) {
    if (firing || !e.isTrusted || !down) return;
    if (down.redirect) { if (down.done) { stop(e); return; } down.done = true; stop(e); eatClick = Date.now(); fire(down.redirect, down.p); return; }
  }
  ['pointerdown', 'touchstart', 'mousedown'].forEach(function (n) { window.addEventListener(n, onDown, { capture: true, passive: false }); });
  ['pointerup', 'touchend', 'mouseup'].forEach(function (n) { window.addEventListener(n, onUp, { capture: true, passive: false }); });
  window.addEventListener('click', function (e) {
    if (firing || !e.isTrusted) return;
    if (eatClick && Date.now() - eatClick < 600) { eatClick = 0; stop(e); return; }
    var b = checkOf(e); if (!b) return;
    var id = b.getAttribute('data-kz-done');
    if (down && down.id === id && !down.clicked) { down.clicked = true; }
    else if (down && down.id && down.id !== id && down.clicked === false) { down.clicked = true; }
    last = { id: id, x: pt(e).x, y: pt(e).y, t: Date.now(), sy: scrollY };
  }, true);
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

/* ==== kzmg2-1204.js ==== */
;try{(function(){
/* Dec 4 · the founder picked My goals mockup 1: a Goal / Daily / Quit bar; Goal shows one card per goal with a % ring, its roadmap
   (a line of step dots: done = orange, the current one ringed, the goal date at the end) and a "Next: …" row (orange Overdue
   when its date has passed). Daily and Quit show the existing cards for those kinds. Tapping a card opens the goal. */
  if (window.__kzmg2) return; window.__kzmg2 = 1;
  var K=window.KZ; if(!K) return;
  var OR='#EBC055', Q=''; for (var i=0;i<200;i++) Q+=':not(#Q)';
  var F='var(--kz-sans,-apple-system,system-ui,sans-serif)', P='html body'+Q;
  var css=
    P+' .kz-goals-list > .kz-stack{display:none!important}'+
    'html.kzmg2-goal body'+Q+' #kz-my > .kz-goal{display:none!important}'+
    'html.kzmg2-daily body'+Q+' #kz-my > .kz-goal:not(.kzmg2-d),html.kzmg2-quit body'+Q+' #kz-my > .kz-goal:not(.kzmg2-q){display:none!important}'+
    P+' #kz-my{grid-template-columns:1fr!important}'+
    'html.kzmg2-quit body'+Q+' #kz-my > .kz-goal.kzmg2-q{display:grid!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important}'+   // quit cards were hidden elsewhere (kzq-gone)

    '.kzmg2{font-family:'+F+';color:#fff;margin:4px 0 10px}'+
    '.kzmg2-seg{display:flex;background:#1C1C1E;border-radius:14px;padding:3px;margin:0 0 12px}'+
    '.kzmg2-seg button{flex:1;border:0;background:none;color:#8E8E93;font:600 14px/1 '+F+';padding:10px 0;border-radius:11px}'+
    '.kzmg2-seg button.on{background:#3A3A3C;color:#fff}'+
    '.kzmg2-yr{background:#111;border-radius:18px;padding:14px 16px;margin-bottom:12px}'+
    '.kzmg2-yr p{display:flex;justify-content:space-between;margin:0;font:500 14px/1.2 '+F+';color:#8E8E93}.kzmg2-yr p b{color:#fff}'+
    '.kzmg2-bar{height:6px;border-radius:3px;background:#1f1f22;margin-top:10px;overflow:hidden}.kzmg2-bar i{display:block;height:100%;border-radius:3px;background:'+OR+'}'+
    '.kzmg2-yr .sh{margin-top:10px;font:600 13px/1.2 '+F+';color:#fff;display:flex;align-items:center;gap:6px}'+
    '.kzmg2-c{display:block;background:#111;border-radius:18px;padding:16px;margin-bottom:12px;text-decoration:none;color:#fff}'+
    '.kzmg2-c:active{background:#161618}'+
    '.kzmg2-h{display:flex;align-items:center;gap:12px}.kzmg2-h div{flex:1;min-width:0}'+
    '.kzmg2-h b{display:block;font:700 18px/1.25 '+F+'}'+
    '.kzmg2-h span{display:block;font:500 13px/1.3 '+F+';color:#8E8E93;margin-top:3px}.kzmg2-h span.add{color:'+OR+';font-weight:600}'+
    '.kzmg2-rm{position:relative;height:40px;margin:14px 4px 0}'+
    '.kzmg2-rm .ln{position:absolute;left:8px;right:8px;top:7px;height:3px;border-radius:2px;background:#2C2C2E}'+
    '.kzmg2-rm .lf{position:absolute;left:8px;top:7px;height:3px;border-radius:2px;background:'+OR+'}'+
    '.kzmg2-rm .dt{position:absolute;top:1px;width:15px;height:15px;margin-left:-7.5px;border-radius:50%;background:#3A3A3C}'+
    '.kzmg2-rm .dt.d{background:'+OR+'}.kzmg2-rm .dt.n{background:#000;box-shadow:0 0 0 3px '+OR+'}'+
    '.kzmg2-rm .end{position:absolute;right:0;top:24px;font:600 11px/1 '+F+';color:#8E8E93;white-space:nowrap}'+
    '.kzmg2-nx{display:flex;align-items:center;gap:10px;margin-top:10px;background:#1C1C1E;border-radius:12px;padding:11px 12px}'+
    '.kzmg2-nx i{flex:none;width:20px;height:20px;border-radius:50%;box-shadow:inset 0 0 0 2px #48484A}'+
    '.kzmg2-nx span{flex:1;min-width:0;font:500 14px/1.3 '+F+';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.kzmg2-nx em{flex:none;font:600 12px/1 '+F+';font-style:normal;color:#8E8E93}.kzmg2-nx em.od{color:'+OR+'}'+
    '.kzmg2-none{background:#111;border-radius:18px;padding:18px 16px;color:#8E8E93;font:400 15px/1.4 '+F+'}';
  var st=document.createElement('style'); st.id='kzmg2-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  var tab='goal'; try{ tab=sessionStorage.getItem('kzmg2tab')||'goal'; }catch(e){}
  function ring(p){ var s=44,w=5,r=(s-w)/2,c=2*Math.PI*r; return '<svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style="flex:none"><circle cx="22" cy="22" r="'+r+'" stroke="#2C2C2E" stroke-width="5" fill="none"/>'+(p>0?'<circle cx="22" cy="22" r="'+r+'" stroke="'+OR+'" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="'+(c*p).toFixed(1)+' 999" transform="rotate(-90 22 22)"/>':'')+'<text x="22" y="23" text-anchor="middle" dominant-baseline="middle" fill="#fff" font-size="11" font-weight="700" font-family="-apple-system,system-ui,sans-serif">'+Math.round(p*100)+'%</text></svg>'; }
  function fmt(s){ try{ return K.bd&&K.bd.fmtYM?K.bd.fmtYM(s):s; }catch(e){ return s||''; } }
  function card(g){
    var ms=(g.ms||[]), n=ms.filter(function(m){return m.d;}).length, t=ms.length, p=t?n/t:0, tk=K.key(K.today());
    var nx=null, ni=-1; ms.some(function(m,i){ if(!m.d){ nx=m; ni=i; return true; } });
    var h='<a class="kzmg2-c" href="/pages/goal?id='+encodeURIComponent(g.id)+'"><div class="kzmg2-h"><div><b>'+esc(g.name)+'</b>'+(t?'<span>'+n+' of '+t+' step'+(t===1?'':'s')+'</span>':'<span class="add">Add steps ›</span>')+'</div>'+ring(p)+'</div>';
    if(t){
      var rm='<div class="kzmg2-rm"><div class="ln"></div>';
      if(t>1&&n) rm+='<div class="lf" style="width:calc((100% - 16px) * '+(Math.min(n,t-1)/(t-1)).toFixed(3)+')"></div>';
      ms.forEach(function(m,i){ var x=t>1?i/(t-1):0; rm+='<i class="dt'+(m.d?' d':i===ni?' n':'')+'" style="left:calc(8px + (100% - 16px) * '+x.toFixed(3)+')"></i>'; });
      var end=g.by||(ms[t-1]&&ms[t-1].by); if(end) rm+='<span class="end">Goal · '+esc(fmt(end))+'</span>';
      h+=rm+'</div>';
      if(nx){ var od=nx.by&&nx.by<tk; h+='<div class="kzmg2-nx"><i></i><span>Next: '+esc(nx.t||'Next step')+'</span>'+(od?'<em class="od">Overdue</em>':nx.by?'<em>'+esc(fmt(nx.by))+'</em>':'')+'</div>'; }
    }
    return h+'</a>';
  }
  function paint(){
    var list=document.getElementById('kz-my'); if(!list) return;
    var gs=(K.goals?K.goals():[]).filter(function(g){return !g.archived;});
    var kind={}; gs.forEach(function(g){ kind[g.id]=g.kind==='long'?'goal':(g.quit||g.kind==='quit')?'quit':g.kind==='todo'?'todo':'daily'; });
    [].forEach.call(list.querySelectorAll(':scope > .kz-goal'),function(c){ var k=kind[c.getAttribute('data-goal')]; c.classList.toggle('kzmg2-d',k==='daily'); c.classList.toggle('kzmg2-q',k==='quit'); });
    var de=document.documentElement; ['goal','daily','quit'].forEach(function(t){ de.classList.toggle('kzmg2-'+t,t===tab); });
    var box=document.querySelector('.kzmg2');
    if(!box){ box=document.createElement('div'); box.className='kzmg2'; list.parentNode.insertBefore(box,list); box.addEventListener('click',function(e){ var b=e.target.closest('[data-t]'); if(!b) return; tab=b.getAttribute('data-t'); try{sessionStorage.setItem('kzmg2tab',tab);}catch(er){} box.__sig=''; paint(); }); }
    var long=gs.filter(function(g){return kind[g.id]==='goal';}), now=K.today(), y0=new Date(now.getFullYear(),0,1), y1=new Date(now.getFullYear()+1,0,1);
    var left=Math.round((y1-now)/864e5), yp=Math.round(100*(now-y0)/(y1-y0)), sh=0; try{ sh=K.daysShownUp?K.daysShownUp():0; }catch(e){}
    var cnt={goal:long.length,daily:0,quit:0}; gs.forEach(function(g){ if(kind[g.id]==='daily') cnt.daily++; if(kind[g.id]==='quit') cnt.quit++; });
    var sig=JSON.stringify([tab,left,sh,cnt,long.map(function(g){return [g.id,g.name,g.by,g.ms];})]); if(box.__sig===sig) return; box.__sig=sig;
    var h='<div class="kzmg2-seg" role="tablist">'+[['goal','Goals'],['daily','Habits'],['quit','Quit']].map(function(x){ return '<button type="button" role="tab" data-t="'+x[0]+'" class="'+(tab===x[0]?'on':'')+'" aria-selected="'+(tab===x[0])+'">'+x[1]+'</button>'; }).join('')+'</div>'+
      '<div class="kzmg2-yr"><p><span><b>'+left+'</b> days left in '+now.getFullYear()+'</span><span>'+yp+'%</span></p><div class="kzmg2-bar"><i style="width:'+yp+'%"></i></div>'+(sh?'<div class="sh"><span style="color:'+OR+'">🔥</span>'+sh+(sh===1?' day':' days')+' showed up</div>':'')+'</div>';
    if(tab==='goal') h+= long.length? long.map(card).join('') : '<div class="kzmg2-none">No goals yet. Tap + to add one and break it into steps.</div>';
    else if(!cnt[tab]) h+='<div class="kzmg2-none">'+(tab==='daily'?'No habits yet.':'Nothing you’re quitting yet.')+'</div>';
    box.innerHTML=h;
  }
  var pend=0; function tick(){ if(pend) return; pend=1; requestAnimationFrame(function(){ pend=0; try{paint()}catch(e){} }); }
  new MutationObserver(function(ms){ for(var i=0;i<ms.length;i++){ var t=ms[i].target; if(t.closest&&t.closest('.kzmg2')) continue; tick(); return; } }).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('kz:changed',function(){ var b=document.querySelector('.kzmg2'); if(b) b.__sig=''; tick(); });
  tick(); window.addEventListener('pageshow',function(){ var b=document.querySelector('.kzmg2'); if(b) b.__sig=''; tick(); });
})();}catch(kzmg2Err){setTimeout(function(){throw kzmg2Err},0)}


/* ==== kzgpflat-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: the opened goal card on My goals still showed the old mountain/forest pictures. Text and bar only now,
  // matching the stat tiles under it.
  var Q=''; for(var i=0;i<260;i++) Q+=':not(#Q)';
  var M='html body'+Q+' .kz-goal .kzgp';
  var css=M+' .kzgp-art{display:none!important}'+M+'{padding:14px 16px!important;min-height:0!important;display:block!important}'+
    M+' .kzgp-txt{display:flex!important;flex-direction:column!important;gap:4px!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important}'+
    M+' .kzgp-txt b{font:700 17px/1.25 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:#fff!important}'+
    M+' .kzgp-txt em{font:500 14px/1.3 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;font-style:normal!important}'+
    M+' .kzgp-bar{display:block!important;width:100%!important;margin-top:8px!important}'+
    'html body'+Q+' .kz-goal .kz-gx,html body'+Q+' .kz-goal .kz-gx *:not(.kzgp-bar > i){transition:none!important}'+
    'html body'+Q+' .kz-goal .kz-gx > *{flex-shrink:0!important}';   // the opening animation grows the panel's height; its cards were being squashed (flex-shrink) and the text spilled over the tiles   // Dec 6 · the card grew in over the tiles when a goal opened (an old "transition: all")
  var st=document.createElement('style'); st.id='kzgpflat-1206'; st.textContent=css; (document.head||document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmgcards-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked goals concept 1: habits and quits get cards like goals do, the last 7 days as squares,
     quits lead with a big clean-days counter, cards stagger in when you switch tabs, and the expanded view drops the
     repeated numbers and folds the note into one line (Dictate / Save only show while you're writing). */
  if (window.__kzmgcards) return; window.__kzmgcards = 1;
  var Q = ''; Q += ':not(' + Array(121).join('#Q') + ')';   /* Dec 11 · same priority as 120 separate :not(#Q), checked in one step */
  var H = 'html body #kz-main' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var R = H + ' .kz-goal.kzmg2-d,' + H + ' .kz-goal.kzmg2-q';
  function each(sfx, body) { return H + ' .kz-goal.kzmg2-d' + sfx + ',' + H + ' .kz-goal.kzmg2-q' + sfx + '{' + body + '}'; }
  var d = ''; for (var k = 0; k < 10; k++) d += H + ' .kzmgx-in > .kz-goal:nth-child(' + (k + 1) + '){animation-delay:' + (k * 0.06).toFixed(2) + 's}';
  var css = [
    each('', 'background:#141416!important;border-radius:20px!important;margin:0 0 10px!important;border:0!important;box-shadow:none!important;padding-top:14px!important;padding-bottom:14px!important'),
    each('::before', 'display:none!important'), each('::after', 'display:none!important'),
    H + ' .kz-grid.two:has(> .kzmg2-d),' + H + ' .kz-grid.two:has(> .kzmg2-q){gap:0!important;border:0!important;background:none!important}',
    each(' .kz-gdots', 'display:flex!important;gap:4px!important;align-items:center!important'),
    each(' .kz-gdots i', 'width:16px!important;height:16px!important;border-radius:5px!important;background:#26262A!important;border:0!important;box-shadow:none!important;margin:0!important;transform:none!important'),
    each(' .kz-gdots i.on', 'background:#EBC055!important'),
    each(' .kz-gdots i.today', 'background:transparent!important;box-shadow:inset 0 0 0 2px #fff!important'),
    each(' .kz-gdots i.on.today', 'background:#EBC055!important;box-shadow:inset 0 0 0 2px #fff!important'),
    H + ' .kzmgx-in > .kz-goal{animation:kzmgUp .45s cubic-bezier(.2,1,.3,1) both}', d,
    '@keyframes kzmgUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}',
    H + ' .kzmg-wk{display:flex;gap:4px;margin-top:9px}',
    H + ' .kzmg-wk{flex-wrap:nowrap!important;align-items:center}', H + ' .kzmg-wk i{flex:none;width:16px;height:16px;border-radius:5px;background:#26262A;display:block}',
    H + ' .kzmg-wk i.on{background:#EBC055}', H + ' .kzmg-wk i.td{background:transparent;box-shadow:inset 0 0 0 2px #fff}', H + ' .kzmg-wk i.on.td{background:#EBC055}',
    H + ' .kzmg-wk em{font:600 12px ' + F + '!important;font-style:normal;color:#8E8E93;margin-left:6px;align-self:center;white-space:nowrap}',
    H + ' .kzmgx-in .kzmg-wk i{animation:kzmgPop .3s both}',
    each(' .kz-gdots', 'display:none!important'),
    H + ' .kzmgq-big{display:block;font:900 34px/1.05 ' + F + ';letter-spacing:-.5px;color:#fff;margin:4px 0 2px;font-variant-numeric:tabular-nums}',
    H + ' .kzmgq-big small{font:600 14px ' + F + ';color:#8E8E93;letter-spacing:0;margin-left:4px}',
    /* expanded */
    H + ' .kz-goal .kz-gx .kzgp{background:none!important;border:0!important;box-shadow:none!important;padding:6px 4px!important}',
    H + ' .kz-goal .kz-gx .kzgv{display:flex!important;gap:8px!important}',
    H + ' .kz-goal .kz-gx .kzgv > .kzgv-t{flex:1 1 0!important;min-width:0!important}',
    H + ' .kz-goal .kz-gx .kzgv > .kzgv-t.kzmg-dup{display:none!important}',
    H + ' .kz-goal .kz-gx .kzgv-14{display:grid!important;grid-template-columns:repeat(14,1fr)!important;gap:4px!important;background:none!important;border:0!important;box-shadow:none!important;padding:4px 0!important}',
    H + ' .kz-goal .kz-gx .kzgv-14 i{width:auto!important;height:auto!important;aspect-ratio:1!important;border-radius:5px!important;background:#26262A!important;border:0!important;box-shadow:none!important;margin:0!important}',
    H + ' .kz-goal .kz-gx .kzgv-14 i.on{background:#fff!important}',
    H + ' .kz-goal .kz-gx .kzgv-14 i.today{background:transparent!important;box-shadow:inset 0 0 0 2px #fff!important}',
    H + ' .kz-goal .kz-gx .kzgv-14 i.on.today{background:#fff!important}',
    H + ' .kz-goal .kz-gx.kzmgx-open .kzgv-14 i{animation:kzmgPop .3s both}',
    '@keyframes kzmgPop{from{transform:scale(0)}}',
    H + ' .kz-goal .kz-gnote > label{display:none!important}',
    H + ' .kz-goal .kz-gnote .kz-gnbox{min-height:48px!important;height:48px!important;padding:13px 16px!important;border-radius:14px!important;font-size:15px!important;transition:height .3s!important;resize:none!important}',
    H + ' .kz-goal .kz-gnote.kzmg-typing .kz-gnbox{height:110px!important}',
    H + ' .kz-goal .kz-gnote:not(.kzmg-typing) .kz-mic,' + H + ' .kz-goal .kz-gnote:not(.kzmg-typing) .kz-gnrow{display:none!important}',
    H + ' .kz-goal .kz-gxview{background:none!important;border:0!important;box-shadow:none!important;color:#EBC976!important;-webkit-text-fill-color:#EBC976!important;font:700 15px ' + F + '!important;height:auto!important;padding:10px!important}',
    H + ' .kz-goal .kz-gxlog{background:#1F1F22!important;border:0!important;box-shadow:none!important;color:#A1A1AA!important;-webkit-text-fill-color:#A1A1AA!important;border-radius:14px!important;font:600 14px ' + F + '!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzmgcards-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function clean(id, row) {
    var K = window.KZ, c = 0;
    try { c = K.quitStats ? (K.quitStats(id) || {}).clean || 0 : 0; } catch (e) {}
    if (!c) { var t = row.textContent.match(/(\d+)\s+clean/); if (t) c = +t[1]; }
    return c;
  }
  function week(id) {
    var K = window.KZ, done = {}; try { done = (K.get('done', {}) || {})[id] || {}; } catch (e) {}
    var out = [], c = 0; for (var i = 6; i >= 0; i--) { var k = K.key(K.addDays(K.today(), -i)), on = !!done[k]; if (on) c++; out.push('<i class="' + (on ? 'on' : '') + (i === 0 ? ' td' : '') + '" style="animation-delay:' + (0.25 + (6 - i) * 0.04).toFixed(2) + 's"></i>'); }
    return { h: out.join(''), c: c };
  }
  var SEEN = {}, OPENED = {};
  function countUp(el, to) { var t0 = performance.now(); (function f(t) { var k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
  function scan() {
    q = 0;
    document.querySelectorAll('#kz-main .kz-goal.kzmg2-q').forEach(function (row) {
      var id = row.getAttribute('data-goal'), name = row.querySelector('.kz-gname'); if (!id || !name) return;
      var n = clean(id, row), big = row.querySelector('.kzmgq-big');
      if (!big) { var first = !SEEN[id]; SEEN[id] = 1; big = document.createElement('span'); big.className = 'kzmgq-big'; big.innerHTML = '<b>' + n + '</b><small>' + (n === 1 ? 'day' : 'days') + ' clean</small>'; name.parentNode.insertBefore(big, name.nextSibling);  big.__n = n; }
      else if (big.__n !== n) { big.__n = n; big.firstChild.textContent = n; big.lastChild.textContent = (n === 1 ? 'day' : 'days') + ' clean'; }
    });
    document.querySelectorAll('#kz-main .kz-goal.kzmg2-d, #kz-main .kz-goal.kzmg2-q').forEach(function (row) {
      var id = row.getAttribute('data-goal'), body = row.querySelector('.kz-gbody'); if (!id || !body) return;
      var w = week(id), q = row.classList.contains('kzmg2-q'), html = w.h + '<em>' + w.c + ' of 7' + (q ? ' clean' : '') + '</em>', el = body.querySelector('.kzmg-wk');
      if (!el) { el = document.createElement('span'); el.className = 'kzmg-wk'; var after = body.querySelector('.kzmgc-bar') || body.querySelector('.kzmgq-big') || body.querySelector('.kzmgc-sub') || body.querySelector('.kz-gname'); after.parentNode.insertBefore(el, after.nextSibling); }
      if (el.__h !== html) { el.innerHTML = html; el.__h = html; }
    });
    document.querySelectorAll('#kz-main .kz-goal .kz-gx').forEach(function (gx) {
      var ring = gx.querySelector('.kzgv-66 .kzgv-in b'), rv = ring && ring.textContent.trim(), seen = {};
      if (rv) seen[rv] = 1;
      gx.querySelectorAll('.kzgv > .kzgv-t:not(.kzgv-66)').forEach(function (t) { var b = t.querySelector('b'), v = b && b.textContent.trim(); var dup = !!(v && seen[v]); if (v) seen[v] = 1; if (t.classList.contains('kzmg-dup') !== dup) t.classList.toggle('kzmg-dup', dup); });
      var gid = gx.closest('.kz-goal') && gx.closest('.kz-goal').getAttribute('data-goal');
      if (gid && !OPENED[gid] && !gx.__kzmgo) { OPENED[gid] = 1; gx.__kzmgo = 1;  setTimeout(function () { gx.classList.remove('kzmgx-open'); }, 900); }

    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(scan); }
  new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) { var t = l[i].target; if (t.closest && (t.closest('.kzmgq-big') || t.closest('.kzmg-wk'))) continue; soon(); return; } }).observe(document.documentElement, { childList: true, subtree: true });
  function stagger() { var g = document.querySelector('#kz-main .kz-grid.two'); if (!g) return; g.classList.remove('kzmgx-in'); void g.offsetWidth; g.classList.add('kzmgx-in'); setTimeout(function () { g.classList.remove('kzmgx-in'); }, 1400); }

  function typing(e) { var n = e.target.closest && e.target.closest('.kz-gnote'); if (!n) return; var box = n.querySelector('.kz-gnbox'); var on = e.type === 'focusin' || !!(box && box.value.trim()); n.classList.toggle('kzmg-typing', on); }
  document.addEventListener('focusin', typing); document.addEventListener('focusout', function (e) { setTimeout(function () { typing(e); }, 150); });
  soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzmgcalm-1208 ==== */ ;try{(function(){/* Dec 8 · the founder: My goals animations felt glitchy (Goals, Habits, Quit all static now) and habit/quit cards drop the coloured wash. */var st=document.createElement('style');st.id='kzmgcalm';st.textContent='html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal *,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kzmg2-c,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kzmg2-c *{animation:none!important}html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-d,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-q{background:#141416!important;background-image:none!important}html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-d::before,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-q::before,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-d::after,html body #kz-main:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) .kz-goal.kzmg2-q::after{display:none!important;background:none!important}';(document.head||document.documentElement).appendChild(st);})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzmg3-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder picked the clean My goals mockup. One row per goal, habit or quit: its area colour marks it (side bar,
     week squares, progress), orange only for actions. No check circles, timers or expanding cards here (Today does checking,
     the goal page holds the detail). Swipe a row left for Edit / Delete, or tap Edit for edit, delete and reorder on every row.
     Habit and quit numbers are read from the app's own cards (kept hidden), and Edit / Delete press those cards' own buttons,
     so the numbers, the edit sheet and the "Archive or delete" choice are exactly the app's. */
  if (window.__kzmg3) return; window.__kzmg3 = 1;
  var K = window.KZ; if (!K || !document.getElementById('kz-my') && !/goals/.test(location.pathname)) return;
  var Q = ''; Q += ':not(' + Array(301).join('#Q') + ')';   /* Dec 11 · same priority as 300 separate :not(#Q), checked in one step */
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', OR = '#EBC055';
  var css =
    'html.kzmg3 body' + Q + ' #kz-my > .kz-goal{display:none!important}' +
    'html.kzmg3 body' + Q + ' .kzmg2 > .kzmg2-c, html.kzmg3 body' + Q + ' .kzmg2 > .kzmg2-none{display:none!important}' +
    'html.kzmg3 body' + Q + ' .kzmg2-bar i{background:#5A5A5E!important}' +
    '.kzmg3{font-family:' + F + ';color:#fff;margin:-12px 0 6px}' +
    '.kzmg3-bar{display:flex;align-items:center;justify-content:space-between;margin:4px 2px 10px;font:500 14px/1 ' + F + ';color:#8E8E93}' +
    '.kzmg3-bar button{background:none;border:0;color:' + OR + ';font:600 16px/1 ' + F + ';padding:10px 0 10px 16px;cursor:pointer}' +
    '.kzmg3-list{display:flex;flex-direction:column;gap:10px}' +
    '.kzmg3-row{position:relative;border-radius:18px;overflow:hidden}' +
    '.kzmg3-acts{position:absolute;top:0;right:0;bottom:0;display:flex;visibility:hidden}.kzmg3-row.op .kzmg3-acts{visibility:visible}' +
    '.kzmg3-acts button{width:78px;border:0;color:#fff;font:600 14px/1.2 ' + F + ';cursor:pointer}' +
    '.kzmg3-acts .ed{background:#3A3A3C}.kzmg3-acts .dl{background:#C93B32}' +
    '.kzmg3-f{position:relative;display:flex;align-items:center;gap:14px;background:#161618;padding:15px 16px 15px 18px;color:#fff;text-decoration:none;-webkit-user-drag:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transition:transform .28s cubic-bezier(.2,.9,.3,1);touch-action:pan-y;-webkit-tap-highlight-color:transparent}' +
    '.kzmg3-f::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:var(--c)}' +
    '.kzmg3-f:active{background:#1B1B1E}' +
    '.kzmg3-m{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px}' +
    '.kzmg3-n{font:600 17px/1.25 ' + F + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.kzmg3-s{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font:500 13.5px/1.3 ' + F + ';color:#8E8E93}' +
    '.kzmg3-a{display:inline-flex;align-items:center;gap:6px;color:var(--c)}.kzmg3-a::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--c)}' +
    '.kzmg3-s .od{color:' + OR + '}' +
    '.kzmg3-w{display:flex;gap:4px}.kzmg3-w i{width:12px;height:12px;border-radius:4px;background:#2C2C2E}.kzmg3-w i.y{background:var(--c)}.kzmg3-w i.t{background:none;box-shadow:inset 0 0 0 1.5px #636366}.kzmg3-w i.t.y{background:var(--c);box-shadow:none}' +
    '.kzmg3-p{height:5px;border-radius:3px;background:#2C2C2E;overflow:hidden}.kzmg3-p i{display:block;height:100%;border-radius:3px;background:var(--c)}' +
    '.kzmg3-r{flex:none;text-align:right;font:700 22px/1 ' + F + ';letter-spacing:-.01em}.kzmg3-r small{display:block;margin-top:4px;font:500 12px/1.2 ' + F + ';color:#8E8E93;letter-spacing:0}' +
    '.kzmg3-r small.add{color:' + OR + '}' +
    '.kzmg3-min,.kzmg3-pen,.kzmg3-mv{display:none}' +
    '.kzmg3.edit .kzmg3-min{display:block;flex:none;width:24px;height:24px;border-radius:50%;border:0;padding:0;background:#FF5B4F;color:#fff;font:700 18px/24px ' + F + ';cursor:pointer}' +
    '.kzmg3.edit .kzmg3-pen{display:block;flex:none;border:0;border-radius:12px;background:#2C2C2E;color:#fff;font:600 14px/1 ' + F + ';padding:10px 12px;cursor:pointer}' +
    '.kzmg3.edit .kzmg3-mv{display:flex;flex-direction:column;gap:2px;flex:none}' +
    '.kzmg3-mv button{width:30px;height:22px;border:0;border-radius:7px;background:#232326;color:#A1A1AA;font:700 12px/1 ' + F + ';padding:0;cursor:pointer}.kzmg3-mv button:disabled{opacity:.3}' +
    '.kzmg3.edit .kzmg3-r{display:none}' +
    '.kzmg3-none{background:#111;border-radius:18px;padding:18px;color:#8E8E93;font:500 15px/1.4 ' + F + '}' +
    '.kzmg3-sh{position:fixed;inset:0;z-index:2000;background:rgba(0,0,0,0);display:flex;align-items:flex-end;transition:background .2s}.kzmg3-sh.on{background:rgba(0,0,0,.6)}' +
    '.kzmg3-shin{width:100%;background:#1C1C1E;border-radius:24px 24px 0 0;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 18px);font-family:' + F + ';transform:translateY(100%);transition:transform .25s cubic-bezier(.2,.9,.3,1)}.kzmg3-sh.on .kzmg3-shin{transform:none}' +
    '.kzmg3-shin b{display:block;color:#fff;font:700 19px/1.3 ' + F + ';margin-bottom:6px}.kzmg3-shin span{display:block;color:#8E8E93;font:500 15px/1.4 ' + F + ';margin-bottom:16px}' +
    '.kzmg3-shin button{display:block;width:100%;min-height:52px;margin-top:8px;border:0;border-radius:14px;font:600 17px/1 ' + F + ';cursor:pointer}' +
    '.kzmg3-shin .ar{background:#2C2C2E;color:#fff}.kzmg3-shin .de{background:#C93B32;color:#fff}.kzmg3-shin .no{background:none;color:#8E8E93}' +
    '@media (prefers-reduced-motion:reduce){.kzmg3-f{transition:none}}';
  var st = document.createElement('style'); st.id = 'kzmg3-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  document.documentElement.classList.add('kzmg3');

  var editing = false, openRow = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tab() { var de = document.documentElement; return de.classList.contains('kzmg2-daily') ? 'daily' : de.classList.contains('kzmg2-quit') ? 'quit' : 'goal'; }
  function kindOf(g) { return g.kind === 'long' ? 'goal' : (g.quit || g.kind === 'quit') ? 'quit' : g.kind === 'todo' ? 'todo' : 'daily'; }
  function area(g) { var p = null; try { p = K.pillar(g.path); } catch (e) {} return p ? { n: p.name, c: p.c2 || '#8E8E93' } : { n: '', c: '#8E8E93' }; }
  function fmt(s) { try { return K.bd && K.bd.fmtYM ? K.bd.fmtYM(s) : s; } catch (e) { return s || ''; } }
  function card(id) { return document.querySelector('#kz-my > .kz-goal[data-goal="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); }
  function weekOf(c) {   // the app's own last-7-days dots on its card
    var d = c && c.querySelector('.kz-gdots'); if (!d) return null;
    return [].map.call(d.querySelectorAll('i'), function (i) { return (i.classList.contains('on') ? 'y' : '') + (i.classList.contains('today') ? ' t' : ''); });
  }
  function rowHTML(g, k, i, n) {
    var a = area(g), c = card(g.id), body = '', side = '', subx = '';
    if (k === 'goal') {
      var ms = g.ms || [], dn = ms.filter(function (m) { return m.d; }).length, t = ms.length, p = t ? Math.round(100 * dn / t) : 0, tk = K.key(K.today());
      var nx = null; ms.some(function (m) { if (!m.d) { nx = m; return true; } });
      body = '<span class="kzmg3-p"><i style="width:' + p + '%"></i></span>';
      subx = !t ? 'No steps yet' : nx ? (nx.by && nx.by < tk ? '<span class="od">Next step overdue</span>' : 'Next: ' + esc(nx.t || 'Next step') + (nx.by ? ' · ' + esc(fmt(nx.by)) : '')) : 'All steps done';
      side = p + '%<small' + (t ? '' : ' class="add"') + '>' + (t ? dn + ' of ' + t + ' step' + (t === 1 ? '' : 's') : 'Add steps') + '</small>';
    } else {
      var w = weekOf(c) || [], on = w.filter(function (x) { return /y/.test(x); }).length, txt = c ? c.textContent : '';
      body = w.length ? '<span class="kzmg3-w">' + w.map(function (x) { return '<i class="' + x + '"></i>'; }).join('') + '</span>' : '';
      if (k === 'quit') {
        var m = txt.match(/(\d+)\s*days?\s*clean/i), dc = m ? +m[1] : 0;
        try { var qs = K.quitStats && K.quitStats(g.id); if (qs && typeof qs.clean === 'number') dc = qs.clean; } catch (e) {}   // Dec 10: same count as Today and the quit page
        subx = on + ' of 7 clean this week'; side = dc + '<small>' + (dc === 1 ? 'day clean' : 'days clean') + '</small>';
      } else {
        var run = null; try { run = K.k66 && K.k66.state && K.k66.state().run; } catch (e) {} var kd = c && c.querySelector('.kzmgc-sub'), k66 = run && run.goal === g.id && kd && /of 66/.test(kd.textContent) ? kd.textContent.trim() : '';
        subx = k66 ? 'Kaizen 66 · ' + esc(k66) : on + ' of 7 this week';
        var s = 0; try { var d = (K.get('done', {}) || {})[g.id] || {}, td = K.today(), j = d[K.key(td)] ? 0 : 1; for (; j < 400; j++) { if (d[K.key(K.addDays(td, -j))]) s++; else break; } } catch (e) {}
        side = (s >= 2 ? s + '<small>in a row</small>' : on + '<small>of 7</small>');
      }
    }
    return '<div class="kzmg3-row" data-id="' + esc(g.id) + '"><div class="kzmg3-acts"><button type="button" class="ed">Edit</button><button type="button" class="dl">Delete</button></div>' +
      '<a class="kzmg3-f" draggable="false" href="/pages/goal?id=' + encodeURIComponent(g.id) + '" style="--c:' + a.c + '">' +
      '<button type="button" class="kzmg3-min" aria-label="Delete ' + esc(g.name) + '">−</button>' +
      '<span class="kzmg3-m"><span class="kzmg3-n">' + esc(g.name) + '</span>' + body +
      '<span class="kzmg3-s">' + (a.n ? '<span class="kzmg3-a">' + esc(a.n) + '</span>' : '') + '<span>' + subx + '</span></span></span>' +
      '<span class="kzmg3-r">' + side + '</span>' +
      '<span class="kzmg3-mv"><button type="button" data-mv="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>▲</button><button type="button" data-mv="1" aria-label="Move down"' + (i === n - 1 ? ' disabled' : '') + '>▼</button></span>' +
      '<button type="button" class="kzmg3-pen">Edit</button></a></div>';
  }
  function ordered(k) {   // the order the app keeps (its cards are in that order)
    var gs = (K.goals ? K.goals() : []).filter(function (g) { return !g.archived && kindOf(g) === k; }), pos = {};
    [].forEach.call(document.querySelectorAll('#kz-my > .kz-goal[data-goal]'), function (c, i) { pos[c.getAttribute('data-goal')] = i; });
    return gs.sort(function (a, b) { return (pos[a.id] == null ? 1e9 : pos[a.id]) - (pos[b.id] == null ? 1e9 : pos[b.id]); });
  }
  var box = null, sig = '';
  function paint() {
    var top = document.querySelector('.kzmg2'); if (!top) return;
    if (!box || !box.isConnected) { box = document.createElement('div'); box.className = 'kzmg3'; top.parentNode.insertBefore(box, top.nextSibling); bind(); sig = ''; }
    var k = tab(), gs = ordered(k);
    var label = { goal: ['goal', 'goals'], daily: ['habit', 'habits'], quit: ['thing you’re quitting', 'things you’re quitting'] }[k];
    var rows = gs.map(function (g, i) { return rowHTML(g, k, i, gs.length); }).join('');
    var h = '<div class="kzmg3-bar"><span>' + gs.length + ' ' + (gs.length === 1 ? label[0] : label[1]) + '</span>' + (gs.length ? '<button type="button" class="kzmg3-edit">' + (editing ? 'Done' : 'Edit') + '</button>' : '') + '</div>' +
      (gs.length ? '<div class="kzmg3-list">' + rows + '</div>' : '<div class="kzmg3-none">' + (k === 'goal' ? 'No goals yet. Tap + to add one and break it into steps.' : k === 'daily' ? 'No habits yet. Tap + to add one.' : 'Nothing you’re quitting yet.') + '</div>');
    var s2 = k + '|' + editing + '|' + h; if (s2 === sig) return; sig = s2;
    openRow = null; box.innerHTML = h; box.classList.toggle('edit', editing);
  }
  // full order of every goal (the app's cards are in it); swap this one with its neighbour of the same kind, then save
  function move(id, dir) {
    var all = [].map.call(document.querySelectorAll('#kz-my > .kz-goal[data-goal]'), function (c) { return c.getAttribute('data-goal'); });
    (K.goals ? K.goals() : []).forEach(function (g) { if (all.indexOf(g.id) < 0) all.push(g.id); });
    var same = ordered(tab()).map(function (g) { return g.id; }), i = same.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= same.length) return;
    var a = all.indexOf(id), b = all.indexOf(same[j]); all[a] = same[j]; all[b] = id;
    try { K.setGoalOrder(all); } catch (e) {}
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (e) {}
    sig = ''; setTimeout(paint, 80);
  }
  // Archive or delete, with the same calls the app's own card menu makes
  function askDelete(id) {
    var g = (K.goals() || []).filter(function (x) { return x.id === id; })[0]; if (!g) return;
    var sh = document.createElement('div'); sh.className = 'kzmg3-sh';
    sh.innerHTML = '<div class="kzmg3-shin" role="dialog" aria-modal="true"><b>Archive or delete “' + esc(g.name) + '”?</b>' +
      '<span>Archive keeps it and its history in Archived goals, so you can bring it back. Delete removes it for good.</span>' +
      '<button type="button" data-a="arch" class="ar">Archive</button><button type="button" data-a="del" class="de">Delete for good</button><button type="button" data-a="no" class="no">Cancel</button></div>';
    document.body.appendChild(sh); requestAnimationFrame(function () { sh.classList.add('on'); });
    var close = function () { sh.classList.remove('on'); setTimeout(function () { sh.remove(); }, 220); };
    sh.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b && e.target !== sh) return; var a = b ? b.getAttribute('data-a') : 'no'; close(); if (a === 'no') return;
      setTimeout(function () {
        try { if (a === 'arch') { K.archiveGoal(id); K.track && K.track('kz_goal_archived'); } else { K.removeGoal(id); K.track && K.track('kz_goal_deleted'); } } catch (er) {}
        document.dispatchEvent(new CustomEvent('kz:changed')); sig = ''; paint();
      }, 120);
    });
  }
  function press(id, sel) { var c = card(id), b = c && c.querySelector(sel); if (b) { b.click(); return true; } return false; }
  function shut(r) { r = r || openRow; if (!r) return; var f = r.querySelector('.kzmg3-f'); f.style.transform = ''; setTimeout(function () { if (openRow !== r) r.classList.remove('op'); }, 300); if (openRow === r) openRow = null; }
  function bind() {
    box.addEventListener('click', function (e) {
      var t = e.target;
      if (t.closest('.kzmg3-edit')) { e.preventDefault(); editing = !editing; if (openRow) shut(); sig = ''; paint(); return; }
      var r = t.closest('.kzmg3-row'); if (!r) return; var id = r.getAttribute('data-id');
      if (t.closest('.dl,.kzmg3-min')) { e.preventDefault(); shut(r); askDelete(id); return; }
      if (t.closest('.ed,.kzmg3-pen')) { e.preventDefault(); shut(r); if (!press(id, '[data-kz-edit]')) location.href = '/pages/goal?id=' + encodeURIComponent(id); return; }
      var mv = t.closest('[data-mv]'); if (mv) { e.preventDefault(); move(id, +mv.getAttribute('data-mv')); return; }
      if (openRow === r || editing) { e.preventDefault(); if (openRow === r) shut(r); }
    });
    // swipe left to show Edit / Delete
    box.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('.kzmg3-f')) e.preventDefault(); });
    var cur = null, sx = 0, sy = 0, dx = 0, drag = false, base = 0;
    box.addEventListener('pointerdown', function (e) { if (editing) return; var f = e.target.closest('.kzmg3-f'); if (!f || e.target.closest('button')) return; cur = f; sx = e.clientX; sy = e.clientY; dx = 0; drag = false; base = openRow && openRow.contains(f) ? -156 : 0; });
    addEventListener('pointermove', function (e) { if (!cur) return; var x = e.clientX - sx, y = e.clientY - sy;
      if (!drag) { if (Math.abs(y) > 10 && Math.abs(y) > Math.abs(x)) { cur = null; return; } if (Math.abs(x) > 8) { drag = true; cur.style.transition = 'none'; var r = cur.closest('.kzmg3-row'); r.classList.add('op'); if (openRow && openRow !== r) shut(); } }
      if (drag) { dx = Math.max(-170, Math.min(0, base + x)); cur.style.transform = 'translateX(' + dx + 'px)'; } }, { passive: true });
    function up() { if (!cur) return; var f = cur, r = f.closest('.kzmg3-row'); f.style.transition = '';
      if (drag) { if (dx < -60) { f.style.transform = 'translateX(-156px)'; openRow = r; try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (e) {} } else shut(r);
        var stop = function (ev) { ev.preventDefault(); ev.stopPropagation(); }; addEventListener('click', stop, true); setTimeout(function () { removeEventListener('click', stop, true); }, 0); }
      cur = null; }
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  var pend = 0; function tick() { if (pend) return; pend = 1; requestAnimationFrame(function () { pend = 0; try { paint(); } catch (e) {} }); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (box && box.contains(t)) continue; tick(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('kz:changed', function () { sig = ''; tick(); });
  window.addEventListener('pageshow', function () { sig = ''; tick(); });
  tick();
})();}catch(kzmg3Err){setTimeout(function(){throw kzmg3Err},0)}
