
/* ==== kzdictsafe-1221 ==== */ ;try{(function(){
/* Dec 21 · the founder: dictating a Quick note, a pause must never erase what's already there. Words only get added while you talk;
   deleting is only ever you, with the keyboard. Apple's recognizer sometimes starts its running text over after a pause without
   marking the earlier words as final; when the new text is shorter and doesn't pick up where the old one was, the old words are
   kept first. If you type or delete while it listens, your edit stays and the talking continues after it. */
  if (window.KZdict) return;
  function words(s){ return String(s || '').toLowerCase().split(/[^a-z0-9\u00c0-\u024f']+/).filter(Boolean); }
  // Dec 22 · the founder: "it still deletes stuff when I pause". The old check only looked at length, so "Milk" (pause) "eggs" replaced Milk.
  // Now: new text that shares less than half of the old words is a new start, and the old words are kept.
  function near(x, y){ return x === y || (x.length > 2 && y.length > 2 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)); }
  function shared(a, b){ var p = [], i, j; for (i = 0; i <= b.length; i++) p.push(0); for (i = 0; i < a.length; i++) { var d = 0; for (j = 0; j < b.length; j++) { var t = p[j + 1]; p[j + 1] = near(a[i], b[j]) ? d + 1 : Math.max(p[j + 1], p[j]); d = t; } } return p[b.length]; }
  function starts(l, h){ if (!h.length || h.length > l.length) return false; for (var i = 0; i < h.length; i++) if (!near(h[i], l[i])) return false; return true; }
  function restarted(a, b, pause){ if (!a.length) return false; if (!b.length) return true; if (starts(b, a)) return false; if (a.length === 1) return pause && b[0].charAt(0) !== a[0].charAt(0); if (b.length <= a.length - 3) return true; if (pause && b.length < a.length && a.length > 2 && shared(a, b) < a.length - 1) return true; return shared(a, b) / a.length < .5; }
  // Dec 21 · the founder: the text box follows your words while you speak, so the newest line never runs off the bottom.
  // It lets go while your finger is on the text, so you can still scroll back to read.
  window.KZfollow = window.KZfollow || function (ta) {
    if (!ta.__kzfl) { ta.__kzfl = 1; ta.addEventListener('touchstart', function () { ta.__kzhold = 1; }, { passive: true }); ['touchend', 'touchcancel'].forEach(function (e) { ta.addEventListener(e, function () { ta.__kzhold = 0; }, { passive: true }); }); }
    var go = function () { if (!ta.__kzhold) ta.scrollTop = ta.scrollHeight; }; go(); requestAnimationFrame(function () { go(); requestAnimationFrame(go); });
  };
  // rec.__exact: Apple's new engine says itself what is final, so nothing is guessed. rec.__from: where the spoken part starts.
  // rec.__fmt: Quick note shows the finished part tidied (lists and all) while you talk. rec.__raw: the spoken words as heard.
  window.KZdict = function (rec, ta, base, fin, mid) {
    if (rec.__shown != null && ta.value !== rec.__shown) {   // you edited the text while it was listening: your edit is the new starting point
      var v = ta.value, old0 = rec.__mid || '';
      base = old0 && v.slice(-old0.length) === old0 ? v.slice(0, v.length - old0.length) : v;
      if (base && !/\s$/.test(base)) base += ' ';
      rec.__mid = ''; rec.__com = []; if (rec.__from != null) rec.__from = base.length;
    }
    var now = Date.now(), pause = now - (rec.__at || now) > 700, old = rec.__mid || '', a = words(old), com = rec.__com = rec.__com || [];
    if (fin || mid) rec.__at = now;
    // Apple may repeat words that were already kept: take the kept copy out, the new text holds them
    var again = function (t) { if (rec.__exact) return; var w = words(t), k, had; for (k = 0; k < com.length; k++) { had = com.slice(k); var hw = words(had.join(' ')); if (hw.length > 1 && starts(w, hw)) { var tail = had.join(' ') + ' '; if (base.slice(-tail.length) === tail) { base = base.slice(0, base.length - tail.length); com.length = k; } return; } } };
    var keep = function (t) { t = t.trim(); if (!t) return; base += t + ' '; com.push(t); };
    if (fin) { if (!rec.__exact && old.trim() && restarted(a, words(fin), pause)) keep(old); again(fin); keep(fin); old = ''; a = []; }
    if (mid) { if (!rec.__exact && old.trim() && restarted(a, words(mid), pause)) keep(old); again(mid); }
    rec.__mid = mid || (fin ? '' : old);
    var from = rec.__from, pre = from != null ? base.slice(0, from) : '', said = from != null ? base.slice(from) : '';
    rec.__raw = said + rec.__mid;
    ta.value = rec.__fmt && window.KZtidy && said.trim() ? pre + window.KZtidy(said) + (rec.__mid ? ' ' + rec.__mid.replace(/^\s+/, '') : ' ') : base + rec.__mid;
    rec.__shown = rec.__last = ta.value; window.KZfollow(ta);
    return base;
  };
  // the words to listen for: names of habits, goals, to-dos and areas, so Apple's recognizer spells them right
  window.KZhints = function () {
    var K = window.KZ, o = ['Kaizen', 'bullet point', 'to-do'], add = function (t) { t = String(t || '').trim(); if (t && t.length <= 40 && o.indexOf(t) < 0) o.push(t); };
    try { add(K.get('name', '')); (K.PATHS || []).forEach(function (p) { add(p.name); }); (K.get('goals', []) || []).forEach(function (g) { if (!g.archived) add(g.name); }); (K.get('todos', []) || []).slice(-30).forEach(function (t) { add(t.txt); }); } catch (e) {} return o.slice(0, 80);
  };
})();}catch(e){setTimeout(function(){throw e},0)}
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
      var g0 = goal(s.run.goal) || {}, w = { goal: s.run.goal, start: s.run.start, end: e.end, days: LEN, shields: e.used, won: 1, name: g0.name || '', kind: g0.kind || '' };   // Dec 10: name kept for Achievements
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
    // Dec 9 · the founder: the start screen in the new look. Same buttons and data hooks as before, new layout.
    var kindOf = function (g) { return (g.quit || g.kind === 'quit') ? 'Quitting' : 'Daily habit'; };
    var rows = gs.map(function (g) { var p = null; try { p = K.pillar && K.pillar(g.path); } catch (e) {}
      return '<button type="button" class="kz66-g' + (g.id === pick ? ' sel' : '') + '" data-k66-pick="' + esc(g.id) + '" aria-pressed="' + (g.id === pick) + '">' +
        '<span class="v2-dot" style="background:' + esc((p && p.c2) || '#8E8E93') + '"></span><span class="v2-t"><b>' + esc(g.name) + '</b><small>' + kindOf(g) + (p && p.name ? ' · ' + esc(p.name) : '') + '</small></span><i class="v2-r" aria-hidden="true"></i></button>'; }).join('');
    var st = startFor(pick), today = st === tk();
    // Dec 11 · the founder: cleaner icons (the medal's "1" sat off centre and was cut off), no flag (it's gone), no bar chart up top,
    // and it "becomes part of you" (it might be a goal or a quit, not only a habit)
    var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
    var IC = {
      c: SV + '<circle cx="12" cy="12" r="8.5"/><path d="M8.2 12.3l2.6 2.6 5-5.4"/></svg>',
      f: SV + '<path d="M12 20.5s-6.2-5.6-6.2-10.2a6.2 6.2 0 0 1 12.4 0c0 4.6-6.2 10.2-6.2 10.2Z"/><circle cx="12" cy="10.3" r="2.2"/></svg>',
      r: SV + '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.8h3.8"/></svg>',
      m: SV + '<path d="M8.6 3.5h6.8l-2.2 5.2h-2.4z"/><circle cx="12" cy="14.6" r="5.6"/><path d="M12 12.2l.75 1.55 1.7.22-1.25 1.18.32 1.68L12 16.02l-1.52.81.32-1.68-1.25-1.18 1.7-.22z" fill="currentColor" stroke-width="1"/></svg>'
    };
    open(X + '<div class="v2-hd v2-hd-s">' +
      '<div class="v2-k">Focus Habit</div><h2>Pick one habit to focus on</h2><p>Check it off each day and your tree grows. A missed day only pauses it.</p></div>' +
      '<p class="v2-cap">Pick a habit or a quit</p><div class="kz66-list v2-list">' + rows + '</div>' +
      '<p class="v2-cap">How it works</p><ul class="v2-rules">' +
      '<li><i>' + IC.c + '</i><span>Check in each day you stick with it. Day 66 is the summit.</span></li>' +
      '<li><i class="g">' + IC.f + '</i><span>Day 7, 11, 22, 33, 44 and 55 are checkpoints along the way.</span></li>' +
      '<li><i class="w">' + IC.r + '</i><span>Miss a day and nothing resets. Pick up where you left off.</span></li>' +
      '<li><i class="g">' + IC.m + '</i><span>Reach day 66 and your full tree is saved in Growth.</span></li></ul>' +
      '<div class="v2-foot"><button type="button" class="kz66-go v2-go" data-k66="start" data-k66-focus>' + startLabel(st) + '</button>' +
      '<p data-k66-end>' + endLabel(st) + '</p></div>', 'kz66-sheet kz66v2');
    v2css();
  }
  function v2css() {
    if (document.getElementById('kz66v2-css')) return;
    var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
    var R = 'html body' + Q + ' .kz66v2', F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
    var c = document.createElement('style'); c.id = 'kz66v2-css'; c.textContent = [
      R + '{background:#000!important}',
      R + ' .kz66-in{max-width:480px!important;margin:0 auto!important;padding:calc(env(safe-area-inset-top) + 14px) 20px calc(env(safe-area-inset-bottom) + 20px)!important;text-align:left!important;font-family:' + F + '!important;overflow-y:auto!important;max-height:100%!important;box-sizing:border-box!important}',
      R + ' .kz66-x{position:absolute!important;top:calc(env(safe-area-inset-top) + 10px)!important;right:16px!important;width:36px!important;height:36px!important;border-radius:18px!important;background:rgba(255,255,255,.1)!important;border:0!important;display:flex!important;align-items:center!important;justify-content:center!important;color:#fff!important;z-index:2}',
      R + ' .kz66-x svg{width:16px!important;height:16px!important;stroke:currentColor!important;stroke-width:2.6!important;fill:none!important}',
      R + ' .v2-hd{position:relative;margin:6px 0 18px;padding:18px 18px 20px;border-radius:24px;overflow:hidden;background:radial-gradient(120% 120% at 100% 0%,rgba(235,192,85,.22),transparent 60%),#141416;border:1px solid rgba(235,192,85,.22)}',
      R + ' .v2-bars{display:flex;align-items:flex-end;gap:4px;height:60px;margin:0 0 14px;position:relative}',
      R + ' .v2-bars i{flex:1;border-radius:3px;background:linear-gradient(#3a3a3e,#1f1f22)}',
      R + ' .v2-bars i.cp{background:none;box-shadow:inset 0 0 0 1.5px #D9B44A}',
      R + ' .v2-bars i:nth-child(-n+3){background:linear-gradient(#EBC567,#EBBC46)}',
      R + ' .v2-flag{position:absolute;right:-2px;top:-6px;width:20px;height:14px;border-radius:2px;background:#000;box-shadow:0 0 0 1px rgba(255,255,255,.3);}',
      R + ' .v2-flag::after{content:"";position:absolute;right:-2px;top:0;width:2px;height:30px;border-radius:1px;background:#fff}',
      R + ' .v2-k{font:700 13px/1 ' + F + ';color:#EBC055;margin:0 0 8px}',
      R + ' .v2-hd h2{margin:0!important;font:800 25px/1.15 ' + F + '!important;letter-spacing:-.02em!important;color:#fff!important;text-align:left!important}',
      R + ' .v2-hd p{margin:8px 0 0!important;font:400 15px/1.4 ' + F + '!important;color:rgba(235,235,245,.7)!important;text-align:left!important}',
      R + ' .v2-cap{margin:18px 4px 8px!important;font:600 13px/1 ' + F + '!important;letter-spacing:0!important;text-transform:none!important;color:rgba(235,235,245,.55)!important}',
      R + ' .v2-list{display:flex!important;flex-direction:column!important;gap:8px!important;margin:0!important}',
      R + ' .v2-list .kz66-g{display:flex!important;align-items:center!important;gap:12px!important;width:100%!important;min-height:62px!important;padding:12px 14px!important;border-radius:16px!important;background:#1C1C1E!important;border:1px solid transparent!important;box-shadow:none!important;text-align:left!important;color:#fff!important;transition:border-color .2s,background .2s}',
      R + ' .v2-list .kz66-g.sel{border-color:#EBC055!important;background:color-mix(in srgb,#EBC055 10%,#1C1C1E)!important}',
      R + ' .v2-dot{flex:0 0 10px;width:10px;height:10px;border-radius:5px}',
      R + ' .v2-t{flex:1;min-width:0;display:block}',
      R + ' .v2-t b{display:block;font:650 16px/1.25 ' + F + ';color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      R + ' .v2-t small{display:block;margin-top:2px;font:400 13px/1.2 ' + F + ';color:rgba(235,235,245,.5)}',
      R + ' .v2-r{flex:0 0 22px;width:22px;height:22px;border-radius:11px;box-sizing:border-box;border:2px solid #48484A;background:none!important}',
      R + ' .kz66-g.sel .v2-r{border:6px solid #EBC055}',
      R + ' .kz66-g .kz66-gt,' + R + ' .kz66-g > i:not(.v2-r){display:none!important}',
      R + ' .v2-rules{list-style:none!important;margin:0!important;padding:4px 14px!important;border-radius:16px;background:#1C1C1E}',
      R + ' .v2-rules li{display:flex!important;align-items:flex-start!important;gap:12px!important;padding:12px 0!important;margin:0!important;border-bottom:1px solid rgba(255,255,255,.06)}',
      R + ' .v2-rules li:last-child{border-bottom:0}',
      R + ' .v2-rules li > i{flex:0 0 28px;width:28px;height:28px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:rgba(235,192,85,.16);color:#EBC055}',
      R + ' .v2-rules li > i.g{background:rgba(217,180,74,.16);color:#D9B44A}',
      R + ' .v2-rules li > i.w{background:rgba(48,209,88,.14);color:#30D158}',
      R + ' .v2-rules li > i svg{width:16px;height:16px}',
      R + ' .v2-rules li span{flex:1;font:400 15px/1.4 ' + F + '!important;color:rgba(235,235,245,.85)!important;display:block!important;visibility:visible!important}',
      R + ' .v2-foot{margin-top:20px}',
      R + ' .v2-go{display:block!important;width:100%!important;height:54px!important;border-radius:16px!important;border:0!important;background:linear-gradient(180deg,#EBC35F,#DFB344)!important;color:#000!important;font:700 17px/1 ' + F + '!important;box-shadow:0 8px 24px rgba(235,192,85,.3)!important;text-shadow:none!important}',
      R + ' .v2-go:active{transform:scale(.98)}',
      R + ' .v2-hd{margin-top:46px!important}',
      R + ' .v2-cap{text-align:left!important}',
      R + ' .kz66-list.v2-list{background:none!important;padding:0!important;border:0!important;box-shadow:none!important;border-radius:0!important}',
      R + ' .v2-r,' + R + ' .kz66-g.sel .v2-r{background:none!important;box-shadow:none!important}',
      R + ' .v2-r::before,' + R + ' .v2-r::after{content:none!important;display:none!important}',
      R + ' .v2-go{max-width:none!important;margin:0!important}',
      R + ' .v2-foot p{margin:12px 0 0!important;text-align:center!important;font:400 13px/1.3 ' + F + '!important;color:rgba(235,235,245,.5)!important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(c);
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
  // Dec 15 · perf-cleanup step 1 (C): on Today the old finish layer was never seen. kzelev hides it
  // (.kz66-over.kz66-won{display:none}) and shows its own Summit sheet. A browser check of the 66th check-off from the card,
  // from the row and after a reload found it visible 0 times. What it did besides the layer stays exactly as it was:
  // it waits for the other pop-ups, gives the win buzz, then clears the pending moment and saves (kz:k66).
  // The old layer code is in _to_delete/step1-today/kz66-1102.from-index.js.
  function moment() {
    var s = store(), p = s.pending; if (!p || layer) return;
    if (document.querySelector('.kz-qcard, .kz-reveal:not([hidden]), .kz-p3, .kz-p4, .kz-twelcome, #kz-welcome:not([hidden])')) { setTimeout(moment, 1500); return; } // after the other pop-ups
    var r = p.rec; if (p.kind === 'won') buzz(2);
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
  // Dec 15 · perf-cleanup step 1: the old Kaizen 66 card (.kz66-card) is retired (the 66 card is the grid now, kzelev).
  // Today no longer builds it (it was always hidden); the run is still settled on every paint, exactly as before.
  // The old card code is in _to_delete/step1-today/kz66-1102.from-index.js.
  function todayCard() {
    if (!document.getElementById('kz-today-s1')) return;
    if (store().run) settle();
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
    // Dec 11 · measures everything first, then marks the panels in one go (marking inside the loop made the phone restyle the
    // page before each next measurement). A panel inside one marked in this same pass is skipped, as before.
    var els = document.body.querySelectorAll(SEL), add = [];
    var inNew = function (el) { for (var e = el.parentElement; e; e = e.parentElement) if (e.__kzaNew) return true; return false; };
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (el.classList.contains('kzs-auto') || el.__kza || el.__kzn === el.className) continue;   // Oct 28: a panel already judged not-flat is skipped until its class changes
      if (el.matches(SURF)) { el.__kza = 1; continue; }
      var bw = el.offsetWidth, bh = el.offsetHeight; if (bw < 140 || bh < 40) continue;
      var cs = getComputedStyle(el); if (!flat(cs) || parseFloat(cs.borderTopLeftRadius) < 10) { el.__kzn = el.className; continue; }
      var p = el.parentElement && el.parentElement.closest(SURF); if (p || inNew(el)) { el.__kza = 1; continue; }
      el.__kzaNew = 1; add.push(el);
    }
    for (var j = 0; j < add.length; j++) { add[j].__kzaNew = 0; add[j].classList.add('kzs-auto'); }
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
/* ==== kzplanfix-1027.js ==== */
;try {
/* Oct 27 · the founder: "Lock in my plan should be the last screen; it brings you back to the Plan tab, it shouldn't prompt you
   again". 0cd2dcca6304 closes the planner and then opens the full plan view ("Last night's plan", Add tasks / Done). Right
   after that same tap (bubble phase, before anything is painted) the view is closed again with its own Close button. */
(function () {
  if (window.__kzplanfix) return; window.__kzplanfix = 1;
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-t="pm-save"]')) return;
    var v = document.querySelector('[data-t="pview"]'), x = document.querySelector('[data-t="pv-close"]');
    if (v && !v.hidden && x) x.click();
  });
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
/* ==== kzedrep-1103.js ==== */
;try {
/* Nov 3 · kzedrep-1103 = 1027 + a to-do keeps its own day when you give it a repeat.
   Oct 27 · Plan → Edit task gets "Repeat" (the founder: "be able to edit the frequency, say weekdays, every week until stopped").
   Never · Daily · Weekdays · Pick days (S M T W T F S). Saving with a repeat turns the task into a repeating to-do
   (a kz_todorep rule, the same as New to-do → Repeat): it shows up on every matching day from the day you're editing,
   until you delete it on a day. A task that already repeats opens with its repeat picked; Never stops it (this day's
   copy stays). Also: the sheet's Save and picked chips use the gold glass like the rest of the app. */
(function () {
  var K = window.KZ; if (!K || window.__kzedrep) return; window.__kzedrep = 1;
  var DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], DL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ctx = null, st = { rep: 'never', days: [] };
  function rules() { return K.get('todorep', []) || []; }
  function dateOf(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function planDay() { var b = document.querySelector('[data-p="week"] [aria-selected="true"]'); return b ? b.getAttribute('data-day') : (K.key ? K.key(K.today()) : ''); }
  function todo(id) { return (K.todos ? K.todos() : []).filter(function (t) { return t.id === id; })[0] || null; }
  // remember which task the sheet is for (the sheet itself doesn't say)
  document.addEventListener('click', function (e) {
    var li = e.target.closest && e.target.closest('[data-p="day-list"] li.kz-todo'); if (!li || e.target.closest('button,a,input')) return;
    ctx = { day: planDay(), key: li.getAttribute('data-kzk') };
    // Nov 3 · a to-do keeps its own day (a tomorrow to-do edited from Today used to jump to today)
    if (ctx.key && ctx.key.indexOf('t:') === 0) { var tt = (K.todos() || []).filter(function (x) { return x.id === ctx.key.slice(2); })[0], tk0 = K.key(K.today()); if (tt && tt.from && tt.from >= tk0) ctx.day = tt.from; }
  }, true);
  function sameDays(a, b) { return a.slice().sort().join() === b.slice().sort().join(); }
  function fromRule(r) {
    if (!r) return { rep: 'never', days: [] };
    if (r.type === 'daily') return { rep: 'daily', days: [] };
    var d = r.type === 'weekly' ? [dateOf(r.start).getDay()] : (r.days || []).slice();
    if (d.length === 7) return { rep: 'daily', days: [] };
    if (sameDays(d, [1, 2, 3, 4, 5])) return { rep: 'weekdays', days: [1, 2, 3, 4, 5] };
    return { rep: 'days', days: d };
  }
  function chip(on, attr, v, label, extra) { return '<button type="button" ' + attr + '="' + v + '" aria-pressed="' + !!on + '"' + (extra || '') + '>' + label + '</button>'; }
  function html() {
    var h = '<span>Repeat</span><div class="kzer-seg">' + chip(st.rep === 'never', 'data-er', 'never', 'Never') + chip(st.rep === 'daily', 'data-er', 'daily', 'Daily') + chip(st.rep === 'weekdays', 'data-er', 'weekdays', 'Weekdays') + chip(st.rep === 'days', 'data-er', 'days', 'Pick days') + '</div>';
    if (st.rep === 'days') h += '<div class="kzer-days" role="group" aria-label="Days of the week">' + DN.map(function (n, i) { return chip(st.days.indexOf(i) > -1, 'data-erd', i, n, ' aria-label="' + DL[i] + '"'); }).join('') + '</div>';
    var hint = st.rep === 'never' ? (ctx && ctx.rule ? 'Stops repeating. This day’s task stays.' : 'Just this day.') :
      st.rep === 'daily' ? 'Every day, until you delete it on a day.' : st.rep === 'weekdays' ? 'Monday to Friday, every week, until you delete it on a day.' :
      (st.days.length ? 'Every ' + st.days.slice().sort().map(function (d) { return DL[d].slice(0, 3); }).join(' · ') + ', every week, until you delete it on a day.' : 'Pick the days it should show up.');
    return h + '<p class="kzer-hint">' + hint + '</p>';
  }
  function inject(sh) {
    if (sh.querySelector('.kzer')) return;
    var whenF = sh.querySelector('.kzo-parts'); whenF = whenF && whenF.closest('.kzo-f'); if (!whenF) return;
    var c = ctx || {}, t = c.key && c.key.indexOf('t:') === 0 ? todo(c.key.slice(2)) : null, r = t && t.rep ? rules().filter(function (x) { return x.id === t.rep; })[0] : null;
    if (ctx) ctx.rule = r || null;
    var s = fromRule(r); st.rep = s.rep; st.days = s.days;
    var f = document.createElement('div'); f.className = 'kzo-f kzer'; f.innerHTML = html(); whenF.parentNode.insertBefore(f, whenF.nextSibling);
    var note = sh.querySelector('.kzo-note'); if (note) note.textContent = 'Changes this day only, unless it repeats.';
  }
  function paint(sh) { var f = sh.querySelector('.kzer'); if (f) f.innerHTML = html(); }
  document.addEventListener('click', function (e) {
    var sh = e.target.closest && e.target.closest('.kzo-sheet'); if (!sh) return;
    var b = e.target.closest('.kzer button');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      if (b.hasAttribute('data-er')) { st.rep = b.getAttribute('data-er'); if (st.rep === 'days' && !st.days.length && ctx && ctx.day) st.days = [dateOf(ctx.day).getDay()]; }
      else { var i = +b.getAttribute('data-erd'), j = st.days.indexOf(i); if (j > -1) st.days.splice(j, 1); else st.days.push(i); }
      post({ type: 'tick' }); paint(sh); return;
    }
    var save = e.target.closest('[data-kzo="save"]'); if (!save || !ctx || !ctx.day || !ctx.key) return;
    var name = (sh.querySelector('.kzo-name') || {}).value || ''; name = name.trim(); if (!name) return;   // the sheet's own Save shows the error
    var time = (sh.querySelector('.kzo-time') || {}).value || '', on = sh.querySelector('.kzo-parts [aria-checked="true"]'), part = time && K.partOfTime ? K.partOfTime(time) : (on ? on.getAttribute('data-part') : 'any');
    var rs = rules(), old = ctx.rule;
    if (st.rep === 'never') {
      if (old) { K.set('todorep', rs.filter(function (x) { return x.id !== old.id; })); var t0 = todo(ctx.key.slice(2)); if (t0) { var all0 = K.todos().map(function (x) { if (x.id === t0.id) { x = Object.assign({}, x); delete x.rep; } return x; }); K.set('todos', all0); } }
      return;   // the sheet's own Save handles the rest
    }
    if (st.rep === 'days' && !st.days.length) { e.preventDefault(); e.stopPropagation(); return; }
    var days = st.rep === 'weekdays' ? [1, 2, 3, 4, 5] : st.rep === 'days' ? st.days.slice() : [];
    var type = st.rep === 'daily' ? 'daily' : 'days';
    e.preventDefault(); e.stopImmediatePropagation();
    if (old) {
      rs = rs.map(function (x) { return x.id === old.id ? Object.assign({}, x, { txt: name, type: type, days: days, part: part, time: time }) : x; });
      K.set('todorep', rs);
      var all = K.todos().map(function (x) { return x.id === ctx.key.slice(2) ? Object.assign({}, x, { txt: name, part: part, time: time }) : x; }); K.set('todos', all);
    } else {
      var r = { id: 'r' + Date.now().toString(36), txt: name.slice(0, 90), type: type, days: days, start: ctx.day, part: part, time: time, remind: -1, last: '' };
      // this task becomes the first copy of the repeat (when it falls on a repeat day); otherwise it is replaced by the rule
      var applies = type === 'daily' || days.indexOf(dateOf(ctx.day).getDay()) > -1;
      if (ctx.key.indexOf('p:') === 0) {
        var p = K.plan(ctx.day); if (p) K.savePlan(ctx.day, p.items.filter(function (x) { return x.id !== ctx.key.slice(2); }));
        if (applies) { var k = ctx.day, t1 = { id: 't' + Date.now().toString(36) + Math.floor(Math.random() * 1000), txt: r.txt, from: k, to: k, part: part, time: time, remind: -1, done: null, created: k, rep: r.id }; var a1 = K.todos(); a1.push(t1); K.set('todos', a1); r.last = k; }
      } else {
        var a2 = K.todos().map(function (x) { return x.id === ctx.key.slice(2) ? Object.assign({}, x, { txt: r.txt, part: part, time: time, from: ctx.day, to: ctx.day, rep: applies ? r.id : x.rep }) : x; });
        if (!applies) a2 = a2.filter(function (x) { return x.id !== ctx.key.slice(2); }); else r.last = ctx.day;
        K.set('todos', a2);
      }
      rs.push(r); K.set('todorep', rs);
    }
    try { document.dispatchEvent(new CustomEvent('kz:todos')); document.dispatchEvent(new CustomEvent('kz:changed')); } catch (er) {}
    post({ type: 'dirty' }); post({ type: 'haptic', n: 2 });
    var x = sh.querySelector('[data-kzo="x"]'); if (x) x.click();
    if (K.toast) K.toast('Repeats ' + (type === 'daily' ? 'every day' : st.rep === 'weekdays' ? 'every weekday' : 'every ' + days.slice().sort().map(function (d) { return DL[d].slice(0, 3); }).join(' · ')));
  }, true);
  new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].addedNodes.length; j++) { var n = l[i].addedNodes[j]; if (n.nodeType === 1 && n.classList.contains('kzo-sheet')) inject(n); } })
    .observe(document.body, { childList: true });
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
/* ==== kzqmsg-1029.js ==== */
;try {
/* Oct 29 · replaces kzqmsg-1027.js: the Kaizen 66 line after a slip follows "pause, not reset" (kz66-1029). */
/* Oct 27 · Quit check-in messages (the founder: "a nice message if you were clean, a motivational one if you slipped").
   The plain toasts ("Clean today. Keep going." / "That's okay…") become a small card above the tab bar:
   clean → gold, with the streak and a milestone or a new-best line; slipped → warm, honest encouragement that points at
   the clean days you already have and your why. Messages rotate by day so they don't repeat every night.
   The card lives under <html> (outside every page observer), shows for ~4 s, tap to close. */
(function () {
  var K = window.KZ; if (!K || window.__kzqm) return; window.__kzqm = 1;
  var OLD = { 'Clean today. Keep going.': 'clean', 'That\'s okay. Day 1 starts now.': 'slip', 'That\'s okay. Today counts.': 'slip' };
  var last = null;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-q-clean],[data-q-slip],[data-q-yslip]'); if (!b) return;
    last = { id: b.getAttribute('data-q-clean') || b.getAttribute('data-q-slip') || b.getAttribute('data-q-yslip'), at: Date.now() };
  }, true);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pick(list) { var d = new Date(), n = d.getFullYear() * 400 + d.getMonth() * 31 + d.getDate(); return list[n % list.length]; }
  function goal(id) { return (K.goals ? K.goals() : []).filter(function (g) { return g.id === id; })[0] || null; }
  function totalClean(g) { var d = ((K.get('done', {}) || {})[g.id]) || {}, sl = g.slips || [], n = 0; for (var k in d) if (d[k] && sl.indexOf(k) < 0) n++; return n; }
  var MILE = { 1: 'Day 1 done. That’s the hardest one.', 3: 'Three days clean. The first wall is behind you.', 7: 'One full week clean.', 14: 'Two weeks. This is becoming who you are.', 21: 'Three weeks clean. The pull gets quieter from here.', 30: 'A whole month clean.', 50: 'Fifty days. Look how far you’ve come.', 66: '66 days. This is a habit now.', 90: 'Ninety days clean.', 100: '100 days clean.', 180: 'Half a year clean.', 365: 'One year clean.' };
  function cleanMsg(g) {
    var s = K.quitStats ? K.quitStats(g.id) : null, n = s ? s.clean : 0;
    var head = n === 1 ? '1 day clean' : n + ' days clean';
    var line = MILE[n] || (s && s.slips && n > 1 && n === s.best ? 'Your longest run so far. Keep it going.' : pick([
      'That’s ' + n + ' times you chose the harder thing.',
      'Quiet win. Those are the ones that count.',
      'One night at a time. That’s how it’s done.',
      'Future you is grateful for tonight.',
      'Another clean day in the books.',
      'Proud of you. Same again tomorrow.']));
    return { tone: 'clean', head: head, line: line };
  }
  function k66Note(g) {
    try {
      var st = K.k66 && K.k66.state(), r = st && st.run; if (!r || r.goal !== g.id || r.state !== 'live') return '';
      return r.sh > 0 ? 'Kaizen 66: a shield covers tonight, so your in-a-row streak keeps going' + (r.sh > 1 ? ' (' + (r.sh - 1) + ' shield left after this).' : ' (that was your last shield).')
                      : 'Kaizen 66: tonight won’t count, but nothing resets. You’re still at ' + Math.max(0, (r.day || 1) - 1) + ' of 66, and you pick up tomorrow.';
    } catch (e) { return ''; }
  }
  function slipMsg(g) {
    var s = K.quitStats ? K.quitStats(g.id) : null, tot = totalClean(g), best = s ? s.best : 0;
    var opts = ['The count is back to 0. Tonight starts a new run.', 'A slip is one day, not the whole story.', 'Falling off isn’t failing. Not getting back on is.', 'Honest check-in. That takes guts. Tomorrow is a fresh start.'];
    if (best > 1) opts.push('Your best run is ' + best + ' days. You’ve done it before.');
    if (K.quitStrict && !K.quitStrict(g)) return { tone: 'slip', k66: k66Note(g), head: 'Slip noted', line: pick(['Your run keeps going. Make tomorrow a clean one.', 'One slip doesn’t erase ' + (s ? s.clean : 0) + ' clean days. Keep going.', 'Honest check-in. That takes guts. Back at it tomorrow.']), why: g.why || '' };
    return { tone: 'slip', k66: k66Note(g), head: 'Back to day 0', line: pick(opts), why: g.why || '' };
  }
  var el = null, hideT = 0;
  function show(m) {
    return;   // Nov 15 · the founder: no pop-up after a Quit check-in ("Back to day 0" / clean messages)
    if (!el) {
      el = document.createElement('div'); el.className = 'kzqm'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      el.addEventListener('click', hide); document.documentElement.appendChild(el);
    }
    el.className = 'kzqm ' + m.tone;
    el.innerHTML = '<i aria-hidden="true">' + (m.tone === 'clean'
      ? '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>'
      : '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>') +
      '</i><div><b>' + esc(m.head) + '</b><span>' + esc(m.line) + '</span>' + (m.k66 ? '<small class="k66">' + esc(m.k66) + '</small>' : '') + (m.why ? '<small>Remember why: ' + esc(m.why) + '</small>' : '') + '</div>';
    void el.offsetWidth; el.classList.add('in');
    clearTimeout(hideT); hideT = setTimeout(hide, (m.why || m.k66) ? (m.why && m.k66 ? 6500 : 5200) : 4200);
  }
  function hide() { if (!el) return; clearTimeout(hideT); el.classList.remove('in'); }
  function wrap() {
    var t0 = K.toast; if (!t0 || t0.__kzqm) return;
    var w = function (msg) {
      var kind = OLD[String(msg)];
      if (kind && last && Date.now() - last.at < 3000) { var g = goal(last.id); if (g) { try { show(kind === 'clean' ? cleanMsg(g) : slipMsg(g)); return; } catch (e) {} } }
      return t0.apply(this, arguments);
    };
    w.__kzqm = 1; K.toast = w;
  }
  wrap(); document.addEventListener('DOMContentLoaded', wrap); setTimeout(wrap, 0); setTimeout(wrap, 1500);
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
      // Dec 10 (speed): all writes, then all reads, then all writes, so the page restyles once instead of once per row
      if (sh.closest('[hidden]') || !sh.getClientRects().length) return;
      var ls = [].slice.call(sh.querySelectorAll('#kz-add-more > label.kz-field49:not(.kz-steprow), .kzq-box > label.kz-field49, .kzbd-in > label.kz-field49'));
      ls.forEach(function (l) { l.setAttribute('data-kzab', ''); l.classList.remove('kzab-r'); });
      var vs = ls.map(function (l) { return !l.hidden && l.getClientRects().length > 0; });
      ls.forEach(function (l, i) { if (vs[i]) l.classList.add('kzab-r'); });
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
/* ==== kzpmadd-1104.js ==== */
;try {
/* Nov 4 (the founder: "add as many tasks as you want" on Plan tomorrow): there was never a cap, but it felt like one.
   "Add a task" now takes every tap: the app-wide double-tap guard (kzlock, 600 ms) matched it by its data-t, so a
   quick second tap was dropped. Each tap gets its own key for that guard; Lock in my plan keeps the guard.
   The 2 / 4 / 6 / 8 / 10+ row (the old XP multiplier) is hidden in kzpmadd-1104.css. */
(function () {
  if (window.__kzpmadd) return; window.__kzpmadd = 1;
  var n = 0, held = null;
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-t="pm-add"]'); if (!b) return;
    held = b; b.setAttribute('data-t', 'pm-add-' + (++n));   // the guard keys on this, so every tap looks new to it
  }, true);
  document.addEventListener('click', function () { if (held) { held.setAttribute('data-t', 'pm-add'); held = null; } }, true);   // runs after the guard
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
    // cleanup · the phone's own visibility check (one call) instead of reading the style of every parent box
    if (x.checkVisibility) return x.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    for (var e = x; e && e !== document.body; e = e.parentElement) { var c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) return false; }
    return true;
  }
  function sheetOpen() {
    var vh = innerHeight, vw = innerWidth, k = document.querySelectorAll(KNOWN);
    for (var i = 0; i < k.length; i++) { var r = k[i].getBoundingClientRect(); if (r.height > 40 && vis(k[i])) return true; }
    // Dec 15 · the founder ("the whole app feels heavy"): this used to measure every box on the page after every change. Sheets
    // and pop-ups always sit near the top of the page tree, so only the first three levels under the page are checked now.
    var all = document.body.querySelectorAll(':scope > :is(div, section, aside, dialog, form), :scope > * > :is(div, section, aside, dialog, form), :scope > * > * > :is(div, section, aside, dialog, form)');
    for (var j = 0; j < all.length; j++) { var x = all[j]; if (x.offsetParent !== null && x.offsetHeight < vh * .22) continue;
      if (x.closest('.kz-tabbar') || x.closest('.kztour')) continue;   // Dec 9: the tour points at the tab bar, so it never hides it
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
/* ==== kzfold6-1106.js ==== */
;try {
/* Nov 6 (the founder: "once all the to-dos are done they should go away, as well as if you checked off worked on it today
   for a long-term goal" · "everything should go in the done today if it's done today, even the quit"). On Today:
   - every to-do done: the To-dos section folds away (after a moment, so a quick tap can still undo); "Coming up" goes with it (future to-dos live on the Plan tab).
   - "Worked on it today" on a long-term goal, and a Quit check-in answered today (Clean, or Back to day 0): the row
     leaves its list after a moment and shows in Done today, with its gold check. Tapping that check undoes it (it
     presses the row's own "Worked on it today" / Undo, so the same saves run). A Quit section with every check-in
     answered folds away. Done today is created when the page has none yet. Nothing stored changes here.
   Styles: kzfold6-1106.css */
(function () {
  if (window.__kzf6) return; window.__kzf6 = 1;
  var WAIT = 1200, since = {}, q = 0, timer = 0;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var CHK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var K = window.KZ;
  // A long-term goal's tile: its own mountain photo with the orange trail as far as it has climbed (the same drawing as
  // the other Done today tiles; K.mtnScene only draws habit climbs, so it is asked for this goal as one).
  function climbTile(id) {
    if (!K || !K.mtn || !K.mtnScene) return '';
    var m = K.mtn, sc = null;
    try { K.mtn = function (g) { var o = m.apply(this, arguments); if (g === id && o) { var c = {}; for (var k in o) c[k] = o[k]; c.kind = 'climb'; return c; } return o; }; sc = K.mtnScene(id, 96, 96); } catch (e) { sc = null; } finally { K.mtn = m; }
    if (!sc) { try { var o2 = m(id); if (o2 && o2.pic) return '<img src="' + esc(o2.pic) + '" alt="" decoding="async">'; } catch (e) {} return ''; }
    return '<img src="' + esc(sc.pic) + '" alt="" decoding="async" style="object-position:50% ' + sc.py + '%">' + sc.svg.replace('<svg ', '<svg preserveAspectRatio="none" ');
  }
  // A Quit habit's tile: its fog photo, the fog as thick as it still is (clears 1/66 per clean day)
  function fogTile(id) {
    var o = null; try { o = K && K.mtn ? K.mtn(id) : null; } catch (e) {}
    if (!o || !o.pic) return '';
    var f = Math.max(0, Math.min(1, 1 - (+o.frac || 0)));
    return '<img src="' + esc(o.pic) + '" alt="" decoding="async" style="object-position:50% 40%"><span class="kzf6-fog" style="opacity:' + f.toFixed(3) + '"><i></i><i></i><i></i></span>';
  }
  function cls(el, c, on) { if (el.classList.contains(c) !== !!on) el.classList.toggle(c, !!on); }
  function later() { clearTimeout(timer); timer = setTimeout(soon, WAIT + 30); }
  function aged(key, on, now) { if (on) { since[key] = since[key] || now; return now - since[key] >= WAIT; } since[key] = 0; return false; }
  function run() {
    q = 0; var root = document.getElementById('kz-today-s1'); if (!root) return; var now = Date.now(), wait = false, items = [];
    // to-dos
    var td = root.querySelector('.kz-todosec');
    if (td) { var m = /(\d+)\s*of\s*(\d+)/.exec((td.querySelector('.kztd-n') || td.querySelector('.kz-tsec-h .kz-tsec-n') || {}).textContent || '');
      var all = !!(m && +m[2] > 0 && +m[1] === +m[2]), a = aged('td', all, now); if (all && !a) wait = true; cls(td, 'kzf6-all', a); }
    // long-term goals worked on today
    [].forEach.call(root.querySelectorAll('.kz-gsec .kz-goal.kzbd-row'), function (r) {
      var id = r.getAttribute('data-goal'), lw = r.querySelector('.kzlw'), on = !!(lw && lw.classList.contains('on')), a = aged('g' + id, on, now);
      if (on && !a) wait = true; cls(r, 'kzf6-gone', a);
      if (a) items.push({ k: 'g', id: id, name: ((r.querySelector('.kz-gname') || {}).textContent || 'Goal').trim(), sub: 'Worked on it today' });
    });
    // quit check-ins answered today
    var qs = root.querySelector('.kzq-sec'), qn = 0, qh = 0;
    if (qs) [].forEach.call(qs.querySelectorAll('.kzq-row'), function (r) {
      qn++; var id = r.getAttribute('data-q'), u = r.querySelector('.kzq-undo'), a = aged('q' + id, !!u, now);
      if (u && !a) wait = true; cls(r, 'kzf6-gone', a);
      if (a) { qh++; var st = r.querySelector('.kzq-st'); items.push({ k: 'q', id: id, name: ((r.querySelector('.kzq-main b') || {}).textContent || 'Quit').trim(), sub: st ? st.textContent.replace(/^✓\s*/, '').trim() : 'Checked in' }); }
    });
    if (qs) cls(qs, 'kzf6-all', qn > 0 && qh === qn);
    // Done today
    var ds = document.querySelector('#kz-today-s1 .kz-donesec'); if (ds && (ds.hidden || !ds.querySelector('.kz-goal.is-done') || getComputedStyle(ds).display === 'none')) ds = null;
    var mine = document.querySelector('#kz-today-s1 .kzf6-dsec'), host;
    if (ds) { if (mine) mine.remove(); host = ds.querySelector('.kz-rows') || ds; }
    else if (items.length) {
      if (!mine) { mine = document.createElement('section'); mine.className = 'kzf6-dsec'; mine.setAttribute('aria-label', 'Done today'); mine.innerHTML = '<h2 class="kzf6-dh">Done today</h2>';
        var tg = root.querySelector('.kz-tomorrow') || root.querySelector('.kz-tgroups') || root.querySelector('.kz-wrap49'); tg.appendChild(mine); }
      host = mine;
    } else if (mine) mine.remove();
    if (ds) items = items.filter(function (it) { return !ds.querySelector('.kz-goal.is-done[data-goal="' + CSS.escape(it.id) + '"]'); });
    var box = host ? host.querySelector(':scope > .kzf6-box') : null;
    if (!items.length) { if (box) box.remove(); }
    else if (host) {
      if (!box) { box = document.createElement('div'); box.className = 'kzf6-box'; host.appendChild(box); }
      var h = items.map(function (it) { return '<div class="kzf6-row"><span class="kzf6-th">' + (it.k === 'g' ? climbTile(it.id) : fogTile(it.id)) + '</span><div class="kzf6-b"><b>' + esc(it.name) + '</b><span>' + esc(it.sub) + '</span></div>' +
        '<button type="button" class="kzf6-ck" data-kzf6u="' + it.k + ':' + esc(it.id) + '" aria-label="' + esc(it.name) + ', ' + esc(it.sub) + '. Undo">' + CHK + '</button></div>'; }).join('');
      if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
    }
    [].forEach.call(document.querySelectorAll('#kz-today-s1 .kz-goal.is-done[data-goal] > .kzt-th'), function (th) {
      if (th.querySelector(':scope > .kzdt-w')) return; var t = fogTile(th.parentNode.getAttribute('data-goal')); if (!t) return;
      var o = null; try { o = K.mtn(th.parentNode.getAttribute('data-goal')); } catch (e) {} if (!o || o.kind !== 'storm') return;
      var w = document.createElement('span'); w.className = 'kzdt-w kzf6-fogw'; w.innerHTML = t; th.appendChild(w);
    });
    if (wait) later();
  }
  function soon() { if (!q) q = requestAnimationFrame(run); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-kzf6u]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    var v = b.getAttribute('data-kzf6u'), k = v.slice(0, 1), id = v.slice(2), t = null;
    if (k === 'g') { var r = document.querySelector('#kz-today-s1 .kz-goal[data-goal="' + CSS.escape(id) + '"]'); t = r && r.querySelector('.kzlw'); }
    else { var qr = document.querySelector('#kz-today-s1 .kzq-row[data-q="' + CSS.escape(id) + '"]'); t = qr && qr.querySelector('.kzq-undo'); }
    if (t) t.click();
  }, true);
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzf6-box, .kzf6-dsec')) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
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
/* ==== kztoday2-1114.js ==== */
;try {
/* Nov 14 c · Today, "calm list" (the founder picked option A of three mockups: "everything that's completed should go down in the
   separate Done section, so there's no visual clutter").
   Top to bottom: Kaizen 66 → Habits → Goals → To-dos → Quit, then Done (its own small lists: Kaizen 66, Habits, Goals,
   To-dos, Quit). Black, plain rows, one round check per row that turns orange. Checking something pops the check, holds a
   beat so you see it, then the row folds away and appears under Done. Tap it in Done to bring it back.
   Goals keep their tools: the step and its "when" in grey, a "Bad day" button when the goal has a smaller version, and a
   milestone line (next milestone, n of N, a thin bar) when it's broken down. A broken-down goal is tracked by milestones,
   so it shows a ring and opens its page instead of a daily check (same rule as before).
   New to-dos go on top (the "New to-do" line at the top of To-dos).
   How it works: the old Today (and everything layered on it) still loads and keeps doing the bookkeeping (Kaizen 66
   days, streaks, Quit clean days, reminders, sounds, haptics). It is hidden; this list draws from the same data and,
   when you tap a check, presses the matching button in the hidden Today. If that button isn't there, it saves the change
   itself. Styles: kztoday2-1114.css */
(function () {
  if (window.__kzt2) return; window.__kzt2 = 1;
  var K = window.KZ, page = document.getElementById('kz-today-s1'); if (!K || !page || !K.goals) return;
  var de = document.documentElement;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var tk = function () { return K.key(K.today()); };
  var realKey = function () { var t = new Date(K.now ? K.now() : Date.now()); return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2); };
  var late = function () { return realKey() !== K.key(K.today()); };   // after midnight, still on yesterday (until 3 AM)
  var hour = function () { var h; try { h = new Date(K.now ? K.now() : Date.now()).getHours(); } catch (e) { h = new Date().getHours(); } return late() && h < 3 ? h + 24 : h; };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5l4 4L18 8"/></svg>';
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var HOLD = reduce ? 0 : 1100, FOLD = reduce ? 0 : 520;   // Dec 8 · slower: the ring and fade finish, then the row eases away
  var root, rank = {}, top = 0, first = true, day = null;
  var hold = {};     // key → time it was checked: stays in its list (checked) until the beat is over
  var fresh = {};    // key → time it arrived somewhere: fades in
  var popKey = null, popAt = 0;

  function run66() { try { var r = K.k66 && K.k66.state().run; return r && (r.state === 'live' || r.state === 'pending') ? r : null; } catch (e) { return null; } }
  var isQuit = function (x) { return K.isQuit ? K.isQuit(x) : !!x.quit; };
  var mini = function (id) { try { return !!(K.miniToday && K.miniToday(id)); } catch (e) { return false; } };
  function yAsk(g) {
    var t = tk(), y = K.key(K.addDays(new Date(t + 'T00:00:00'), -1)), sl = g.slips || [], start = g.created || '';
    return !!g && !(start && start > y) && !isDoneOn(g.id, y) && sl.indexOf(y) < 0;
  }
  function isDoneOn(id, k) { try { var d = (K.get('done', {}) || {})[id]; return !!(d && d[k]); } catch (e) { return false; } }
  function brokenDown(g) { return g.kind !== 'daily' && g.by && Array.isArray(g.ms) && g.ms.length > 0; }
  function msInfo(g) {
    if (!Array.isArray(g.ms) || !g.ms.length) return null;
    var done = g.ms.filter(function (m) { return m && m.d; }).length, next = g.ms.filter(function (m) { return m && !m.d; })[0];
    return { done: done, n: g.ms.length, next: next ? next.t : 'All milestones done', pct: Math.round(100 * done / g.ms.length) };
  }
  function grp(o) { var t = o.tm, p = o.part; if (t) { var h = +String(t).split(':')[0]; return h < 12 ? 0 : h < 17 ? 1 : h < 21 ? 2 : 3; } return { am: 0, pm: 1, eve: 2, night: 3 }[p] != null ? { am: 0, pm: 1, eve: 2, night: 3 }[p] : 4; }
  function order(sec, items) {
    if (sec === 'todo') {   // Nov 15 b (the founder): To-dos match the Plan tab - part of the day, then the order you set there; new ones on top
      var r = {}; try { ((K.get('order', {}) || {})[tk()] || []).forEach(function (k, i) { r[k] = i; }); } catch (e) {}
      return items.map(function (it, i) { return { it: it, g: grp(it), r: r[it.id] != null ? r[it.id] : 1000 + i }; })
        .sort(function (a, b) { return a.g - b.g || a.r - b.r; }).map(function (x) { return x.it; });
    }
    // first draw keeps the app's own order; a to-do added later goes on top
    items.forEach(function (it, i) { var k = sec + ':' + it.id; if (!(k in rank)) rank[k] = first || sec !== 'todo' ? i : -(++top); });
    return items.slice().sort(function (a, b) { return rank[sec + ':' + a.id] - rank[sec + ':' + b.id]; });
  }
  // every item for today: { key, sec, id, name, sub, done, kind ('g'|'p'|'t'|'q'), g }
  function collect() {
    var g = K.goals(), r = run66(), t = tk(), out = [];
    var is66 = function (x) { return r && x.id === r.goal; };
    g.forEach(function (x) {
      if (isQuit(x)) { var s = K.quitStats ? K.quitStats(x.id) : null, n = s ? s.clean : 0, sl = (x.slips || []).indexOf(t) >= 0;
        out.push({ sec: 'quit', id: x.id, kind: 'q', name: x.name, sub: sl ? 'Slip noted' : yAsk(x) ? 'Last night isn’t checked in yet' : n + (n === 1 ? ' day clean' : ' days clean'), done: K.isDone(x.id) || sl, g: x }); return; }
      if (is66(x)) { out.push({ sec: 'k66', id: x.id, kind: 'g', name: x.name, sub: '', done: K.isDone(x.id), g: x }); return; }
      if (x.kind === 'daily') { out.push({ sec: 'hab', id: x.id, kind: 'g', name: x.name, sub: x.cue || '', done: K.isDone(x.id), g: x }); return; }
      var sub = [x.step && x.step !== x.name ? x.step : '', x.cue || ''].filter(Boolean).join(' · ');
      out.push({ sec: 'goal', id: x.id, kind: 'g', name: x.name, sub: sub, done: K.isDone(x.id), g: x });   // Nov 14 d (the founder: show the milestones like the mockup): a daily check AND the milestone line
    });
    try { var p = K.plan ? K.plan(t) : null; (p && p.items || []).forEach(function (x) { out.push({ sec: 'todo', id: 'p:' + x.id, raw: x.id, kind: 'p', part: x.part, tm: x.t || x.time, name: x.txt, sub: x.time ? K.fmtTime(x.time) : '', done: !!x.done }); }); } catch (e) {}
    try { (K.todosFor ? K.todosFor(t) : []).forEach(function (x) { out.push({ sec: 'todo', id: 't:' + x.id, raw: x.id, kind: 't', part: x.part, tm: x.time, name: x.txt, sub: K.todoLate && K.todoLate(x) ? K.lateWord(x) : x.time && K.fmtTime ? K.fmtTime(x.time) : '', done: !!x.done }); }); } catch (e) {}
    out.forEach(function (o) { o.key = o.sec + ':' + o.id; });
    return out;
  }

  // Nov 15 (the founder): a Quit answer can be changed until midnight. Today's answer already can (tap the check / ↺ again);
  // last night's Yes / I slipped is remembered for today and gets a Change button that puts the question back.
  function yAns() { try { var v = JSON.parse(localStorage.getItem('kzq_yans') || '{}'); return v.day === tk() ? (v.a || {}) : {}; } catch (e) { return {}; } }
  function setYAns(id, a) { try { var v = JSON.parse(localStorage.getItem('kzq_yans') || '{}'); if (v.day !== tk()) v = { day: tk(), a: {} }; if (a) v.a[id] = a; else delete v.a[id]; localStorage.setItem('kzq_yans', JSON.stringify(v)); } catch (e) {} }
  function checkBtn(o, on) {
    var pop = popKey === o.key && Date.now() - popAt < 600 ? ' kzt-pop' : '';
    if (o.kind === 'q') {
      var t = tk(), id = esc(o.id), sl = (o.g.slips || []).indexOf(t) >= 0;
      if (K.isDone(o.id)) return '<button type="button" class="kzt-ck' + pop + '" data-q-undo="' + id + '" aria-pressed="true" aria-label="Undo clean today">' + CHECK + '</button>';
      if (sl) return '<button type="button" class="kzt-ck kzt-slipped" data-q-unslip="' + id + '" aria-pressed="true" aria-label="Undo slip">↺</button>';
      if (hour() < 21) return '<span class="kzt-lock" aria-label="Check in from 9 PM">9 PM</span>';
      return '<button type="button" class="kzt-ck' + pop + '" data-q-clean="' + id + '" aria-pressed="false" aria-label="Clean today">' + CHECK + '</button>';
    }
    if (o.kind === 'm') { var m = msInfo(o.g); return '<a class="kzt-ring" href="/pages/goal?id=' + encodeURIComponent(o.id) + '" aria-label="Open milestones" style="--p:' + (m ? m.pct : 0) + '"></a>'; }
    return '<button type="button" class="kzt-ck' + pop + '" data-kzt="' + o.kind + '" data-id="' + esc(o.raw || o.id) + '" aria-pressed="' + !!on + '" aria-label="' + (on ? 'Undo: ' : 'Done: ') + esc(o.name) + '">' + CHECK + '</button>';
  }
  function quitCard(o) {
    var g = o.g, id = esc(o.id), t = tk(), st = K.quitStats ? K.quitStats(o.id) || {} : {}, n = st.clean || 0, best = st.best || 0;
    var slips = g.slips || [], start = (g.created || t).slice(0, 10), y = K.key(K.addDays(new Date(t + 'T00:00:00'), -1));
    var tSl = slips.indexOf(t) >= 0, tOk = K.isDone(o.id), ask = yAsk(g), ya = yAns()[o.id];
    // Dec 22 · the founder: the seven day lines live on the quit's own page now (kzgq-wk), not on Today
    var days = function (k) { return k + (k === 1 ? ' day' : ' days'); };
    var cleanBtn = function (attr) { return '<button type="button" class="kzq2-b kzq2-cl" ' + attr + '="' + id + '">' + CHECK + 'Clean</button>'; };
    var slipBtn = function (attr) { return '<button type="button" class="kzq2-b kzq2-sl" ' + attr + '="' + id + '">I slipped</button>'; };
    var ok = function (big, small, attr, word) { return '<div class="kzq2-res kzq2-ok"><span class="kzq2-dot">' + CHECK + '</span><span class="kzq2-rt"><b>' + big + '</b><small>' + small + '</small></span><button type="button" class="kzq2-undo" ' + attr + '="' + id + '">' + word + '</button></div>'; };
    var bad = function (attr, word) { return '<div class="kzq2-res kzq2-bad"><span class="kzq2-dot">↺</span><span class="kzq2-rt"><b>Day 1 starts now</b><small>Best run: ' + days(best) + '</small></span><button type="button" class="kzq2-undo" ' + attr + '="' + id + '">' + word + '</button></div>'; };
    var sub = '', act = '';
    if (ask) { sub = 'Check in for last night'; act = '<p class="kzq2-q">Were you clean yesterday?</p><div class="kzq2-bs">' + cleanBtn('data-q-y') + slipBtn('data-q-yslip') + '</div>'; }
    else if (tOk) { sub = 'Today was clean'; act = ok(days(n) + ' clean', 'Keep it going tomorrow', 'data-q-undo', 'Undo'); }
    else if (tSl) { sub = 'Fresh start'; act = bad('data-q-unslip', 'Undo'); }
    else if (hour() >= 21) { sub = 'Check in for today'; act = '<p class="kzq2-q">Were you clean today?</p><div class="kzq2-bs">' + cleanBtn('data-q-clean') + slipBtn('data-q-slip') + '</div>'; }
    else if (ya === 'y') { sub = 'Yesterday was clean'; act = ok(days(n) + ' clean', 'Check in again tonight at 9 PM', 'data-kzq-ychange', 'Change'); }
    else if (ya === 's') { sub = 'Fresh start today'; act = bad('data-kzq-ychange', 'Change'); }
    else { sub = 'Check in tonight at 9 PM'; }
    var cls = 'kzt-row kzq2' + (o.done ? ' is-done' : '');
    return '<li class="' + cls + '" data-k="' + esc(o.key) + '"><div class="kzq2-top"><a class="kzq2-nm" href="/pages/goal?id=' + encodeURIComponent(o.id) + '"><b>' + esc(o.name) + '</b><small>' + sub + '</small></a>' +
      '<span class="kzq2-n' + (tOk || ya === 'y' ? ' up' : '') + '"><b>' + n + '</b><small>days clean</small></span></div>' + act + '</li>';
  }
  function rowHTML(o, inDone) {
    // Dec 13 · the founder: the Quit card from the mockup. Big days-clean number, the last 7 days as a strip, and two wide
    // buttons (green glass Clean, muted I slipped). After an answer the buttons turn into a result row with Undo / Change.
    if (o.kind === 'q' && !inDone) return quitCard(o);
    var now = Date.now(), cls = 'kzt-row' + (o.done ? ' is-done' : '') + (o.sec === 'todo' ? ' is-todo' : '');
    if (hold[o.key] && !inDone && now - hold[o.key] >= HOLD) cls += ' kzt-leave';
    if (fresh[o.key] && now - fresh[o.key] < 400) cls += ' kzt-in';
    var href = o.kind === 'p' || o.kind === 't' ? '' : '/pages/goal?id=' + encodeURIComponent(o.id);
    var sub = inDone ? (o.kind !== 'q' && o.g && mini(o.id) ? 'Bad day' : '') : o.sub;
    var extra = '';
    if (!inDone && o.g && o.kind === 'g' && o.g.mini && !o.done) extra += '<button type="button" class="kzt-bad" data-kz-mini="' + esc(o.id) + '">Bad day: ' + esc(o.g.mini) + '</button>';
    // Nov 14 e (the founder: "where did all my progress go on the quit?"): a Quit habit's clean days count back from the last
    // night you checked in. If last night wasn't answered, the count stops there and reads 0, so ask about it right here
    // (the old Today asked "Clean yesterday?"; the first version of this list dropped it).
    if (!inDone && o.kind === 'q' && !yAsk(o.g)) { var ya = yAns()[o.id]; if (ya) extra += '<span class="kzt-yask"><em>Last night: ' + (ya === 'y' ? 'clean' : 'slipped') + '</em><button type="button" class="kzt-bad" data-kzq-ychange="' + esc(o.id) + '">Change</button></span>'; }
    if (!inDone && o.kind === 'q' && yAsk(o.g)) extra += '<span class="kzt-yask"><em>Clean yesterday?</em><button type="button" class="kzt-bad" data-q-y="' + esc(o.id) + '">Yes</button><button type="button" class="kzt-bad" data-q-yslip="' + esc(o.id) + '">I slipped</button></span>';
    if (!inDone && o.g && o.g.kind !== 'daily') { var m = msInfo(o.g); if (m) extra += '<span class="kzt-ms"><span><em>Milestone ' + Math.min(m.done + 1, m.n) + ' of ' + m.n + ' · ' + esc(m.next) + '</em><em>' + m.pct + '%</em></span><i><b style="width:' + m.pct + '%"></b></i></span>'; }
    var name = '<b>' + esc(o.name) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    return '<li class="' + cls + '" data-k="' + esc(o.key) + '">' + checkBtn(o, o.done) +
      '<div class="kzt-body">' + (href ? '<a class="kzt-tx" href="' + href + '">' + name + '</a>' : '<span class="kzt-tx">' + name + '</span>') + extra + '</div></li>';
  }
  // Nov 14 i (the founder): each section folds open/closed from its heading; the arrow is faint
  var shut = {}; try { shut = JSON.parse(localStorage.getItem('kzt_shut') || '{}') || {}; } catch (e) { shut = {}; }
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function foldBtn(sec, title, n, right) {
    var tail = right ? '<span class="kzt-fold-n">' + right + '</span>' : (shut[sec] && n ? '<span class="kzt-fold-n">' + n + '</span>' : '');
    return '<button type="button" class="kzt-fold" data-fold="' + sec + '" aria-expanded="' + (!shut[sec]) + '"><span class="kzt-fold-t">' + title + '</span>' + tail + '<i class="kzt-chev">' + CHEV + '</i></button>';
  }
  var TITLES = { k66: 'Kaizen 66', hab: 'Habits', goal: 'Goals', todo: 'To-dos', quit: 'Quit' };
  function build() {
    var all = collect(), r = run66(), now = Date.now(), html = '';
    var open = function (o) { return !o.done || (hold[o.key] && now - hold[o.key] < HOLD + FOLD); };
    var newHere = (K.get('visit', {}) || {}).first === tk();   // Dec 22: someone's first day never mentions yesterday
    if (late() && !newHere) { var nd = new Date(realKey() + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' }), od = new Date(K.key(K.today()) + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' });
      html += '<div class="kzt-late"><span>Still ' + od + ' until 3 AM</span><button type="button" class="kzt-next" data-kzt-nextday>Start ' + nd + '</button></div>'; }
    // Nov 15 (the founder): from 9 PM, while a Quit check-in is still open, Quit moves to the top so it's the first thing you see
    var ORDER = hour() >= 21 && all.some(function (o) { return o.sec === 'quit' && !o.done; }) ? ['quit', 'k66', 'hab', 'goal', 'todo'] : ['k66', 'hab', 'goal', 'todo', 'quit'];
    // Dec 7 · the founder: hold a section title and drag to reorder Today. Saved order wins over the 9 PM Quit rule.
    // Dec 11 · the founder: the Focus Habit is its own block with its own header, moved like the others. An order saved before it was (4 blocks) puts it on top, where it was.
    try { var UO = K.get('todayOrder', null), B4 = ['hab', 'goal', 'todo', 'quit'];
      if (Array.isArray(UO) && UO.length === 5 && B4.concat('k66').every(function (x) { return UO.indexOf(x) > -1; })) ORDER = UO.slice();
      else if (Array.isArray(UO) && UO.length === 4 && B4.every(function (x) { return UO.indexOf(x) > -1; })) ORDER = ['k66'].concat(UO); } catch (eUO) {}
    // Dec 21 (the founder): away 3 days or more, one line says welcome back. Gone after the first check-off or when closed.
    if (!newHere && ((K.get('visit', {}) || {}).gap || 0) >= 3 && K.get('nmtoff', '') !== tk() && !all.some(function (o) { return o.done; }) && all.some(function (o) { return o.g; }))
      html += '<div class="kzt-wb" data-k="wb"><p>' + (r ? 'Welcome back, your tree is still at day ' + (r.covered || 0) + '.' : 'Welcome back, one <span style="white-space:nowrap">check-off</span> is enough to start again.') + '</p><button type="button" data-kzt-wbx aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
    ORDER.forEach(function (sec) {
      var items = order(sec, all.filter(function (o) { return o.sec === sec && open(o); }));
      var title = sec === 'k66' ? 'Focus Habit' : TITLES[sec];
      var add = sec === 'todo' ? '<form class="kzt-add" autocomplete="off"><span class="kzt-plus" aria-hidden="true">' + PLUS + '</span><input type="text" enterkeyhint="done" maxlength="90" placeholder="Add a new quick to-do" aria-label="New to-do"></form>' : '';
      if (!items.length && ((sec === 'k66' && !r) || ((sec === 'goal' || sec === 'quit') && !all.some(function (o) { return o.sec === sec; })))) return;   // Dec 10 b · the founder: Goals and Quit appear once you add one   // Dec 10 · the founder: Habits, Goals and Quit keep their titles even when empty, so you can still drag them
      var none = !items.length && sec !== 'todo' && sec !== 'k66' ? '<p class="kzt-none">' + (all.some(function (o) { return o.sec === sec; }) ? 'All done for today' : 'Nothing here yet') + '</p>' : '';
      html += '<section class="kzt-sec' + (shut[sec] ? ' is-shut' : '') + (none ? ' kzt-empty' : '') + '" data-sec="' + sec + '"><h2' + (sec === 'k66' ? ' class="gold"' : '') + '>' + (sec === 'k66' ? foldBtn(sec, title, 0, shut.k66 && r ? (r.state === 'pending' ? 'Starts tomorrow' : 'Day ' + r.day + ' of 66') : '') : foldBtn(sec, title, items.length)) + '</h2>' + add + none + '<ul>' + items.map(function (o) { return rowHTML(o, false); }).join('') + '</ul></section>';
    });
    var done = all.filter(function (o) { return o.done && !(hold[o.key] && now - hold[o.key] < HOLD + FOLD); });
    var countable = all.filter(function (o) { return o.kind !== 'm'; });
    if (done.length) {
      html += '<section class="kzt-done' + (shut.done ? ' is-shut' : '') + '" data-sec="done"><div class="kzt-done-h"><h2>' + foldBtn('done', 'Done', 0, done.length + ' of ' + countable.length) + '</h2></div>';
      ['k66', 'hab', 'goal', 'todo', 'quit'].forEach(function (sec) {
        var d = order(sec, done.filter(function (o) { return o.sec === sec; })); if (!d.length) return;
        html += '<div class="kzt-dgroup"><h3>' + TITLES[sec] + '</h3><ul>' + d.map(function (o) { return rowHTML(o, true); }).join('') + '</ul></div>';
      });
      html += '</section>';
    }
    first = false;
    return html;
  }
  function keyOf2(e) { return e.getAttribute('data-k') || e.getAttribute('data-sec') || (e.classList.contains('kzt-late') ? 'late' : null) || (e.classList.contains('kzt-add') ? 'add' : null) || (e.classList.contains('kzt-done-h') ? 'doneh' : null) || (e.tagName === 'H2' || e.tagName === 'H3' ? e.tagName : null); }
  function plain(e) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true; return false; }
  function morph(cur, nxt) {   // cur: live element, nxt: fragment/element with the wanted children
    var olds = [].slice.call(cur.children), used = [], byKey = {};
    olds.forEach(function (o, i) { var k = keyOf2(o); if (k && !byKey[o.tagName + k]) byKey[o.tagName + k] = o; });
    var want = [].slice.call(nxt.children), place = [];
    want.forEach(function (w, i) {
      var k = keyOf2(w), o = k ? byKey[w.tagName + k] : (olds[i] && olds[i].tagName === w.tagName && !keyOf2(olds[i]) ? olds[i] : null);
      if (o && used.indexOf(o) < 0) {
        used.push(o);
        // Dec 8 · compare with what was last drawn, not the live row: the add-ons (rounded corners, glow) decorate rows,
        // and that made every habit look changed, so checking off a to-do rebuilt them all and they flickered
        if ((o.__src || o.outerHTML) === w.outerHTML) { o.__src = w.outerHTML; place.push(o); return; }
        // Dec 8 · a row whose only change is its class (checked, leaving) keeps its element, so the fade and the fold
        // animate on the same row instead of a fresh copy that starts invisible (that was the blink-and-jump)
        if (o.tagName === 'BUTTON' && o.__src) { var inr = function (h) { return h.replace(/^<button[^>]*>/, ''); };
          if (inr(o.__src) === inr(w.outerHTML)) { [].slice.call(o.attributes).forEach(function (a) { if (a.name !== 'style' && !w.hasAttribute(a.name)) o.removeAttribute(a.name); }); [].forEach.call(w.attributes, function (a) { if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }); o.__src = w.outerHTML; place.push(o); return; } }
        if (o.tagName === 'LI' && o.__src) { var noC = function (h) { return h.replace(/^<li class="[^"]*"/, '<li'); };
          if (noC(o.__src) === noC(w.outerHTML)) { o.className = w.className; o.__src = w.outerHTML; place.push(o); return; } }
        // same element, new content: keep the element when only its children differ and it isn't a row or plain text
        var sameAttrs = o.attributes.length === w.attributes.length && [].every.call(w.attributes, function (a) { return o.getAttribute(a.name) === a.value; });
        if ((o.tagName !== 'LI' || o.hasAttribute('data-k')) && !plain(o) && !plain(w) && o.tagName !== 'BUTTON' && o.tagName !== 'FORM') {
          if (!sameAttrs) { [].slice.call(o.attributes).forEach(function (a) { if (a.name !== 'style' && !w.hasAttribute(a.name)) o.removeAttribute(a.name); }); [].forEach.call(w.attributes, function (a) { if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }); }
          morph(o, w); o.__src = w.outerHTML; place.push(o); return;
        }
        if (o.tagName === 'FORM' && o.classList.contains('kzt-add')) { place.push(o); return; }   // the new to-do field keeps what you're typing
      }
      var nn = document.importNode(w, true); (function tag(a, b) { a.__src = b.outerHTML; for (var q = 0; q < b.children.length && q < a.children.length; q++) tag(a.children[q], b.children[q]); })(nn, w); place.push(nn);
    });
    // Dec 12 · the founder ("when I click Check off today it just glitches closed and disappears"): the Focus Habit card sits
    // inside this list but isn't one of its rows, so every check-off threw it away mid tap. It now keeps its spot under the heading.
    olds.forEach(function (o) { if (o.classList && o.classList.contains('kze') && place.indexOf(o) < 0) { var hi = -1; place.forEach(function (n, i) { if (hi < 0 && n.tagName === 'H2') hi = i; }); place.splice(hi + 1, 0, o); } });
    olds.forEach(function (o) { if (place.indexOf(o) < 0 && o.parentNode === cur) cur.removeChild(o); });
    place.forEach(function (n, i) { var at = cur.children[i]; if (at !== n) cur.insertBefore(n, at || null); });
  }
  function paint() {
    if (!root || window.__kztDrag) return;
    if (day !== tk()) { day = tk(); rank = {}; first = true; hold = {}; fresh = {}; }   // a new day starts fresh
    var h = build(); if (root.__h === h) return; root.__h = h;
    var inp = root.querySelector('.kzt-add input'), val = inp ? inp.value : '', focused = inp && document.activeElement === inp;
    var list = root.querySelector('.kzt-list');
    // Nov 15 (smoother): only the rows that changed are replaced; everything else stays exactly where it is (before, the whole
    // list was rebuilt on every change, so the phone restyled every row on each check-off)
    if (false) list.innerHTML = h; else { var tpl = document.createElement('template'); tpl.innerHTML = h; morph(list, tpl.content); }
    var ni = root.querySelector('.kzt-add input'); if (ni) { ni.value = val; if (focused) ni.focus(); }
    // a folding row collapses from its real height
    [].forEach.call(root.querySelectorAll('.kzt-leave'), function (li) { if (li.__lv) return; li.__lv = 1; li.style.maxHeight = li.offsetHeight + 'px'; li.style.overflow = 'hidden'; void li.offsetHeight; li.style.maxHeight = '0px'; });
  }
  var pq = 0; function soon() { if (pq) return; pq = 1; requestAnimationFrame(function () { pq = 0; try { paint(); } catch (e) {} }); }
  function beat(key, on) {
    // checked: hold in place, fold away, land in Done. Un-checked: straight back to its list.
    popKey = key; popAt = Date.now();
    if (on) { hold[key] = Date.now(); setTimeout(soon, HOLD + 5); setTimeout(function () { delete hold[key]; fresh[key] = Date.now(); soon(); }, HOLD + FOLD + 10); }
    else { delete hold[key]; fresh[key] = Date.now(); }
    setTimeout(soon, 420);
  }

  // ---------- taps ----------
  function press(sel) { var b = page.querySelector('.kz-wrap49 ' + sel); if (b) { b.click(); return true; } return false; }
  var cssq = function (s) { return window.CSS && CSS.escape ? CSS.escape(s) : s; };
  function tapGoal(id) {
    var was = K.isDone(id);
    if (!press('button.kz-check[data-kz-done="' + cssq(id) + '"]')) {
      // Nov 15 (smoother): the old hidden list is gone, so the bookkeeping its check button did happens here
      var before = K.shownDays ? K.shownDays().length : 0;
      K.toggleDone(id);
      var after = K.shownDays ? K.shownDays().length : 0, tkk = tk();
      if (!was) {
        document.dispatchEvent(new CustomEvent('kz:step', { detail: { id: id, newDay: after > before, newLeaf: true } }));
        try { if (K.sound) K.sound(); } catch (e) {}
        var all = K.goals(); if (all.length && all.every(function (x) { return K.isDone(x.id); }) && K.get('alldone', '') !== tkk) { K.set('alldone', tkk); document.dispatchEvent(new CustomEvent('kz:alldone')); try { K.track('kz_all_done', { goals: all.length }); } catch (e) {} }
      } else {
        var mm = K.get('mini', {}) || {}; if (mm[id] && mm[id][tkk]) { delete mm[id][tkk]; K.set('mini', mm); }
        if (K.get('alldone', '') === tkk) K.set('alldone', '');
        document.dispatchEvent(new CustomEvent('kz:changed', { detail: { id: id } }));
      }
    }
    if (!was) post({ type: 'haptic', n: 1 });
  }
  function tapPlan(id) { if (!press('.kz-pcheck[data-pid="' + cssq(id) + '"]')) { K.togglePlanItem(tk(), id); document.dispatchEvent(new CustomEvent('kz:changed')); } }
  function tapTodo(id) { if (!press('[data-tdo="' + cssq(id) + '"]')) { var on = K.toggleTodo(id); try { if (on && K.sound) K.sound(); } catch (e) {} document.dispatchEvent(new CustomEvent('kz:todos')); } }
  function keyOf(el) { var li = el.closest('li[data-k]'); return li ? li.getAttribute('data-k') : null; }
  document.addEventListener('click', function (e) {
    if (!root || !root.contains(e.target)) return;
    if (e.target.closest('[data-kzt-wbx]')) { e.preventDefault(); e.stopPropagation(); K.set('nmtoff', tk()); post({ type: 'haptic', n: 1 }); soon(); return; }
    var nx = e.target.closest('[data-kzt-nextday]');
    if (nx) { e.preventDefault(); e.stopPropagation(); try { localStorage.setItem('kz_dayroll', realKey()); } catch (er) {} post({ type: 'haptic', n: 1 }); post({ type: 'dirty' }); location.reload(); return; }
    var ya = e.target.closest('[data-q-y], [data-q-yslip]');
    if (ya) { setYAns(ya.getAttribute('data-q-y') || ya.getAttribute('data-q-yslip'), ya.hasAttribute('data-q-y') ? 'y' : 's'); }
    var yc = e.target.closest('[data-kzq-ychange]');
    if (yc) {
      e.preventDefault(); e.stopPropagation();
      var qid = yc.getAttribute('data-kzq-ychange'), was = yAns()[qid], yk = K.key(K.addDays(K.today(), -1));
      if (was === 'y') { var dm = K.get('done', {}) || {}; if (dm[qid]) { delete dm[qid][yk]; K.set('done', dm); } }
      else if (was === 's') { var gs = K.get('goals', []) || []; gs.forEach(function (g) { if (g.id === qid) g.slips = (g.slips || []).filter(function (x) { return x !== yk; }); }); K.set('goals', gs); }
      setYAns(qid, null); post({ type: 'haptic', n: 1 });
      ['kz:changed', 'kz:quit'].forEach(function (n) { document.dispatchEvent(new CustomEvent(n)); }); root.__h = null; soon(); return;
    }
    var f = e.target.closest('.kzt-fold[data-fold]');
    if (f) {
      e.preventDefault(); e.stopPropagation();
      var sk = f.getAttribute('data-fold'), shutNow = !shut[sk];
      // Dec 8 · the founder: the Habits arrow folds the whole habits list. Kaizen 66 sits on top of it, so the two fold together.
      [sk].forEach(function (k) { if (shutNow) shut[k] = 1; else delete shut[k]; });
      try { localStorage.setItem('kzt_shut', JSON.stringify(shut)); } catch (e2) {}
      post({ type: 'haptic', n: 1 }); root.__h = null; soon(); return;
    }
    var b = e.target.closest('.kzt-ck[data-kzt]');
    if (b) {
      e.preventDefault(); e.stopPropagation();
      var kind = b.getAttribute('data-kzt'), id = b.getAttribute('data-id'), on = b.getAttribute('aria-pressed') !== 'true', key = keyOf(b);
      b.setAttribute('aria-pressed', String(on)); b.closest('li').classList.toggle('is-done', on); b.classList.remove('kzt-pop'); void b.offsetWidth; if (on) b.classList.add('kzt-pop');
      if (kind === 'g') tapGoal(id); else if (kind === 'p') tapPlan(id); else if (kind === 't') tapTodo(id);
      if (on && kind !== 'g') post({ type: 'haptic', n: 1 });
      if (key) beat(key, on); soon(); return;
    }
    // Quit check-ins and Bad day are handled by their own (older) code; this only adds the beat and the move to Done
    var q = e.target.closest('[data-q-clean], [data-q-undo], [data-q-unslip], [data-kz-mini]');
    if (q) { var k = keyOf(q), on2 = q.hasAttribute('data-q-clean') || q.hasAttribute('data-kz-mini'); if (k) { if (on2) { var c = q.closest('li').querySelector('.kzt-ck'); if (c) { c.setAttribute('aria-pressed', 'true'); c.classList.add('kzt-pop'); } q.closest('li').classList.add('is-done'); } beat(k, on2); } }
  }, true);
  function addFrom(form) {
    var inp = form.querySelector('input'), v = (inp.value || '').trim(); if (!v) { inp.blur(); return; }
    var id = K.addTodo({ txt: v, from: tk(), to: tk(), part: 'any' }); inp.value = ''; post({ type: 'haptic', n: 1 });
    if (id) {
      fresh['todo:t:' + id] = Date.now();
      try { var m = K.get('order', {}) || {}, d = tk(), k = 't:' + id; m[d] = [k].concat((m[d] || []).filter(function (x) { return x !== k; })); K.set('order', m); post({ type: 'dirty' }); } catch (e) {}   // Nov 15 b: new to-dos go on top (Today and Plan); move them on Plan
    }
    document.dispatchEvent(new CustomEvent('kz:changed')); soon(); setTimeout(soon, 420);
  }
  document.addEventListener('submit', function (e) {
    if (!root || !root.contains(e.target)) return; e.preventDefault(); addFrom(e.target);
  }, true);

  // Nov 15 · the founder: tapping anywhere on the New to-do line (the + included) opens the keyboard
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('#kzt2 .kzt-add'); if (!f || e.target.tagName === 'INPUT') return;
    var i = f.querySelector('input'); if (!i) return; e.preventDefault(); e.stopPropagation();
    if ((i.value || '').trim()) { addFrom(f); return; }   // Nov 15 b: with text typed, the + adds it
    try { i.focus({ preventScroll: true }); } catch (e2) { i.focus(); }
  }, true);

  // ---------- setup ----------
  function setup() {
    if (root) return;
    root = document.createElement('div'); root.id = 'kzt2'; root.innerHTML = '<div class="kzt-list"></div>';
    page.parentNode.insertBefore(root, page);   // outside the old Today, so none of its styles reach these rows
    var ow = page.querySelector(':scope > .kz-wrap49'); if (ow) ow.style.setProperty('display', 'none', 'important');
    de.classList.add('kzt2-on');
    paint();
    ['kz:step', 'kz:changed', 'kz:todos', 'kz:plan', 'kz:goals', 'kz:k66', 'kz:sync', 'kz:quit'].forEach(function (ev) { document.addEventListener(ev, soon); });
    window.addEventListener('pageshow', soon);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(); });
    var w = page.querySelector('.kz-wrap49'); if (w) new MutationObserver(soon).observe(w, { childList: true, subtree: true });
    setInterval(function () { if (!document.hidden) soon(); }, 60000);   // 9 PM opens Quit check-ins; midnight starts a new day
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(setup, 0); }); else setTimeout(setup, 0);
})();

} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzt2move-1115.js ==== */
;try {
/* Nov 15 · the founder: on Today, to-dos move and edit like on Plan.
   - Press and hold a to-do (0.38 s), drag it up or down, let go: the order is saved in kz_order for today, the same
     order the Plan tab uses (so both tabs match). The page can't scroll while one is lifted (dragLock).
   - Swipe a to-do left: Edit (the same Edit task sheet as Plan) and Delete. The check circle hides while it's open. */
(function () {
  var K = window.KZ; if (!K || window.__kzt2mv) return; window.__kzt2mv = 1;
  var D = document, H = D.documentElement;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  function tk() { try { return K.key(K.today()); } catch (e) { return ''; } }
  // Dec 10 · the founder: habits and goals on Today swipe too (Edit opens the goal sheet, Delete asks first)
  function rowOf(t) { var li = t && t.closest && t.closest('#kzt2 section[data-sec="todo"] > ul > li.kzt-row, #kzt2 section[data-sec="hab"] > ul > li.kzt-row, #kzt2 section[data-sec="goal"] > ul > li.kzt-row, #kzt2 section[data-sec="quit"] > ul > li.kzt-row'); return li && /^(todo|hab|goal|quit):/.test(li.getAttribute('data-k') || '') ? li : null; }   /* Dec 10 · the founder: quits swipe too (Edit did nothing on a quit) */
  function isG(li) { return /^(hab|goal|quit):/.test(li.getAttribute('data-k') || ''); }
  function gid(li) { return (li.getAttribute('data-k') || '').replace(/^(hab|goal|quit):/, ''); }
  function keyOf(li) { return (li.getAttribute('data-k') || '').replace(/^todo:/, ''); }   // "t:<id>" or "p:<id>"
  var W = 168, GAP = 12, HOLD = 380, EDGE = 12;   // Dec 14 · the founder: when open, Delete sits 12 pt in from the card's right edge, not touching it
  var ICON_E = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M14 6l4 4"/></svg>';
  var ICON_D = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg>';

  /* ---------- swipe: Edit / Delete ---------- */
  var open = null, st = null, hold = 0, drag = null, startY = 0, startX = 0, curY = 0, eat = false;
  function acts(li) {
    var a = li.querySelector(':scope > .kzt-acts');
    if (!a) { a = D.createElement('div'); a.className = 'kzt-acts'; var w = isG(li) ? (/^hab:/.test(li.getAttribute('data-k')) ? 'habit' : 'goal') : 'to-do'; a.innerHTML = '<button type="button" class="kzt-edit" aria-label="Edit ' + w + '">' + ICON_E + '<span>Edit</span></button><button type="button" class="kzt-del" aria-label="Delete ' + w + '">' + ICON_D + '<span>Delete</span></button>'; li.appendChild(a); }
    return a;
  }
  function busy() { window.__kztDrag = !!(drag || (st && st.on) || open); }   // Today doesn't redraw while a row is swiped or lifted (a redraw replaced the row mid-swipe: the bounce)
  function place(li, x, anim) { if (li.classList.contains('kzt-sw')) li.style.setProperty('background', 'transparent', 'important'); li.classList.toggle('kzt-swanim', !!anim); li.style.setProperty('--kzx', (x || 0) + 'px'); li.style.setProperty('--kzo', String(Math.max(0, Math.min(1, -(x || 0) / (W * 0.6))))); }
  function shut(li, now) {
    if (!li) return; if (open === li) open = null; li.classList.remove('kzt-open'); place(li, 0, !now);
    setTimeout(function () { if (!li.classList.contains('kzt-open') && !(st && st.li === li)) { li.classList.remove('kzt-sw', 'kzt-swanim'); li.style.removeProperty('--kzx'); li.style.removeProperty('--kzo'); li.style.removeProperty('background'); var a = li.querySelector(':scope > .kzt-acts'); if (a) a.remove(); busy(); if (!window.__kztDrag) D.dispatchEvent(new CustomEvent('kz:changed')); } }, now ? 0 : 320);
  }

  /* ---------- hold to move ---------- */
  function rows(ul) { return [].slice.call(ul.querySelectorAll(':scope > li.kzt-row')).filter(function (x) { return /^todo:/.test(x.getAttribute('data-k') || '') && !x.classList.contains('kzt-leave'); }); }
  function begin(li) {
    var ul = li.parentNode; if (rows(ul).length < 2) return;
    if (open) shut(open, true);
    if (st && st.on) { st = null; } st = null; li.classList.remove('kzt-sw', 'kzt-open'); li.style.removeProperty('--kzx'); li.style.removeProperty('background');
    drag = { li: li, ul: ul, y0: startY, sy0: scrollY, top0: li.offsetTop, orig: rows(ul).map(keyOf).join() };
    window.__kztDrag = true; li.classList.add('kzt-lift'); H.classList.add('kzt-dragging');
    post({ type: 'haptic', n: 1 }); post({ type: 'dragLock', on: true });
    curY = startY; loop();
  }
  function follow() { var d = drag; d.dy = d.top0 + (curY - d.y0) + (scrollY - d.sy0) - d.li.offsetTop; d.li.style.transform = 'translate3d(0,' + d.dy.toFixed(1) + 'px,0) scale(1.02)'; }
  function swap(fn) {
    var d = drag, others = rows(d.ul).filter(function (x) { return x !== d.li; }), before = others.map(function (x) { return x.getBoundingClientRect().top; });
    fn(); follow();
    others.forEach(function (x, j) { var dl = before[j] - x.getBoundingClientRect().top; if (Math.abs(dl) > .5 && x.animate) x.animate([{ transform: 'translate3d(0,' + dl.toFixed(1) + 'px,0)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.22,.8,.24,1)' }); });
    post({ type: 'tick' });
  }
  function step() {
    var d = drag, a = rows(d.ul), i = a.indexOf(d.li), li = d.li, c = li.offsetTop + li.offsetHeight / 2 + (d.dy || 0);
    var next = a[i + 1], prev = a[i - 1], mid = function (x) { return x.offsetTop + x.offsetHeight / 2; };
    if (next && c > mid(next)) return swap(function () { d.ul.insertBefore(li, next.nextSibling); });
    if (prev && c < mid(prev)) return swap(function () { d.ul.insertBefore(li, prev); });
  }
  function loop() {
    if (!drag) return; var y = curY, edge = 90, vh = innerHeight;
    if (y < edge) scrollBy(0, -Math.ceil((edge - y) / 5)); else if (y > vh - edge) scrollBy(0, Math.ceil((y - (vh - edge)) / 5));
    follow(); step(); requestAnimationFrame(loop);
  }
  function end() {
    var d = drag; drag = null; if (!d) return; busy();
    post({ type: 'dragLock', on: false });
    var li = d.li, from = d.dy || 0; li.classList.remove('kzt-lift'); H.classList.remove('kzt-dragging'); li.style.transform = '';
    if (li.animate && Math.abs(from) > .5) li.animate([{ transform: 'translate3d(0,' + from.toFixed(1) + 'px,0) scale(1.02)' }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.9,.25,1.05)' });
    var keys = rows(d.ul).map(keyOf);
    if (keys.join() !== d.orig) {
      try { var m = K.get('order', {}) || {}, day = tk(), rest = (m[day] || []).filter(function (k) { return keys.indexOf(k) < 0; }); m[day] = keys.concat(rest); K.set('order', m); } catch (e) {}
      post({ type: 'haptic', n: 2 }); post({ type: 'dirty' });
    }
    D.dispatchEvent(new CustomEvent('kz:changed'));
  }

  /* ---------- Delete a habit or goal: ask first (Archive keeps its progress) ---------- */
  var cs = D.createElement('style'); cs.textContent = '.kzr6d{position:fixed;inset:0;z-index:2147483100;font-family:var(--kz-sans,-apple-system,system-ui,sans-serif)}.kzr6d .bg{position:absolute;inset:0;background:rgba(0,0,0,.5);opacity:0;transition:opacity .22s}.kzr6d.in .bg{opacity:1}' +
    '.kzr6d .sh{position:absolute;left:0;right:0;bottom:0;background:#121214 linear-gradient(rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.12);border-radius:26px 26px 0 0;padding:22px 20px calc(env(safe-area-inset-bottom,0px) + 18px);color:#fff;transform:translateY(100%);transition:transform .32s cubic-bezier(.2,.9,.25,1)}.kzr6d.in .sh{transform:none}' +
    '.kzr6d h3{margin:0;font-size:20px;font-weight:700;line-height:1.3}.kzr6d p{margin:6px 0 16px;font-size:14.5px;font-weight:400;line-height:1.4;color:#A1A1AA}' +
    '.kzr6d button{display:block;width:100%;height:50px;margin-top:8px;border:0;border-radius:14px;font-family:inherit;font-size:16px;font-weight:600;line-height:1;background:#2C2C2E;color:#fff;-webkit-text-fill-color:#fff}.kzr6d button.red{background:rgba(255,69,58,.16);color:#FF6961;-webkit-text-fill-color:#FF6961}.kzr6d button.plain{background:none;color:#8E8E93;-webkit-text-fill-color:#8E8E93}';
  (D.head || H).appendChild(cs);
  function askDel(id, li) {
    var g = (K.goals() || []).filter(function (x) { return x.id === id; })[0]; if (!g) return;
    var esc = K.esc || function (x) { return String(x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
    var p = D.createElement('div'); p.className = 'kzr6d'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
    p.innerHTML = '<div class="bg"></div><div class="sh"><h3>Delete “' + esc(g.name) + '”?</h3><p>Archive keeps its progress so you can bring it back. Delete erases it for good.</p>' +
      '<button type="button" data-c="arch">Archive instead</button><button type="button" class="red" data-c="kill">Delete for good</button><button type="button" class="plain" data-c="no">Cancel</button></div>';
    D.body.appendChild(p); post({ type: 'pageScroll', on: false }); post({ type: 'tick' });
    requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('in'); }); });
    function close() { p.classList.remove('in'); setTimeout(function () { p.remove(); post({ type: 'pageScroll', on: true }); }, 320); }
    p.addEventListener('click', function (e) {
      e.stopPropagation();
      if (e.target.classList.contains('bg')) return close();
      var b = e.target.closest('[data-c]'); if (!b) return; var c = b.getAttribute('data-c'); close(); if (c === 'no') return;
      post({ type: 'haptic', n: c === 'kill' ? 2 : 1 });
      if (li && li.isConnected) { li.style.maxHeight = li.offsetHeight + 'px'; li.classList.add('kzt-gone'); void li.offsetHeight; li.style.maxHeight = '0px'; }
      setTimeout(function () {
        try { if (c === 'kill') { K.removeGoal(id); K.track && K.track('kz_goal_deleted'); } else { K.archiveGoal(id); K.track && K.track('kz_goal_archived'); } } catch (er) {}
        post({ type: 'dirty' }); D.dispatchEvent(new CustomEvent('kz:changed'));
      }, 240);
    });
  }

  /* ---------- touches ---------- */
  D.addEventListener('touchstart', function (e) {
    var li = rowOf(e.target); if (open && open !== li) shut(open);
    if (!li || e.touches.length !== 1 || e.target.closest('.kzt-acts, button, a:not(.kzt-tx), input')) { st = null; return; }
    var p = e.touches[0]; startX = p.clientX; startY = p.clientY;
    st = { li: li, x: p.clientX, y: p.clientY, base: li === open ? -(W + GAP + EDGE) : 0, on: false, at: 0 };
    clearTimeout(hold); hold = setTimeout(function () { hold = 0; if (st && !st.on) begin(li); }, HOLD);
  }, { passive: true, capture: true });
  D.addEventListener('touchmove', function (e) {
    var p = e.touches[0]; if (!p) return;
    if (drag) { e.preventDefault(); e.stopPropagation(); curY = p.clientY; return; }
    if (hold && (Math.abs(p.clientX - startX) > 8 || Math.abs(p.clientY - startY) > 8)) { clearTimeout(hold); hold = 0; }
    if (!st) return;
    var dx = p.clientX - st.x, dy = p.clientY - st.y;
    if (!st.on) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx) || (dx > 0 && !st.base)) { st = null; return; }
      st.on = true; st.x = p.clientX; dx = 0; acts(st.li); st.li.classList.add('kzt-sw'); busy();
    }
    e.preventDefault(); e.stopPropagation();
    var h = W + GAP + EDGE, x = st.base + dx; st.at = x > 0 ? 0 : x < -h ? -h + (x + h) * 0.15 : x; place(st.li, st.at, false);
  }, { passive: false, capture: true });
  function up(e) {
    clearTimeout(hold); hold = 0;
    if (drag) { eat = true; setTimeout(function () { eat = false; }, 400); if (e && e.cancelable) e.preventDefault(); end(); st = null; return; }
    if (!st) return; var s = st; st = null; if (!s.on) return;
    if (e && e.cancelable) e.preventDefault();
    if (s.at < -(W + GAP + EDGE) * 0.4) { place(s.li, -(W + GAP + EDGE), true); s.li.classList.add('kzt-open'); open = s.li; post({ type: 'tick' }); } else shut(s.li);
    busy();
    eat = true; setTimeout(function () { eat = false; }, 350);
  }
  D.addEventListener('touchend', up, { capture: true });
  D.addEventListener('touchcancel', up, { capture: true });
  D.addEventListener('contextmenu', function (e) { if (rowOf(e.target)) e.preventDefault(); }, true);

  /* ---------- taps ---------- */
  window.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#kzt2 .kzt-acts button');
    if (!b) {
      if (eat) { eat = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
      if (open) { var r = open, inRow = e.target.closest && e.target.closest('li') === r; shut(r); if (inRow) { e.preventDefault(); e.stopImmediatePropagation(); } }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    var li = b.closest('li.kzt-row'), key = li && keyOf(li); if (!key) return;
    if (isG(li)) {
      var id = gid(li);
      if (b.classList.contains('kzt-edit')) { shut(li, true); try { if (K.goalSheet) K.goalSheet.open({ mode: 'edit', id: id }); } catch (er) {} return; }
      shut(li); askDel(id, li); return;
    }
    if (b.classList.contains('kzt-edit')) { shut(li, true); if (K.openTaskSheet) K.openTaskSheet(tk(), key); return; }
    post({ type: 'haptic', n: 1 });
    li.style.maxHeight = li.offsetHeight + 'px'; li.classList.add('kzt-gone'); void li.offsetHeight; li.style.maxHeight = '0px';
    setTimeout(function () {
      var d = tk();
      try {
        if (key.indexOf('p:') === 0) { var pl = K.plan(d); if (pl) K.savePlan(d, pl.items.filter(function (x) { return x.id !== key.slice(2); })); }
        else { K.set('todos', (K.todos() || []).filter(function (x) { return x.id !== key.slice(2); })); }
        var m = K.get('order', {}) || {}; if (m[d]) { m[d] = m[d].filter(function (k) { return k !== key; }); K.set('order', m); }
      } catch (er) {}
      // Dec 22 · the founder: Delete did nothing until the row was swiped back. The deleted row still counted as "open", and Today doesn't
      // redraw while a row is open. It's gone, so let go of it first.
      if (open === li) open = null; if (st && st.li === li) st = null; li.remove(); busy();
      post({ type: 'dirty' }); try { if (K.notifyPlan) K.notifyPlan(); } catch (er) {}
      ['kz:todos', 'kz:plan', 'kz:changed'].forEach(function (n) { D.dispatchEvent(new CustomEvent(n)); });
    }, 230);
  }, true);
})();
} catch (kzbErr) { setTimeout(function () { throw kzbErr; }, 0); }

/* ==== kzmomentum-1203.js ==== */
;try {
/* Dec 3 · the founder: "the today page is just not visually appealing, it's so dry". He went with the Momentum mockup plus the
   Reminders touches: a progress ring at the top (n of N done today), Kaizen 66 as its own card with a 66-day bar, sections
   as rounded cards, the check on the LEFT with the goal's area color, and a streak count on each habit. Only looks change;
   the list, check-offs, Done section and sounds are the same code as before. */
(function () {
  var K = window.KZ, de = document.documentElement; if (!K || window.__kzmom) return; window.__kzmom = 1;
  var Q = ''; Q += ':not(' + Array(7).join('#Q') + ')';   /* Dec 11 · same priority as 6 separate :not(#Q), checked in one step */
  var R = 'html body #kzt2' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', OR = '#EBC055';
  var css = [
    R + ' .kzm-top{display:flex;align-items:center;gap:16px;margin:4px 0 18px;padding:14px 16px;background:#111;border-radius:20px}',
    R + ' .kzm-top b{display:block;font:700 20px/1.2 ' + F + ';color:#fff}',
    R + ' .kzm-top span{display:block;margin-top:3px;font:400 14px/1.3 ' + F + ';color:#8E8E93}',
    R + ' .kzm-top svg{flex:none}',
    // section titles: white, bigger
    R + ' .kzt-sec > h2{margin:0 0 10px!important;font:700 20px/1.2 ' + F + '!important;letter-spacing:0!important;color:#fff!important}',
    R + ' .kzt-sec > h2 .kzt-fold-t{font:inherit!important;color:inherit!important;letter-spacing:0!important;text-transform:none!important}',
    // every list is a rounded card
    R + ' .kzt-sec > ul{background:#111;border-radius:18px;padding:0 14px!important;overflow:visible!important}',
    R + ' .kzt-sec .kzt-row{flex-direction:row!important;gap:14px!important;border-bottom:1px solid #1C1C1E!important}',
    // Dec 13 · the founder: check-off boxes on the right on Today (like Plan)
    R + ' .kzt-sec .kzt-row > .kzt-ck{order:9!important;margin-left:auto!important}',
    R + ' .kzt-sec .kzt-row:last-child{border-bottom:0!important}',
    R + ' .kzt-row > .kzt-ck,' + R + ' .kzt-row > .kzt-ring,' + R + ' .kzt-row > .kzt-lock,' + R + ' .kzt-row > .kzt-slip{order:-1!important;margin-left:0!important}',
    R + ' .kzt-row > .kzt-ck[aria-pressed="false"]{border-color:var(--kzc,#48484A)!important}',
    R + ' .kzt-row > .kzt-ck[aria-pressed="true"]{background:' + OR + '!important;border-color:' + OR + '!important}',
    R + ' .kzt-row > .kzt-body{order:1!important}',
    R + ' .kzt-row[data-kzs]::after{content:attr(data-kzs);order:5;flex:none;align-self:center;width:28px;height:35px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding-bottom:7px;letter-spacing:-.5px;filter:drop-shadow(0 0 5px rgba(235,191,80,.55));background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 40%27%3E%3Cdefs%3E%3ClinearGradient id=%27o%27 x1=%270%27 y1=%271%27 x2=%270%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23E0361A%27/%3E%3Cstop offset=%27.55%27 stop-color=%27%23EBC055%27/%3E%3Cstop offset=%271%27 stop-color=%27%23FFD24D%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url%28%23o%29%27 d=%27M16 1c2 5.6 5 7.6 6.4 11.6 1-1.6 1.4-3.4 1.4-5.4 3.6 4 5.2 9.6 4.6 15-.8 7.6-6.2 13.8-12.4 13.8S4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6c.2 2.4.8 4 2 5.2C10.6 10 12.8 5 16 1z%27/%3E%3Cpath fill=%27%23FFE59A%27 d=%27M16 18c1.4 2.6 4.6 4.8 4.6 9.2 0 3.6-2.2 6-4.6 6s-4.6-2.4-4.6-5.6c0-3 2.4-5.6 4.6-9.6z%27/%3E%3C/svg%3E") center/contain no-repeat;font:800 13px/1 ' + F + ';color:#000;white-space:nowrap}',   // Dec 3 · the founder picked flame 4 of 5 (glowing, three tongues): the streak number sits inside it in black
    // the To-dos "New to-do" line sits inside the card look too
    R + ' .kzt-sec[data-sec="todo"] .kzt-add{background:#111;border-radius:18px 18px 0 0;padding:0 14px;border-bottom:1px solid #1C1C1E!important;margin:0!important}',
    R + ' .kzt-sec[data-sec="todo"] .kzt-add + ul{border-radius:0 0 18px 18px}',
    // Kaizen 66: its own warm card with the 66-day bar
    R + ' .kzt-sec[data-sec="k66"]{padding:16px 16px 14px;border-radius:22px;background:linear-gradient(135deg,#2a160a,#120a06 60%,#0d0d0f);border:1px solid #2a1a10}',
    R + ' .kzt-sec[data-sec="k66"] > h2{margin:0 0 2px!important;font:600 12px/1.3 ' + F + '!important;letter-spacing:.04em!important;text-transform:uppercase!important;color:' + OR + '!important}',
    R + ' .kzt-sec[data-sec="k66"] > ul{background:transparent;padding:0!important;border-radius:0}',
    R + ' .kzt-sec[data-sec="k66"] .kzt-tx b{font-weight:700!important;font-size:19px!important}',
    R + ' .kzt-sec[data-sec="k66"] > ul::after{content:"";display:block;height:8px;border-radius:4px;margin:4px 0 0;background:linear-gradient(90deg,' + OR + ' 0 var(--k66p,0%),#2C2C2E var(--k66p,0%) 100%)}',
    R + ' .kzt-sec[data-sec="k66"]::after{content:var(--k66t,"");display:block;margin-top:7px;font:500 12px/1.2 ' + F + ';color:#8E8E93}',
    R + ' .kzt-sec[data-sec="k66"] .kzt-row{border-bottom:0!important}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || de).appendChild(st);

  function goal(id) { var r = null; try { (K.goals() || []).forEach(function (g) { if (g.id === id) r = g; }); } catch (e) {} return r; }
  function color(g) {
    try { var id = K.pathOf ? K.pathOf(g) : g.path, p = (K.PATHS || []).filter(function (x) { return x.id === id; })[0]; return p && (p.c2 || p.c || p.color) || ''; } catch (e) { return ''; }
  }
  function streak(id) {
    var d = (K.get('done', {}) || {})[id] || {}, t = K.today(), n = 0, i = d[K.key(t)] ? 0 : 1;
    for (; i < 400; i++) { if (d[K.key(K.addDays(t, -i))]) n++; else break; }
    return n;
  }
  var busy = 0;
  function deco() {
    var root = document.getElementById('kzt2'); if (!root) return;
    var list = root.querySelector('.kzt-list'); if (!list) return;
    // ring: done / everything on today's list (rows with a milestone ring open their page and don't count)
    var rows = [].slice.call(list.querySelectorAll('li.kzt-row')).filter(function (li) { return !li.querySelector('.kzt-ring'); });
    var done = rows.filter(function (li) { return li.closest('.kzt-done') || li.classList.contains('is-done'); }).length, all = rows.length;
    var top = root.querySelector(':scope > .kzm-top');
    if (!top) { top = document.createElement('div'); top.className = 'kzm-top'; root.insertBefore(top, list); }
    var f = all ? done / all : 0, C = 2 * Math.PI * 24;
    var msg = !all ? 'Add something to start your day.' : done === all ? 'Everything done. That’s a full day.' : done ? (all - done) + ' left. Keep it moving.' : 'One check-off gets it going.';
    var h = '<svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" stroke="#1f1f22" stroke-width="7" fill="none"/>' +
      (done ? '<circle cx="30" cy="30" r="24" stroke="' + OR + '" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="' + (C * f).toFixed(1) + ' 999" transform="rotate(-90 30 30)"/>' : '') +
      '</svg>' +   // Dec 3 · the founder: no number inside the ring (the line beside it says it)
      '<div><b>' + done + ' of ' + all + ' done today</b><span>' + msg + '</span></div>';
    // Dec 8 · the founder picked all three: the ring sweeps (updated in place, not rebuilt), and when the last thing is
    // checked the card glows orange once. The text swaps in place too, so nothing re-lays out.
    var dash = (C * f).toFixed(1) + ' 999', arcEl = top.querySelector('circle.kzarc'), bEl = top.querySelector(':scope > div > b'), sEl = top.querySelector(':scope > div > span');
    if (arcEl && bEl && sEl) {
      arcEl.style.strokeDasharray = dash; arcEl.style.opacity = done ? '1' : '0';
      var bt = done + ' of ' + all + ' done today'; if (bEl.textContent !== bt) bEl.textContent = bt; if (sEl.textContent !== msg) sEl.textContent = msg;
    } else {
      top.innerHTML = '<svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="24" stroke="#1f1f22" stroke-width="7" fill="none"/>' +
        '<circle class="kzarc" cx="30" cy="30" r="24" stroke="' + OR + '" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(-90 30 30)" style="stroke-dasharray:' + dash + ';opacity:' + (done ? 1 : 0) + '"/></svg>' +
        '<div><b>' + done + ' of ' + all + ' done today</b><span>' + msg + '</span></div>';
    }
    top.__h = h;
    if (top.__pd != null && all && done === all && top.__pd < all) {
      var gk = 'kz_allglow', tdy = ''; try { tdy = K.key(K.today()); } catch (eG) {}
      var seenG = ''; try { seenG = localStorage.getItem(gk) || ''; } catch (eG2) {}
      if (seenG !== tdy) { try { localStorage.setItem(gk, tdy); } catch (eG3) {}
        var gl = document.createElement('i'); gl.className = 'kzm-glow'; top.appendChild(gl); setTimeout(function () { gl.remove(); }, 1800);
        try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 2 }); } catch (eG4) {} }
    }
    top.__pd = done;
    // Kaizen 66 bar
    try {
      var s = K.k66 && K.k66.state && K.k66.state(), r = s && s.run;
      if (r) { var cov = Math.max(0, Math.min(66, r.covered || r.day || 0)), left = 66 - cov;
        root.style.setProperty('--k66p', (100 * cov / 66).toFixed(1) + '%');
        root.style.setProperty('--k66t', JSON.stringify(cov + (cov === 1 ? ' day' : ' days') + ' done · ' + (left ? left + ' to a habit' : 'habit earned'))); }
    } catch (e) {}
    // area color on each check + streak on habits
    rows.forEach(function (li) {
      var a = li.querySelector('a.kzt-tx[href*="goal?id="]'), id = a ? decodeURIComponent((a.getAttribute('href').split('id=')[1] || '').split('&')[0]) : '', g = id ? goal(id) : null;
      var c = g ? color(g) : ''; if (c && li.style.getPropertyValue('--kzc') !== c) li.style.setProperty('--kzc', c);
      var sec = li.closest('.kzt-sec'), want = '';
      var fr = g && sec && K.water ? K.water.fire(id) : null, grey = false; if (fr && fr.show && fr.n >= 2) { want = String(fr.n); grey = fr.state === 'grey'; }   // Dec 21: one streak rule for habits, goals and the focus
      if (li.hasAttribute('data-kzg') !== grey) li.toggleAttribute('data-kzg', grey);
      if ((li.getAttribute('data-kzs') || '') !== want) { if (want) li.setAttribute('data-kzs', want); else li.removeAttribute('data-kzs'); }
    });
  }
  function soon() { if (busy) return; busy = 1; requestAnimationFrame(function () { busy = 0; deco(); }); }
  function start() {
    var root = document.getElementById('kzt2'); if (!root) { setTimeout(start, 200); return; }
    deco(); document.addEventListener('kz:water', soon, { once: true }); new MutationObserver(soon).observe(root, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
} catch (kzmErr) { setTimeout(function () { throw kzmErr; }, 0); }

/* kzdailyauto moved to the shared bundle on Dec 11 (runs on Today, Plan and Me) */


/* ==== kzflame-1203.js ==== */
;try{(function(){
  if (document.getElementById('kzflame-css')) return;
  var Q=''; for (var i=0;i<20;i++) Q+=':not(#Q)';
  var P='html body #kzt2'+Q+' .kzt-row[data-kzs]';
  var U=["data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 40%27%3E%3Cdefs%3E%3ClinearGradient id=%27o%27 x1=%270%27 y1=%271%27 x2=%270%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23E0361A%27/%3E%3Cstop offset=%27.55%27 stop-color=%27%23EBC055%27/%3E%3Cstop offset=%271%27 stop-color=%27%23FFD24D%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url(%23o)%27 d=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%270s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z;M14.7 1.7C17.35 6.95 21 8.6 22.4 12.6C23.4 11 24.25 9.5 24.7 7.8C27.85 11.5 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.1 13.15 7.8 10.1C8.3 12.75 9.2 14.6 10.4 15.8C10.6 10 12.15 5.35 14.7 1.7Z;M16.4 0.5C18.2 6.35 21 8.6 22.4 12.6C23.4 11 23.55 8.9 23.3 6.6C27.15 10.9 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.8 13.65 9.2 11.1C9 13.25 9.2 14.6 10.4 15.8C10.6 10 13 4.75 16.4 0.5Z;M17.2 1.6C18.6 6.9 21 8.6 22.4 12.6C23.4 11 24.15 9 24.5 6.8C27.75 11 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.05 13.55 7.7 10.9C8.25 13.15 9.2 14.6 10.4 15.8C10.6 10 13.4 5.3 17.2 1.6Z;M15.5 0.7C17.75 6.45 21 8.6 22.4 12.6C23.4 11 23.4 9.45 23 7.7C27 11.45 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.6 13.2 8.8 10.2C8.8 12.8 9.2 14.6 10.4 15.8C10.6 10 12.55 4.85 15.5 0.7Z;M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27/%3E%3C/path%3E%3Cpath fill=%27%23FFE59A%27 d=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%270s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z;M15.22 18.42C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.41 22 15.22 18.42Z;M16.24 17.70C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.92 22 16.24 17.70Z;M16.72 18.36C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 14.16 22 16.72 18.36Z;M15.70 17.82C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.65 22 15.70 17.82Z;M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27/%3E%3C/path%3E%3C/svg%3E", "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 40%27%3E%3Cdefs%3E%3ClinearGradient id=%27o%27 x1=%270%27 y1=%271%27 x2=%270%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23E0361A%27/%3E%3Cstop offset=%27.55%27 stop-color=%27%23EBC055%27/%3E%3Cstop offset=%271%27 stop-color=%27%23FFD24D%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url(%23o)%27 d=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%27-.7s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z;M14.7 1.7C17.35 6.95 21 8.6 22.4 12.6C23.4 11 24.25 9.5 24.7 7.8C27.85 11.5 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.1 13.15 7.8 10.1C8.3 12.75 9.2 14.6 10.4 15.8C10.6 10 12.15 5.35 14.7 1.7Z;M16.4 0.5C18.2 6.35 21 8.6 22.4 12.6C23.4 11 23.55 8.9 23.3 6.6C27.15 10.9 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.8 13.65 9.2 11.1C9 13.25 9.2 14.6 10.4 15.8C10.6 10 13 4.75 16.4 0.5Z;M17.2 1.6C18.6 6.9 21 8.6 22.4 12.6C23.4 11 24.15 9 24.5 6.8C27.75 11 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.05 13.55 7.7 10.9C8.25 13.15 9.2 14.6 10.4 15.8C10.6 10 13.4 5.3 17.2 1.6Z;M15.5 0.7C17.75 6.45 21 8.6 22.4 12.6C23.4 11 23.4 9.45 23 7.7C27 11.45 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.6 13.2 8.8 10.2C8.8 12.8 9.2 14.6 10.4 15.8C10.6 10 12.55 4.85 15.5 0.7Z;M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27/%3E%3C/path%3E%3Cpath fill=%27%23FFE59A%27 d=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%27-.7s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z;M15.22 18.42C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.41 22 15.22 18.42Z;M16.24 17.70C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.92 22 16.24 17.70Z;M16.72 18.36C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 14.16 22 16.72 18.36Z;M15.70 17.82C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.65 22 15.70 17.82Z;M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27/%3E%3C/path%3E%3C/svg%3E", "data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 40%27%3E%3Cdefs%3E%3ClinearGradient id=%27o%27 x1=%270%27 y1=%271%27 x2=%270%27 y2=%270%27%3E%3Cstop offset=%270%27 stop-color=%27%23E0361A%27/%3E%3Cstop offset=%27.55%27 stop-color=%27%23EBC055%27/%3E%3Cstop offset=%271%27 stop-color=%27%23FFD24D%27/%3E%3C/linearGradient%3E%3C/defs%3E%3Cpath fill=%27url(%23o)%27 d=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%27-1.3s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z;M14.7 1.7C17.35 6.95 21 8.6 22.4 12.6C23.4 11 24.25 9.5 24.7 7.8C27.85 11.5 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.1 13.15 7.8 10.1C8.3 12.75 9.2 14.6 10.4 15.8C10.6 10 12.15 5.35 14.7 1.7Z;M16.4 0.5C18.2 6.35 21 8.6 22.4 12.6C23.4 11 23.55 8.9 23.3 6.6C27.15 10.9 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.8 13.65 9.2 11.1C9 13.25 9.2 14.6 10.4 15.8C10.6 10 13 4.75 16.4 0.5Z;M17.2 1.6C18.6 6.9 21 8.6 22.4 12.6C23.4 11 24.15 9 24.5 6.8C27.75 11 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.05 13.55 7.7 10.9C8.25 13.15 9.2 14.6 10.4 15.8C10.6 10 13.4 5.3 17.2 1.6Z;M15.5 0.7C17.75 6.45 21 8.6 22.4 12.6C23.4 11 23.4 9.45 23 7.7C27 11.45 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.6 13.2 8.8 10.2C8.8 12.8 9.2 14.6 10.4 15.8C10.6 10 12.55 4.85 15.5 0.7Z;M16 1C18 6.6 21 8.6 22.4 12.6C23.4 11 23.8 9.2 23.8 7.2C27.4 11.2 29 16.8 28.4 22.2C27.6 29.8 22.2 36 16 36C9.8 36 4 29.8 3.6 22.6C3.2 17.6 5.4 13.4 8.4 10.6C8.6 13 9.2 14.6 10.4 15.8C10.6 10 12.8 5 16 1Z%27/%3E%3C/path%3E%3Cpath fill=%27%23FFE59A%27 d=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27%3E%3Canimate attributeName=%27d%27 dur=%271.9s%27 begin=%27-1.3s%27 repeatCount=%27indefinite%27 calcMode=%27spline%27 keyTimes=%270.00;0.20;0.40;0.60;0.80;1.00%27 keySplines=%27.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1%27 values=%27M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z;M15.22 18.42C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.41 22 15.22 18.42Z;M16.24 17.70C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.92 22 16.24 17.70Z;M16.72 18.36C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 14.16 22 16.72 18.36Z;M15.70 17.82C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.65 22 15.70 17.82Z;M16.00 18.00C17.4 20.6 20.6 22.8 20.6 27.2C20.6 30.8 18.4 33.2 16 33.2S11.4 30.8 11.4 27.6C11.4 24.6 13.80 22 16.00 18.00Z%27/%3E%3C/path%3E%3C/svg%3E"];
  var css=P+'::after{margin-right:9px!important;background-image:url("'+U[0]+'")!important;will-change:transform;transform:translateZ(0)}'+   // Dec 4: own layer, so each flame frame repaints only the flame, not the whole page

    P+':nth-child(3n+2)::after{background-image:url("'+U[1]+'")!important}'+
    P+':nth-child(3n)::after{background-image:url("'+U[2]+'")!important}';
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st=document.createElement('style'); st.id='kzflame-css'; st.textContent=rm?P+'::after{margin-right:9px!important}':css;
  (document.head||document.documentElement).appendChild(st);
})();}catch(kzflErr){setTimeout(function(){throw kzflErr},0)}

/* ==== kzob-1204 ==== */ ;try{(function(){
  // Dec 4 · the founder: onboarding still wore the old gold theme. Same look as the rest of the app now:
  // black, dark cards, orange accent, warm gradient buttons, white mark (matches the app icon).
  if (window.__kzob1204) return; window.__kzob1204 = 1;
  var Q = ':not(#Q' + '#Q'.repeat(15) + ')', W = 'html body #kz-welcome' + Q, OR = '#EBC055', F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var WX = 'html body #kz-welcome:not(#Q' + '#Q'.repeat(130) + ')';
  var GR = 'linear-gradient(135deg,#352C14,#1c0f07 55%,#141414)';
  var css = [
    W + '{background:#000!important}',
    W + ' .kzob-hero{filter:brightness(.42) saturate(0) contrast(1.05)!important}',
    W + '::before,' + W + '::after{background:radial-gradient(120% 60% at 50% 100%,rgba(235,192,85,.16),transparent 70%)!important}',
    W + ' .kz-w-dots i{background:#2C2C2E!important}',
    W + ' .kz-w-dots i.on,' + W + ' .kz-w-dots i.done{background:' + OR + '!important}',
    W + ' .kz-wl-pchip{background:#1C1C1E!important;background-image:none!important;border:1px solid #2C2C2E!important;color:#8E8E93!important;box-shadow:none!important}',
    WX + ' .kz-wl-pchip.on{background:rgba(235,192,85,.14)!important;border-color:' + OR + '!important;color:#fff!important;-webkit-text-fill-color:#fff!important;box-shadow:none!important;background-image:none!important}',
    W + ' .kz-wl-k{color:' + OR + '!important}',
    W + ' .kz-mark path{stroke:#fff!important}',
    W + ' .kz-wl-act .kz-btn:not(.sm){background:' + GR + '!important;background-image:' + GR + '!important;border:1px solid rgba(235,192,85,.38)!important;color:' + OR + '!important;box-shadow:none!important;font-weight:700!important}',
    W + ' .kz-wl-act .kz-btn:not(.sm):active{opacity:.85!important}',
    W + ' .kz-wl-skip,' + W + ' .kz-wl-skipall{color:#8E8E93!important}',
    W + ' .kz-chip{background:#1C1C1E!important;border:1px solid #2C2C2E!important;color:#fff!important;box-shadow:none!important;background-image:none!important}',
    WX + ' .kz-chip.on,' + WX + ' .kz-chip[aria-pressed="true"],' + WX + ' .kz-chip.sel{background:rgba(235,192,85,.14)!important;border-color:' + OR + '!important;color:' + OR + '!important;-webkit-text-fill-color:' + OR + '!important;box-shadow:none!important;background-image:none!important}',
    W + ' .kz-input{background:#1C1C1E!important;border:1px solid #2C2C2E!important;color:#fff!important;box-shadow:none!important}',
    W + ' .kz-input:focus{border-color:' + OR + '!important;outline:none!important}',
    W + ' .kz-w-fmsg{color:' + OR + '!important}',
    W + ' .kz-w-frow[aria-pressed="true"] .kz-w-fring,' + W + ' .kz-w-frow.on .kz-w-fring{background:' + OR + '!important;border-color:' + OR + '!important;color:#000!important;box-shadow:none!important}',
    W + ' .kz-w-time button{background:#1C1C1E!important;border:1px solid #2C2C2E!important;color:#fff!important}',
    W + ' .kz-twerr{color:#FF453A!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzob-1204'; st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzk66pin-1204 ==== */ ;try{(function(){
  // Dec 4 · the founder picked Kaizen 66 mockup 3: no big card on top. Kaizen 66 is the first row of the Habits card
  // (warm tint, "Kaizen 66 · Day N of 66" under the name, a small progress ring on the right); habits keep their flames.
  // The "x of y done" card gets slimmer so more of the day shows.
  if (window.__kzk66pin) return; window.__kzk66pin = 1;
  var Q = ''; Q += ':not(' + Array(241).join('#Q') + ')';   /* Dec 11 · same priority as 240 separate :not(#Q), checked in one step */
  var R = 'html body #kzt2' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var K6 = R + ' .kzt-sec[data-sec="k66"]', HB = R + ' .kzt-sec[data-sec="hab"]';
  var css = [
    // slimmer progress card
    R + ' .kzm-top{padding:12px 14px!important;gap:12px!important;min-height:0!important;margin-bottom:6px!important}',
    R + ' .kzm-top svg{width:36px!important;height:36px!important;flex:0 0 36px!important}',
    R + ' .kzm-top b{font-size:17px!important;line-height:1.2!important}',
    R + ' .kzm-top span{font-size:13px!important}',
    // Kaizen 66 section: no card of its own; its header reads "Habits"
    K6 + '{background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important}',
    K6 + '::before,' + K6 + '::after{display:none!important;content:none!important}',
    K6 + ' h2{margin:18px 0 10px!important;padding:0!important}',
    K6 + ' .kzt-fold-t{font-size:0!important;color:transparent!important}',
    K6 + ' .kzt-fold-t::after{content:"Habits";font:700 21px/1.2 ' + F + ';color:#fff;-webkit-text-fill-color:#fff;letter-spacing:0}',
    K6 + ' h2.gold,' + K6 + ' h2.gold *{-webkit-text-fill-color:initial}',
    K6 + ' ul{background:#111!important;background-image:linear-gradient(90deg,rgba(235,192,85,.12),rgba(235,192,85,0) 75%)!important;border:0!important;border-radius:18px!important;margin:0!important;padding:0 14px!important;box-shadow:none!important;overflow:hidden}',
    K6 + ' li{background:none!important;border:0!important;margin:0!important}',
    K6 + ' li::after{content:""!important;display:block!important;flex:0 0 28px!important;width:28px!important;height:28px!important;margin:0 2px 0 auto!important;border-radius:50%!important;background:conic-gradient(#EBC055 var(--k66p,0%),#2C2C2E 0)!important;-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3.5px),#000 calc(100% - 3px))!important;mask:radial-gradient(farthest-side,transparent calc(100% - 3.5px),#000 calc(100% - 3px))!important}',
    K6 + ' .kzt-ck{border-color:#EBC055!important}',
    K6 + ' li::after{order:2!important}',
    K6 + ' .kzt-body{flex:1 1 auto!important;min-width:0!important}',
    K6 + ' ul::before,' + K6 + ' ul::after{display:none!important;content:none!important}',
    K6 + ' .kzt-body::after{content:attr(data-k66d);display:block;font:700 12px/1.3 ' + F + ';color:#EBC055;-webkit-text-fill-color:#EBC055;margin-top:2px}',
    // when habits follow, the two cards join into one: Kaizen 66 on top, a hairline, then the habits; Habits' own header hides
    K6 + ':has(+ .kzt-sec[data-sec="hab"]) ul{border-radius:18px 18px 0 0!important;border-bottom:1px solid #222!important}',
    K6 + ' + .kzt-sec[data-sec="hab"]{margin-top:0!important}',
    K6 + ' + .kzt-sec[data-sec="hab"] h2{display:none!important}',
    K6 + ' + .kzt-sec[data-sec="hab"] ul{border-top-left-radius:0!important;border-top-right-radius:0!important;margin-top:0!important}',
    // Kaizen 66 card on top of Today (old) stays hidden
    'html body' + Q + ' #kz-today-s1 .kz66-card{display:none!important}',
    // Dec 6 · the founder: the check pops bigger when ticked and the row (overflow hidden, edge right at the circle) cut its left side.
    // 6pt of room inside every row, pulled back with the same margin, so nothing moves.
    R + ' li.kzt-row{margin-left:-6px!important;padding-left:6px!important}',
    K6 + ' li.kzt-row{margin-left:-6px!important;padding-left:6px!important}',
    // Dec 4 · Tonight card (journal ideas 1+2+3): last thing on Today, opens How was today? + tonight's question
    R + ' .kztn-sec h2{margin:18px 0 10px!important;font:700 21px/1.2 ' + F + '!important;color:#fff!important}',
    R + ' .kztn-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;border-radius:18px;padding:14px;background:linear-gradient(135deg,#2a160a,#140c07 60%,#111);border:1px solid rgba(235,192,85,.25);color:#fff;font:400 16px/1.35 ' + F + '}',
    R + ' .kztn-card.done{background:#111;border-color:#222}',
    R + ' .kztn-ck{flex:0 0 26px;width:26px;height:26px;border-radius:50%;border:2px solid #EBC055;display:flex;align-items:center;justify-content:center;font-size:15px;line-height:1}',
    R + ' .kztn-card.done .kztn-ck{border-color:#fff;background:#fff}',
    R + ' .kztn-t{flex:1;min-width:0}',
    R + ' .kztn-t em{display:block;font:700 12px/1.3 ' + F + ';font-style:normal;color:#EBC055;margin-top:4px}',
    R + ' .kztn-card.done .kztn-t em{color:#8E8E93}',
    R + ' .kztn-chev{color:#8E8E93;font-size:20px}',
    R + ' .kztn-sec.is-shut > .kztn-card{display:none!important}',
    R + ' .kztn-sec > h2 .kztn-fold{display:flex;align-items:center;gap:6px;width:100%;padding:0;margin:0;border:0;background:none;font:inherit;color:inherit;text-align:left;-webkit-tap-highlight-color:transparent}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzk66pin-1204'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var FACE = { 1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄' };
  function tonight() {
    var K = window.KZ, list = document.querySelector('#kzt2 .kzt-list'); if (!K || !list || !K.openTonight) return;
    var tshut = false; try { tshut = localStorage.getItem('kztn_shut') === '1'; } catch (e) {}   // Dec 19 · the founder: Tonight folds from its title like the other sections
    var st = K.tonightState(), q = K.tonightQ() || 'How was today?', sig = q + '|' + st.mood + '|' + (st.text ? 1 : 0) + '|' + (tshut ? 1 : 0);
    var box = list.querySelector('.kztn-sec');
    if (box && box.__sig === sig && list.lastElementChild === box) return;
    if (!box) { box = document.createElement('section'); box.className = 'kztn-sec'; box.addEventListener('click', function (e) {
      if (e.target.closest('.kztn-fold')) { e.preventDefault(); e.stopPropagation(); var now = localStorage.getItem('kztn_shut') === '1'; try { localStorage.setItem('kztn_shut', now ? '0' : '1'); } catch (e2) {} try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (e3) {} box.__sig = null; tonight(); return; }
      if (e.target.closest('.kztn-card')) K.openTonight(); }); }
    var sub = st.done ? (st.mood ? FACE[st.mood] + ' ' : '') + (st.text ? 'Answered · tap to edit' : 'Logged · add a line?') : 'Journal · 1 min';
    box.classList.toggle('is-shut', tshut);
    box.innerHTML = '<h2><button type="button" class="kzt-fold kztn-fold" aria-expanded="' + !tshut + '"><span class="kzt-fold-t">Tonight</span><i class="kzt-chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button></h2><button type="button" class="kztn-card' + (st.done ? ' done' : '') + '"><span class="kztn-ck">' + (st.done ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '') + '</span>' +
      '<span class="kztn-t">' + q.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }) + '<em>' + sub + '</em></span><span class="kztn-chev">›</span></button>';
    box.__sig = sig; if (list.lastElementChild !== box) list.appendChild(box);
  }
  document.addEventListener('kz:tonight', function () { setTimeout(tonight, 60); });
  function apply() {
    try { tonight(); } catch (e) {}
    var sec = document.querySelector('#kzt2 .kzt-sec[data-sec="k66"]'); if (!sec) return;
    var t = sec.querySelector('.kzt-fold-t'), body = sec.querySelector('.kzt-body'); if (!body) return;
    var m = /Day\s+(\d+)/.exec(t ? t.textContent : ''), d = m ? 'Kaizen 66 · Day ' + m[1] + ' of 66' : 'Kaizen 66';
    if (body.getAttribute('data-k66d') !== d) body.setAttribute('data-k66d', d);
    // folding "Habits" folds both parts
    var hb = document.querySelector('#kzt2 .kzt-sec[data-sec="hab"] .kzt-fold'), f6 = sec.querySelector('.kzt-fold');
    if (false && f6 && hb && !f6.__kzpin) { f6.__kzpin = 1; f6.addEventListener('click', function () { setTimeout(function () { var a = f6.getAttribute('aria-expanded'); if (hb.getAttribute('aria-expanded') !== a) hb.click(); }, 0); }); }
  }
  function boot() {
    var root = document.getElementById('kzt2'); apply();
    var host = root ? root.parentNode : document.body, q = 0;
    new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; apply(); }); }).observe(host, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();}catch(kzk66Err){setTimeout(function(){throw kzk66Err},0)}

/* ==== kztodoround-1206 ==== */ ;try{(function(){
  // Dec 6 · the founder: with no to-dos left, the "New to-do" row had square bottom corners and a line under it. Round them.
  var Q=''; for(var i=0;i<330;i++) Q+=':not(#Q)';
  var css='html body'+Q+' .kzt-sec form.kzt-add:not(:has(~ ul li)){border-radius:18px!important;border-bottom-color:transparent!important;box-shadow:none!important}';
  var st=document.createElement('style'); st.id='kztodoround-1206'; st.textContent=css;
  function put(){ var hd=document.head||document.documentElement; if(hd.lastElementChild!==st) hd.appendChild(st); }
  put(); document.addEventListener('DOMContentLoaded',put); window.addEventListener('load',put);
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kzbiocard-1207.js ==== */
;try{(function(){
/* Dec 7 · the founder: "your bio pops up every day the first time you open it past 8 am ... your testimony for who you want to become
   at the end of the year, so it gets ingrained in your head." Full-screen card: title, your bio, one button. On/off in Settings
   (When you open Kaizen). The once-a-day timing lives in kzdailyauto above. */
  if (window.__kzbiocard) return; window.__kzbiocard = 1;
  var K = window.KZ || window.K; if (!K) return;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)', OR = '#EBC055';
  function post(m){ try{ window.webkit.messageHandlers.kaizen.postMessage(m); }catch(e){} }
  function esc(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  var css = document.createElement('style'); css.id = 'kzbc-css';
  css.textContent =
    '.kzbc{position:fixed;inset:0;z-index:9995;background:#000;display:flex;flex-direction:column;opacity:0;transition:opacity .35s ease;padding:calc(env(safe-area-inset-top,0px) + 64px) 28px calc(env(safe-area-inset-bottom,0px) + 24px);box-sizing:border-box}' +
    '.kzbc.on{opacity:1}' +
    '.kzbc-l{font:700 13px/1.2 ' + F + ';letter-spacing:.08em;text-transform:uppercase;color:' + OR + ';margin:0 0 18px}' +
    '.kzbc-t{flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;font:600 24px/1.4 ' + F + ';color:#fff;white-space:pre-wrap;word-wrap:break-word;margin:0;letter-spacing:-.3px;transform:translateY(8px);transition:transform .5s cubic-bezier(.2,.8,.2,1)}' +
    '.kzbc.on .kzbc-t{transform:none}' +
    '.kzbc-b{flex:none;margin-top:20px;width:100%;height:54px;border:0;border-radius:16px;background:' + OR + ';color:#000;font:700 17px/1 ' + F + ';-webkit-tap-highlight-color:transparent}' +
    '.kzbc-b:active{opacity:.85}';
  (document.head || document.documentElement).appendChild(css);
  window.KZopenBioCard = function(done){
    var bio = String(K.get('bio', '') || '').trim(); if (!bio || document.querySelector('.kzbc')) return;
    var c = document.createElement('div'); c.className = 'kzbc'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); c.setAttribute('aria-label', 'Who I’m becoming');
    c.innerHTML = '<p class="kzbc-l">Who I’m becoming</p><p class="kzbc-t">' + esc(bio) + '</p><button type="button" class="kzbc-b">Let’s go</button>';
    document.body.appendChild(c); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ c.classList.add('on'); }); });
    c.querySelector('.kzbc-b').addEventListener('click', function(){
      c.classList.remove('on'); post({ type: 'pageScroll', on: true });
      setTimeout(function(){ c.remove(); if (done) done(); }, 360);
    });
  };
})();}catch(kzbcErr){setTimeout(function(){throw kzbcErr},0)}


/* ==== kzsecdrag-1207 ==== */ ;try{(function(){
  // Dec 7 · the founder: hold a section title on Today (Habits, Goals, To-dos, Quit) and drag it up or down.
  // Kaizen 66 travels with Habits. The order is saved in kz_todayOrder.
  if (window.__kzsecdrag) return; window.__kzsecdrag = 1;
  var K = window.KZ, BASE = ['k66', 'hab', 'goal', 'todo', 'quit'];   // Dec 11 · the Focus Habit moves on its own now
  var css = '#kzt2 .kzt-fold{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}' +
    '#kzt2 .kzt-sec.kz-sd-lift{position:relative;z-index:50;transition:none!important;filter:drop-shadow(0 14px 28px rgba(0,0,0,.6))}' +
    '#kzt2 .kzt-sec.kz-sd-lift h2 .kzt-fold-t{color:#EBC055!important}' +
    '#kzt2 .kzt-sec.kz-sd-move{transition:transform .18s ease}' +
    'body.kz-sd-on{-webkit-user-select:none;user-select:none}';
  var st = document.createElement('style'); st.id = 'kzsecdrag-1207'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function blockOf(sec) { return sec; }
  function blocks(list) {
    var out = [], idx = {};
    [].slice.call(list.children).forEach(function (el) {
      if (!el.classList || !el.classList.contains('kzt-sec')) return;
      var s = el.getAttribute('data-sec'); if (!s || s === 'done') return;
      var b = blockOf(s); if (!(b in idx)) { idx[b] = out.length; out.push({ key: b, els: [] }); }
      out[idx[b]].els.push(el);
    });
    return out;
  }
  function saved() { var u = K.get('todayOrder', null); return (Array.isArray(u) && u.length === 5) ? u.slice() : (Array.isArray(u) && u.length === 4) ? ['k66'].concat(u) : BASE.slice(); }
  function save(present) {
    var full = saved(), slots = [];
    full.forEach(function (k, i) { if (present.indexOf(k) > -1) slots.push(i); });
    present.forEach(function (k, i) { full[slots[i]] = k; });
    K.set('todayOrder', full);
  }
  var drag = null, timer = 0, sx = 0, sy = 0, eatClick = 0;
  function top(b) { return b.els[0].getBoundingClientRect().top; }
  function bottom(b) { return b.els[b.els.length - 1].getBoundingClientRect().bottom; }
  function setT(b, y) { b.els.forEach(function (e) { e.style.transform = y ? 'translateY(' + y + 'px) scale(1.02)' : ''; }); }
  function start(fold, y) {
    var list = fold.closest('.kzt-sec') && fold.closest('.kzt-sec').parentNode; if (!list) return;
    var all = blocks(list), key = blockOf(fold.getAttribute('data-fold')), me = all.filter(function (b) { return b.key === key; })[0];
    if (!me || all.length < 2) return;
    drag = { list: list, me: me, grab: y - top(me) };
    me.els.forEach(function (e) { e.classList.add('kz-sd-lift'); });
    document.body.classList.add('kz-sd-on'); post({ type: 'haptic', n: 2 });
  }
  function move(y) {
    var d = drag; setT(d.me, 0);
    var all = blocks(d.list), i = all.map(function (b) { return b.key; }).indexOf(d.me.key);
    var want = y - d.grab, h = bottom(d.me) - top(d.me), mid = want + h / 2;
    var prev = all[i - 1], next = all[i + 1];
    if (prev && want < (top(prev) + bottom(prev)) / 2) { d.me.els.forEach(function (e) { d.list.insertBefore(e, prev.els[0]); }); post({ type: 'haptic', n: 1 }); }
    else if (next && want + h > (top(next) + bottom(next)) / 2) { var after = next.els[next.els.length - 1].nextSibling; d.me.els.forEach(function (e) { d.list.insertBefore(e, after); }); post({ type: 'haptic', n: 1 }); }
    setT(d.me, want - top(d.me));
  }
  function end() {
    var d = drag; drag = null; document.body.classList.remove('kz-sd-on');
    setT(d.me, 0); d.me.els.forEach(function (e) { e.classList.remove('kz-sd-lift'); });
    try { save(blocks(d.list).map(function (b) { return b.key; })); } catch (e) {}
    eatClick = Date.now();
  }
  document.addEventListener('touchstart', function (e) {
    var f = e.target.closest && e.target.closest('#kzt2 .kzt-sec .kzt-fold[data-fold]'); if (!f || e.touches.length !== 1) return;
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; clearTimeout(timer);
    timer = setTimeout(function () { timer = 0; start(f, sy); }, 380);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    var t = e.touches[0]; if (!t) return;
    if (timer && (Math.abs(t.clientX - sx) > 8 || Math.abs(t.clientY - sy) > 8)) { clearTimeout(timer); timer = 0; }
    if (drag) { e.preventDefault(); move(t.clientY); }
  }, { passive: false });
  function stop() { clearTimeout(timer); timer = 0; if (drag) end(); }
  document.addEventListener('touchend', stop, { passive: true });
  document.addEventListener('touchcancel', stop, { passive: true });
  document.addEventListener('click', function (e) { if (Date.now() - eatClick < 600 && e.target.closest && e.target.closest('.kzt-fold')) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', function (e) { if (e.target.closest && e.target.closest('#kzt2 .kzt-fold')) e.preventDefault(); }, true);
})();}catch(kzsdErr){setTimeout(function(){throw kzsdErr},0)}


/* ==== kzreward-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: "the app itself seems boring, need some more satisfaction". Reward moments on Today:
  //  1. every check-off: the circle pops, a burst of sparks in the row's area color, a firm haptic, the check sound
  //  2. the "N of M done today" ring pulses and the count bumps
  //  3. the last box of the day: a full-screen "Day complete" moment with confetti, once a day
  if (window.__kzreward) return; window.__kzreward = 1;
  var K = window.KZ; if (!K) return;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var css = [
    '.kzr-burst{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:99990}',
    '.kzr-burst i{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:var(--c,#EBC055);animation:kzrFly .62s cubic-bezier(.15,.7,.3,1) forwards}',
    '.kzr-burst b{position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;border:2.5px solid var(--c,#EBC055);animation:kzrRing .5s ease-out forwards}',
    '@keyframes kzrFly{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}',
    '@keyframes kzrRing{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.9);opacity:0}}',
    'html body' + Q + ' .kzt-ck.kzr-pop{animation:kzrPop .42s cubic-bezier(.2,1.7,.4,1)!important}',
    '@keyframes kzrPop{0%{transform:scale(.7)}55%{transform:scale(1.22)}100%{transform:scale(1)}}',
    'html body' + Q + ' .kzm-top.kzr-pulse svg{animation:kzrPulse .55s ease-out}',
    'html body' + Q + ' .kzm-top.kzr-pulse b{animation:kzrBump .45s cubic-bezier(.2,1.6,.4,1);display:inline-block}',
    '@keyframes kzrPulse{0%{transform:scale(1);filter:drop-shadow(0 0 0 rgba(235,192,85,0))}40%{transform:scale(1.12);filter:drop-shadow(0 0 10px rgba(235,192,85,.7))}100%{transform:scale(1);filter:drop-shadow(0 0 0 rgba(235,192,85,0))}}',
    '@keyframes kzrBump{0%{transform:scale(1)}40%{transform:scale(1.08);color:#EBC055}100%{transform:scale(1)}}',
    '.kzr-day{position:fixed;inset:0;z-index:99995;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(0,0,0,.88);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;transition:opacity .25s;text-align:center;padding:24px}',
    '.kzr-day.on{opacity:1}',
    '.kzr-day svg{width:132px;height:132px;margin-bottom:10px}',
    '.kzr-day svg circle{fill:none;stroke:#EBC055;stroke-width:6;stroke-dasharray:377;stroke-dashoffset:377;animation:kzrDraw .7s .1s ease-out forwards;transform:rotate(-90deg);transform-origin:50% 50%}',
    '.kzr-day svg path{fill:none;stroke:#fff;stroke-width:8;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:80;stroke-dashoffset:80;animation:kzrDraw .4s .65s ease-out forwards}',
    '@keyframes kzrDraw{to{stroke-dashoffset:0}}',
    '.kzr-day h2{margin:0;font:800 34px/1.1 var(--kz-sans,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;color:#fff;opacity:0;transform:translateY(10px);animation:kzrUp .4s .85s ease-out forwards}',
    '.kzr-day p{margin:0;font:400 17px/1.35 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#8E8E93;opacity:0;transform:translateY(10px);animation:kzrUp .4s 1s ease-out forwards}',
    '.kzr-day em{font-style:normal;color:#EBC055;font-weight:700}',
    '@keyframes kzrUp{to{opacity:1;transform:none}}',
    '.kzr-conf{position:fixed;top:-12px;width:8px;height:14px;border-radius:2px;z-index:99996;pointer-events:none;animation:kzrFall linear forwards}',
    '@keyframes kzrFall{to{transform:translate(var(--dx),110vh) rotate(var(--r));opacity:.9}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzreward-1208'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function burst(x, y, c) {
    var w = document.createElement('div'); w.className = 'kzr-burst'; w.style.left = x + 'px'; w.style.top = y + 'px'; w.style.setProperty('--c', c);
    var h = '<b></b>';
    for (var i = 0; i < 12; i++) { var a = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 26 + Math.random() * 22; h += '<i style="--x:' + Math.round(Math.cos(a) * d) + 'px;--y:' + Math.round(Math.sin(a) * d) + 'px;' + (i % 3 === 0 ? 'background:#fff;width:5px;height:5px' : '') + '"></i>'; }
    w.innerHTML = h; document.body.appendChild(w); setTimeout(function () { w.remove(); }, 800);
  }
  function today() { try { return K.key(K.today()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function counts() {
    var b = document.querySelector('#kzt2 .kzm-top b') || document.querySelector('.kzm-top b'); if (!b) return null;
    var m = (b.textContent || '').match(/(\d+)\s+of\s+(\d+)/); return m ? { n: +m[1], t: +m[2] } : null;
  }
  var focusT = 0;
  function pulse() { var top = document.querySelector('.kzm-top'); if (!top) return; top.classList.remove('kzr-pulse'); void top.offsetWidth; top.classList.add('kzr-pulse'); setTimeout(function () { top.classList.remove('kzr-pulse'); }, 650); }
  function confetti() {
    var C = ['#EBC055', '#EBC567', '#30D158', '#6E98D6', '#fff', '#E58FB0'];
    for (var i = 0; i < 70; i++) { var e = document.createElement('i'); e.className = 'kzr-conf'; e.style.left = (Math.random() * 100) + 'vw'; e.style.background = C[i % C.length];
      e.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      e.style.animationDuration = (1.6 + Math.random() * 1.4) + 's'; e.style.animationDelay = (Math.random() * .5) + 's'; document.body.appendChild(e);
      (function (el) { setTimeout(function () { el.remove(); }, 3800); })(e); }
  }
  function dayDone(t) {
    var key = today(); if (K.get('dayDoneSeen', '') === key) return;
    // Dec 22: it used to cover the rain and the tree growing when the focus habit was the last thing left
    if (window.__kzRainAt && Date.now() - window.__kzRainAt < 3000) { clearTimeout(focusT); focusT = setTimeout(function () { var k = counts(); if (k && k.t > 0 && k.n >= k.t) dayDone(k.t); }, 3050 - (Date.now() - window.__kzRainAt)); return; } K.set('dayDoneSeen', key);
    var o = document.createElement('div'); o.className = 'kzr-day'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Day complete');
    o.innerHTML = '<svg viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="60"/><path d="M42 68l16 16 32-34"/></svg><h2>Day complete.</h2><p>' + (t === 1 ? 'Your habit is done, see you tomorrow.' : 'All <em>' + t + '</em> done, see you tomorrow.') + '</p>';
    document.body.appendChild(o); requestAnimationFrame(function () { o.classList.add('on'); });
    confetti(); post({ type: 'haptic', n: 3 }); setTimeout(function () { post({ type: 'haptic', n: 2 }); }, 700);
    var close = function () { o.classList.remove('on'); setTimeout(function () { o.remove(); }, 260); };
    o.addEventListener('click', close); setTimeout(close, 3600);
  }
  window.KZrewardPreview = dayDone;
  window.addEventListener('click', function (e) {   // window + capture: runs before Today's own check handler
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!ck || ck.getAttribute('aria-pressed') === 'true') return;
    var r = ck.getBoundingClientRect(), li = ck.closest('.kzt-row'), c = (li && getComputedStyle(li).getPropertyValue('--kzc').trim()) || '#EBC055';
    burst(r.left + r.width / 2, r.top + r.height / 2, c); ck.classList.add('kzr-pop'); post({ type: 'haptic', n: 2 });
    setTimeout(pulse, 380);
    [450, 900, 1500, 2300].forEach(function (ms) { setTimeout(function () { var k = counts(); if (k && k.t > 0 && k.n >= k.t) dayDone(k.t); }, ms); });
  }, true);
})();}catch(kzrwErr){setTimeout(function(){throw kzrwErr},0)}


/* ==== kzlook2-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder picked option 2 (minus the side lines): each open row on Today gets a soft wash of its area
  // color from the left, a checked circle fills with its area color and glows, and the "done today" card glows orange
  // with a gradient ring and a slow drifting light. Still dark.
  if (window.__kzlook2) return; window.__kzlook2 = 1;
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var css = [
    // Dec 8 b · the founder: the wash must never look cut off and must follow the card exactly. Each row now spans the
    // card's full width (same text position: margin/padding swap), takes the card's own corner rounding on the first
    // and last row (inherit, so it follows the card wherever the section moves), and the divider is drawn inset.
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' #kzt2 .kzt-sec:not([data-sec="done"]) ul > li.kzt-row{margin-left:-14px!important;margin-right:-14px!important;padding-left:20px!important;padding-right:14px!important;border-bottom:0!important;background-clip:border-box!important}',
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' #kzt2 .kzt-sec:not([data-sec="done"]) ul > li.kzt-row:first-child{border-top-left-radius:inherit!important;border-top-right-radius:inherit!important}',
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' #kzt2 .kzt-sec:not([data-sec="done"]) ul > li.kzt-row:last-child{border-bottom-left-radius:inherit!important;border-bottom-right-radius:inherit!important}',
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' #kzt2 .kzt-sec:not([data-sec="done"]) ul > li.kzt-row:not(.is-done){background:transparent!important}',   // Dec 10 · the founder: no colored wash on habits, goals, quits
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' #kzt2 .kzt-sec:not([data-sec="done"]) ul > li.kzt-row:not(:last-child){background-image:linear-gradient(#1C1C1E,#1C1C1E)!important;background-size:calc(100% - 34px) 1px!important;background-position:20px 100%!important;background-repeat:no-repeat!important}',
    
    'html body' + Q + ' .kzm-top{overflow:hidden!important;background:radial-gradient(120% 140% at 0% 0%, rgba(235,192,85,.28) 0%, rgba(235,192,85,.06) 45%, #141416 75%)!important;border:1px solid rgba(235,192,85,.25)!important}',
    'html body' + Q + ' .kzm-top > svg:first-child circle:nth-of-type(2), html body' + Q + ' .kzm-top > svg:first-child path{stroke:url(#kzg2)!important;filter:drop-shadow(0 0 6px rgba(235,192,85,.6))}',
    'html body' + Q + ' .kzm-top::after{content:"";position:absolute;right:-30px;top:-30px;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle, rgba(235,197,103,.25), transparent 70%);animation:kz2float 6s ease-in-out infinite;pointer-events:none}',
    '@keyframes kz2float{50%{transform:translate(-14px,10px) scale(1.1)}}',
    '@media (prefers-reduced-motion: reduce){html body' + Q + ' .kzm-top::after{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzlook2-1208'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function defs() { var s = document.querySelector('.kzm-top > svg:first-child'); if (s && !s.querySelector('#kzg2')) s.insertAdjacentHTML('afterbegin', '<defs><linearGradient id="kzg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EBC567"/><stop offset="1" stop-color="#FF5E3A"/></linearGradient></defs>'); }
  var q = 0; new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; defs(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  defs();
})();}catch(kzl2Err){setTimeout(function(){throw kzl2Err},0)}


/* ==== kzweek-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder liked the "Your week" recap mockup. The first time you open Kaizen in a new week (Mon–Sun),
  // a full-screen recap of last week: days you showed up, check-offs vs the week before, % of habits done, a bar per
  // day (best day lit), and each daily habit's x of 7 (green 5+, red 3 or less). Tap "Plan next week" → Plan.
  // window.KZweekRecap(true) shows it any time (preview).
  if (window.__kzweek) return; window.__kzweek = 1;
  var K = window.KZ; if (!K) return;
  var pad = function (n) { return ('0' + n).slice(-2); };
  var key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var MS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function monday(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function week(start) {
    var done = K.get('done', {}) || {}, gs = (K.goals ? K.goals() : []) || [], days = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i); var k = key(d), n = 0;
      gs.forEach(function (g) { if ((done[g.id] || {})[k]) n++; });
      try { n += (K.todosDoneOn ? K.todosDoneOn(k) : []).length; } catch (e) {}
      days.push({ k: k, n: n });
    }
    return days;
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function build(force) {
    var now = K.today ? K.today() : new Date(), thisMon = monday(now), last = new Date(thisMon); last.setDate(thisMon.getDate() - 7);
    var wk = key(thisMon);
    if (!force && K.get('weekSeen', '') === wk) return null;
    var W = week(last), total = W.reduce(function (a, d) { return a + d.n; }, 0);
    if (!force && total === 0) { K.set('weekSeen', wk); return null; }   // nothing to recap (new user)
    var prev = new Date(last); prev.setDate(last.getDate() - 7);
    var P = week(prev).reduce(function (a, d) { return a + d.n; }, 0), diff = total - P;
    var best = true; for (var b = 2; b <= 8; b++) { var s0 = new Date(last); s0.setDate(last.getDate() - 7 * b); if (week(s0).reduce(function (a, d) { return a + d.n; }, 0) >= total) { best = false; break; } }
    var showed = W.filter(function (d) { return d.n > 0; }).length;
    var done = K.get('done', {}) || {}, habits = ((K.goals ? K.goals() : []) || []).filter(function (g) { return g.kind === 'daily'; });
    var rows = habits.map(function (g) { var c = W.filter(function (d) { return (done[g.id] || {})[d.k]; }).length; return { name: g.name, c: c }; }).sort(function (a, b) { return b.c - a.c; });
    var hd = rows.reduce(function (a, r) { return a + r.c; }, 0), pct = habits.length ? Math.round(100 * hd / (habits.length * 7)) : 0;
    var max = Math.max.apply(null, W.map(function (d) { return d.n; }).concat([1])), bi = W.map(function (d) { return d.n; }).indexOf(max);
    var head = best && P > 0 ? 'Best week yet.' : diff > 0 ? 'Up from last week.' : diff < 0 ? (showed >= 7 ? 'Every day, again.' : 'A slower week.') : 'Steady week.';   // Dec 9: 7 of 7 days isn't "slower"
    if (!P && !force) head = 'Your first week.';
    var end = new Date(last); end.setDate(last.getDate() + 6);
    var range = MS[last.getMonth()] + ' ' + last.getDate() + '–' + (end.getMonth() !== last.getMonth() ? MS[end.getMonth()] + ' ' : '') + end.getDate();
    var L = ['M','T','W','T','F','S','S'];
    var h = '<div class="kzwk-in"><div class="kzwk-k">YOUR WEEK · ' + range.toUpperCase() + '</div><h1>' + head + '</h1><p class="kzwk-s">You showed up ' + showed + ' of 7 days.</p>' +
      '<div class="kzwk-big"><div class="kzwk-c o"><b>' + total + '</b><span>check-offs' + (P ? ' · ' + (diff >= 0 ? 'up ' + diff : 'down ' + (-diff)) : '') + '</span></div><div class="kzwk-c"><b>' + pct + '%</b><span>of your habits done</span></div></div>' +
      '<div class="kzwk-bars">' + W.map(function (d, i) { return '<div class="' + (i === bi && d.n ? 'hi' : '') + '" style="height:' + Math.max(6, Math.round(100 * d.n / max)) + '%"><span>' + L[i] + '</span></div>'; }).join('') + '</div>' +
      rows.slice(0, 4).map(function (r) { return '<div class="kzwk-row"><span>' + esc(r.name) + '</span><b class="' + (r.c >= 5 ? 'g' : r.c <= 3 ? 'r' : '') + '">' + r.c + ' of 7</b></div>'; }).join('') +
      '<button type="button" class="kzwk-btn" data-kzwk="plan">Plan next week</button><button type="button" class="kzwk-x" data-kzwk="x">Close</button></div>';
    K.set('weekSeen', wk);
    return h;
  }
  var css = [
    '.kzwk{position:fixed;inset:0;z-index:99994;background:#000;color:#fff;overflow-y:auto;-webkit-overflow-scrolling:touch;opacity:0;transform:translateY(24px);transition:opacity .3s,transform .35s cubic-bezier(.2,.9,.3,1);font-family:var(--kz-sans,-apple-system,system-ui,sans-serif)}',
    '.kzwk.on{opacity:1;transform:none}',
    '.kzwk-in{padding:calc(env(safe-area-inset-top,0px) + 56px) 24px calc(env(safe-area-inset-bottom,0px) + 24px);max-width:520px;margin:0 auto}',
    '.kzwk-k{font:700 13px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);letter-spacing:.12em;color:#EBC055}',
    '.kzwk h1{font:800 40px/1.05 var(--kz-sans,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;margin:10px 0 6px}',
    '.kzwk-s{color:#8E8E93;font-size:17px;margin:0 0 24px}',
    '.kzwk-big{display:flex;gap:12px;margin-bottom:12px}',
    '.kzwk-c{flex:1;background:#141416;border:1px solid #232326;border-radius:18px;padding:16px}',
    '.kzwk-c b{display:block;font:800 34px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);letter-spacing:-.02em}.kzwk-c span{color:#8E8E93;font-size:13px}',
    '.kzwk-c.o{background:linear-gradient(135deg,rgba(235,192,85,.3),rgba(235,192,85,.05)),#141416;border-color:rgba(235,192,85,.35)}',
    '.kzwk-bars{display:flex;align-items:flex-end;gap:10px;height:140px;background:#141416;border:1px solid #232326;border-radius:18px;padding:16px 16px 30px;margin-bottom:12px}',
    '.kzwk-bars div{flex:1;border-radius:6px 6px 3px 3px;background:#2A2A2E;position:relative;transform-origin:bottom;animation:kzwkGrow .6s cubic-bezier(.2,.9,.3,1) both}',
    '.kzwk-bars div:nth-child(2){animation-delay:.05s}.kzwk-bars div:nth-child(3){animation-delay:.1s}.kzwk-bars div:nth-child(4){animation-delay:.15s}.kzwk-bars div:nth-child(5){animation-delay:.2s}.kzwk-bars div:nth-child(6){animation-delay:.25s}.kzwk-bars div:nth-child(7){animation-delay:.3s}',
    '@keyframes kzwkGrow{from{transform:scaleY(0)}}',
    '.kzwk-bars div.hi{background:linear-gradient(#EBC567,#EBBC46);box-shadow:0 0 14px rgba(235,192,85,.45)}',
    '.kzwk-bars div span{position:absolute;bottom:-21px;left:0;right:0;text-align:center;font-size:11px;color:#8E8E93}',
    '.kzwk-row{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#141416;border:1px solid #232326;border-radius:14px;padding:14px 16px;margin-bottom:8px;font-size:16px}',
    '.kzwk-row span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.kzwk-row b{flex:0 0 auto;font-weight:700;color:#fff}.kzwk-row b.g{color:#30D158}.kzwk-row b.r{color:#FF453A}',
    '.kzwk-btn{display:block;width:100%;margin:18px 0 0;border:0;background:linear-gradient(135deg,#EBC35F,#EBBC46);color:#fff;border-radius:16px;padding:17px;font:700 17px var(--kz-sans,-apple-system,system-ui,sans-serif)}',
    '.kzwk-x{display:block;width:100%;margin:6px 0 0;border:0;background:none;color:#8E8E93;padding:12px;font:400 15px var(--kz-sans,-apple-system,system-ui,sans-serif)}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzweek-1208'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function show(html) {
    var o = document.createElement('div'); o.className = 'kzwk'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Your week'); o.innerHTML = html;
    document.body.appendChild(o); requestAnimationFrame(function () { o.classList.add('on'); });
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 2 }); } catch (e) {}
    o.addEventListener('click', function (e) { var b = e.target.closest('[data-kzwk]'); if (!b) return; var a = b.getAttribute('data-kzwk');
      o.classList.remove('on'); setTimeout(function () { o.remove(); if (a === 'plan') location.href = '/pages/plan'; }, 280); });
  }
  window.KZweekRecap = function (force) { var h = build(!!force); if (h) show(h); };
  // wait for the daily bio / quote cards to be gone, then show once
  var tries = 0;
  (function wait() {
    if (!document.getElementById('kzt2')) { if (++tries < 40) return setTimeout(wait, 500); return; }
    var busy = [].some.call(document.querySelectorAll('.kzbc.on, .kz-qcard.in, .kzr-day, .kz-p3.on, .kz-sheet49.on, [role="dialog"][aria-modal="true"]:not(.kzwk):not([hidden])'), function (e) { var c = getComputedStyle(e); return e.getClientRects().length && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05; });
    if (busy) { if (++tries < 240) return setTimeout(wait, 1000); return; }
    // Dec 18 · the founder: nothing pops up on open. The recap opens only when you ask for it from Me ("Your week").
  })();
  function askedFor() { var f = null; try { f = localStorage.getItem('kz_openweek'); } catch (e) {} if (!f) return; try { localStorage.removeItem('kz_openweek'); } catch (e) {} setTimeout(function () { window.KZweekRecap(true); }, 350); }
  askedFor(); document.addEventListener('visibilitychange', function () { if (!document.hidden) askedFor(); });
})();}catch(kzwkErr){setTimeout(function(){throw kzwkErr},0)}


/* ==== kzexpand-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: the week rings and the Kaizen 66 block grid only when you want them. Tap the "N of M done
  // today" card to open them under it; tap the card again to close. Remembers open/closed.
  // Dec 8 (later) · the founder: take the panel and its arrow away. Switched off; the card is a plain card again.
  return;
  var K = window.KZ; if (!K) return;
  var pad = function (n) { return ('0' + n).slice(-2); }, key = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var Q = ''; Q += ':not(' + Array(41).join('#Q') + ')';   /* Dec 11 · same priority as 40 separate :not(#Q), checked in one step */
  var css = [
    'html body' + Q + ' .kzm-top{cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s}',
    'html body' + Q + ' .kzm-top:active{transform:scale(.985)}',
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' .kzm-top svg.kzx-chev{position:absolute!important;right:18px!important;top:50%!important;left:auto!important;bottom:auto!important;width:18px!important;height:18px!important;min-width:0!important;margin:0!important;padding:0!important;transform:translateY(-50%)!important;color:#8E8E93!important;stroke:#8E8E93!important;filter:none!important;transition:transform .25s!important}', 'html body' + Q + ' .kzm-top .kzx-chev path{stroke:#8E8E93!important;filter:none!important}',
    'html body' + Q + Q + Q + Q + Q + Q + Q + Q + Q + Q + ' .kzm-top.kzx-open svg.kzx-chev{transform:translateY(-50%) rotate(180deg)!important}',
    '.kzx{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s cubic-bezier(.2,.9,.3,1),opacity .25s;opacity:0}',
    '.kzx.on{grid-template-rows:1fr;opacity:1}',
    '.kzx > div{overflow:hidden;min-height:0}',
    '.kzx-w,.kzx-k{margin-top:10px;padding:16px;border-radius:18px;background:#141416;border:1px solid #232326}',
    '.kzx-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}',
    '.kzx-h b{font:700 17px/1.2 var(--kz-sans);color:#fff}.kzx-h span{font:600 13px var(--kz-sans);color:#EBC055}',
    '.kzx-d{display:flex;justify-content:space-between}',
    '.kzx-d div{display:flex;flex-direction:column;align-items:center;gap:6px;font:600 12px var(--kz-sans);color:#8E8E93}',
    '.kzx-d div.td{color:#fff}',
    '.kzx-d i{width:34px;height:34px;border-radius:50%;background:conic-gradient(#EBC055 calc(var(--f)*360deg),#26262A 0);display:block;position:relative}',
    '.kzx-d i::after{content:"";position:absolute;inset:5px;border-radius:50%;background:#141416}',
    '.kzx-d i.full{background:#EBC055;box-shadow:0 0 10px rgba(235,192,85,.5)}.kzx-d i.full::after{display:none}',
    '.kzx-d i.fut{background:none;box-shadow:inset 0 0 0 1.5px #2C2C2E}.kzx-d i.fut::after{display:none}',
    '.kzx-k{background:linear-gradient(135deg,rgba(235,192,85,.22),rgba(235,192,85,.04) 60%),#141416;border-color:rgba(235,192,85,.3)}',
    '.kzx-kt{display:flex;justify-content:space-between;align-items:center;gap:10px}.kzx-kt b{font:700 17px/1.2 var(--kz-sans);color:#fff}',
    '.kzx-kt span{flex:0 0 auto;font:800 13px var(--kz-sans);color:#1a0d05;background:#EBC055;border-radius:10px;padding:4px 9px}',
    '.kzx-ks{font:400 13px/1.35 var(--kz-sans);color:#c9c9ce;margin:4px 0 12px}',
    '.kzx-g{display:grid;grid-template-columns:repeat(22,1fr);gap:3px}',
    '.kzx-g i{height:9px;border-radius:3px;background:#2A2A2E}.kzx-g i.on{background:#EBC055}.kzx-g i.now{background:#fff;box-shadow:0 0 8px #EBC055}.kzx-g i.ms{outline:1.5px solid #EBC567;outline-offset:1px}',
    '.kzx-m{display:flex;justify-content:space-between;margin-top:10px;font:600 12px var(--kz-sans);color:#8E8E93}.kzx-m em{font-style:normal;color:#EBC567}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzexpand-1208'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function data() {
    var done = K.get('done', {}) || {}, gs = (K.goals ? K.goals() : []) || [], t = K.today ? K.today() : new Date();
    var cnt = function (k) { var n = 0; gs.forEach(function (g) { if ((done[g.id] || {})[k]) n++; }); try { n += (K.todosDoneOn ? K.todosDoneOn(k) : []).length; } catch (e) {} return n; };
    var dow = (t.getDay() + 6) % 7, mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - dow), days = [];
    for (var i = 0; i < 7; i++) { var d = new Date(mon); d.setDate(mon.getDate() + i); var k = key(d), n = gs.length ? gs.filter(function (g) { return (done[g.id] || {})[k]; }).length / gs.length : 0; days.push({ f: i > dow ? -1 : n, td: i === dow }); }
    var sk = 0, d0 = new Date(t.getFullYear(), t.getMonth(), t.getDate()); if (!cnt(key(d0))) d0.setDate(d0.getDate() - 1);
    while (sk < 999 && cnt(key(d0))) { sk++; d0.setDate(d0.getDate() - 1); }
    var run = null; try { var r = (K.get('k66', null) || {}).run; if (r && r.goal) { var g = gs.filter(function (x) { return x.id === r.goal; })[0]; if (g) { var a = new Date(r.start + 'T12:00:00'), b = new Date(key(t) + 'T12:00:00'); var dd = Math.min(66, Math.max(1, Math.round((b - a) / 864e5) + 1)); try { var lab = document.getElementById('kzt2'); var mm = lab && (lab.textContent || '').match(/(?:Kaizen 66|Focus Habit)\s*·\s*Day\s+(\d+)/); if (mm) dd = +mm[1]; } catch (e) {} run = { name: g.name, day: dd }; } } } catch (e) {}
    return { days: days, streak: sk, run: run };
  }
  function paint(box) {
    var D = data(), L = ['M','T','W','T','F','S','S'];
    var h = '<div><div class="kzx-w"><div class="kzx-h"><b>This week</b>' + (D.streak > 1 ? '<span>🔥 ' + D.streak + '-day streak</span>' : '') + '</div><div class="kzx-d">' +
      D.days.map(function (d, i) { return '<div class="' + (d.td ? 'td' : '') + '"><i class="' + (d.f < 0 ? 'fut' : d.f >= 1 ? 'full' : '') + '" style="--f:' + Math.max(0, d.f) + '"></i>' + L[i] + '</div>'; }).join('') + '</div></div>';
    if (D.run) {
      var cells = '', MS = { 21: 1, 30: 1, 45: 1, 66: 1 }, next = [21, 30, 45, 66].filter(function (x) { return x > D.run.day; })[0], NM = { 21: 'Three weeks', 30: 'Locked in', 45: 'Second nature', 66: 'Habit built' };
      for (var i = 1; i <= 66; i++) cells += '<i class="' + (i < D.run.day ? 'on' : i === D.run.day ? 'now' : '') + '"></i>';   // Dec 8: no milestone outlines (the founder)
      h += '<div class="kzx-k"><div class="kzx-kt"><b>' + esc(D.run.name) + ' is becoming a habit</b><span>Day ' + D.run.day + '/66</span></div><div class="kzx-ks">' + Math.round(100 * D.run.day / 66) + '% of the way. Each day you check it off lights the next block.</div><div class="kzx-g">' + cells + '</div>' +
        '<div class="kzx-m"><span>Day 1</span>' + (next ? '<span>Next: <em>Day ' + next + ' · ' + NM[next] + '</em></span>' : '<span><em>Habit built</em></span>') + '<span>66</span></div></div>';
    }
    box.innerHTML = h + '</div>';
  }
  var open = !!K.get('todayExpand', false);
  function sync() {
    var top = document.querySelector('#kzt2 .kzm-top') || document.querySelector('.kzm-top'); if (!top) return;
    if (!top.querySelector('.kzx-chev')) { top.style.position = top.style.position || 'relative'; top.insertAdjacentHTML('beforeend', '<svg class="kzx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'); top.setAttribute('role', 'button'); top.setAttribute('aria-label', 'Show this week'); }
    var box = top.nextElementSibling && top.nextElementSibling.classList.contains('kzx') ? top.nextElementSibling : null;
    if (!box) { box = document.createElement('div'); box.className = 'kzx'; top.parentNode.insertBefore(box, top.nextSibling); }
    top.classList.toggle('kzx-open', open); top.setAttribute('aria-expanded', String(open));
    if (open) { if (!box.__p || box.__p !== JSON.stringify(data())) { box.__p = JSON.stringify(data()); paint(box); } requestAnimationFrame(function () { box.classList.add('on'); }); } else box.classList.remove('on');
  }
  document.addEventListener('click', function (e) {
    var top = e.target.closest && e.target.closest('.kzm-top'); if (!top) return;
    e.preventDefault(); open = !open; K.set('todayExpand', open); sync();
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
  }, true);
  var q = 0; new MutationObserver(function () { if (q) return; q = 1; requestAnimationFrame(function () { q = 0; sync(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  sync();
})();}catch(kzxErr){setTimeout(function(){throw kzxErr},0)}

/* ==== kzweekA-1208 ==== */ ;try{(function(){var st=document.createElement('style');st.id='kzweekA';st.textContent='html body .kzx-d i:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){width:36px!important;height:36px!important;border-radius:9px!important;background:linear-gradient(to top,#EBC055 calc(var(--f)*100%),#26262A 0)!important;box-shadow:none!important}html body .kzx-d i:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q)::after{display:none!important}html body .kzx-d i.full:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){background:#EBC055!important;box-shadow:0 0 10px rgba(235,192,85,.45)!important}html body .kzx-d i.fut:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){background:transparent!important;box-shadow:inset 0 0 0 1.5px #2C2C2E!important}html body .kzx-d div.td i:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){outline:2px solid #fff;outline-offset:2px}';(document.head||document.documentElement).appendChild(st);})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzob-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: onboarding matches the new looks. Area chips use the same coloured-dot chips as the add sheet,
     inputs match, ideas wrap, each step's parts slide in once, the progress bar fills with a glow, the welcome mark draws
     itself, and "Take your first step" is a goal card with this week's squares. */
  if (window.__kzob) return; window.__kzob = 1;
  var Q = ''; Q += ':not(' + Array(221).join('#Q') + ')';   /* Dec 11 · same priority as 220 separate :not(#Q), checked in one step */
  var W = 'html body .kz-welcome' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = [
    /* step parts slide in */
    W + ' .kz-wl-step:not([hidden]) > *{animation:kzobUp .5s cubic-bezier(.2,1,.3,1) both}',
    W + ' .kz-wl-step:not([hidden]) > *:nth-child(2){animation-delay:.08s}', W + ' .kz-wl-step:not([hidden]) > *:nth-child(3){animation-delay:.16s}', W + ' .kz-wl-step:not([hidden]) > *:nth-child(4){animation-delay:.24s}',
    '@keyframes kzobUp{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}',
    W + ' .kz-wl-step:not([hidden]) .kz-wl-pchip{animation:kzobPop .35s cubic-bezier(.2,1.5,.4,1) both}',
    '@keyframes kzobPop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}',
    /* progress */
    W + ' .kz-w-dots i{transition:background .4s,box-shadow .4s!important}',
    W + ' .kz-w-dots i.on,' + W + ' .kz-w-dots i[class*="on"]{box-shadow:0 0 8px rgba(235,192,85,.55)}',
    /* chips: same as the add sheet */
    W + ' .kz-chip{min-height:0!important;padding:10px 14px 10px 12px!important;border-radius:12px!important;border:0!important;background:#2C2C2E!important;color:#E4E4E7!important;font:700 15px/1 ' + F + '!important;display:inline-flex!important;align-items:center!important;gap:8px!important}',
    W + ' .kz-chip[data-gp]::before{content:"";width:9px;height:9px;border-radius:50%;background:var(--pc,#636366);flex:none}',
    W + ' .kz-chip[aria-pressed="true"]{background:color-mix(in srgb,var(--pc,#EBC055) 18%,#1C1C1E)!important;box-shadow:inset 0 0 0 1.5px var(--pc,#EBC055)!important;color:#fff!important}',
    W + ' .kz-wl-pchip{min-height:0!important;padding:10px 14px 10px 12px!important;border-radius:12px!important;border:0!important;background:#2C2C2E!important;color:#E4E4E7!important;font:700 15px/1 ' + F + '!important;gap:8px!important;transition:background .2s,box-shadow .2s,transform .15s!important}',
    W + ' .kz-wl-pchip:active{transform:scale(.95)!important}',
    W + ' .kz-wl-pchip > i,' + W + ' .kz-wl-pchip > .kzob-dot{display:block!important;width:9px!important;height:9px!important;border-radius:50%!important;flex:none!important;background:var(--pc,#636366)!important;margin:0!important}',
    W + ' .kz-wl-pchip.on{background:color-mix(in srgb,var(--pc) 18%,#1C1C1E)!important;box-shadow:inset 0 0 0 1.5px var(--pc)!important;color:#fff!important}',
    W + ' .kz-wl-chips{display:flex!important;flex-wrap:wrap!important;gap:8px!important}',
    /* inputs: same as the add sheet */
    W + ' input[type="text"],' + W + ' input:not([type]),' + W + ' textarea{background:#111!important;border:1.5px solid #2C2C2E!important;border-radius:16px!important;color:#fff!important;font:600 17px ' + F + '!important;transition:border-color .2s!important}',
    W + ' input[type="text"]:focus,' + W + ' input:not([type]):focus,' + W + ' textarea:focus{border-color:#EBC055!important;outline:0!important}',
    /* idea chips (goal / step suggestions) wrap instead of running off the edge */
    W + ' .kz-wl-step .kz-wl-row,' + W + ' .kz-wl-step .kz-wgp{flex-wrap:wrap!important;overflow:visible!important;gap:8px!important}',
    /* welcome mark draws in */
    W + ' .kz-mark path{stroke-dasharray:240;stroke-dashoffset:240;animation:kzobDraw 1.2s .25s cubic-bezier(.6,0,.2,1) forwards}', '@keyframes kzobDraw{to{stroke-dashoffset:0}}',
    W + ' .kz-mark{animation:kzobLogo 1.6s cubic-bezier(.2,1,.3,1) both}',
    W + ' .kz-wl-center > *:not(svg){animation:kzobUp .6s cubic-bezier(.2,1,.3,1) both}', W + ' .kz-wl-center > h2{animation-delay:.9s!important}', W + ' .kz-wl-center > p{animation-delay:1.05s!important}',
    '@keyframes kzobLogo{0%{opacity:0;transform:translateY(10px) scale(.8);filter:drop-shadow(0 0 0 rgba(235,192,85,0))}60%{opacity:1;filter:drop-shadow(0 0 18px rgba(235,192,85,.7))}100%{transform:none;filter:drop-shadow(0 0 8px rgba(235,192,85,.35))}}',
    /* first step: a goal card */
    W + ' .kz-wl-first .kz-w-frow{background:#141416!important;border-radius:20px!important;padding:16px!important;border:0!important;margin-top:6px!important}', W + ' .kz-wl-first .kzob-card-x{background:#141416;border-radius:20px;padding:16px;display:flex;align-items:center;gap:12px}',
    W + ' .kzob-card .kzob-t{flex:1;min-width:0}',
    W + ' .kzob-wk{display:flex;gap:4px;margin-top:10px}.kzob-wk i{width:16px;height:16px;border-radius:5px;background:#26262A;display:block}.kzob-wk i.td{background:transparent;box-shadow:inset 0 0 0 2px #fff}.kzob-wk i.on{background:#EBC055;box-shadow:none}',
    W + ' .kzob-wk em{font:600 12px ' + F + ';font-style:normal;color:#8E8E93;margin-left:6px;align-self:center}'
  ].join('');
  var st = document.createElement('style'); st.id = 'kzob-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function run() {
    q = 0;
    var wl = document.querySelector('.kz-welcome'); if (!wl || wl.hidden) return;   // Dec 11: onboarding only; once it's closed this used to measure the page on every change (check-offs included)
    [].forEach.call(wl.querySelectorAll('.kz-wl-pchip'), function (b) {
      var t = b.firstChild; if (t && t.nodeType === 3 && /^\+\s/.test(t.nodeValue)) { t.nodeValue = t.nodeValue.replace(/^\+\s/, ''); var d = document.createElement('span'); d.className = 'kzob-dot'; b.insertBefore(d, b.firstChild); }
    });
    [].forEach.call(wl.querySelectorAll('.kz-wl-pchip, .kz-chip[data-gp]'), function (b) {
      var on = b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true';
      if (on) { var pc = (b.style.getPropertyValue('--pc') || getComputedStyle(b).getPropertyValue('--pc') || '#EBC055').trim();
        b.style.setProperty('background', 'color-mix(in srgb,' + pc + ' 18%,#1C1C1E)', 'important'); b.style.setProperty('box-shadow', 'inset 0 0 0 1.5px ' + pc, 'important'); b.style.setProperty('color', '#fff', 'important'); b.style.setProperty('-webkit-text-fill-color', '#fff', 'important'); }
      else if (b.style.getPropertyValue('box-shadow')) { ['background', 'box-shadow', 'color', '-webkit-text-fill-color'].forEach(function (x) { b.style.removeProperty(x); }); }
    });
    var row = wl.querySelector('.kz-wl-first .kz-w-frow');
    if (row && row.getClientRects().length) {
      var txt = row.querySelector('.kz-w-ftxt'), wk = row.querySelector('.kzob-wk'), on = row.getAttribute('aria-pressed') === 'true';
      if (txt && !wk) { wk = document.createElement('span'); wk.className = 'kzob-wk'; txt.appendChild(wk); }
      var h = '<i></i><i></i><i></i><i></i><i></i><i></i><i class="' + (on ? 'on' : 'td') + '"></i><em>' + (on ? 'Day 1 done' : 'Day 1') + '</em>';
      if (wk && wk.__h !== h) { wk.innerHTML = h; wk.__h = h; }
    }
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (ms[i].type === 'attributes' && ms[i].attributeName === 'class' && !(t.classList && (t.classList.contains('kz-wl-pchip')))) continue; if (t.closest && (t.closest('.kzob-wk') || t.classList && t.classList.contains('kzob-dot'))) continue; soon(); return; } })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-pressed', 'class'] });
  soon();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdonewhite-1208 ==== */ ;try{(function(){var st=document.createElement('style');st.id='kzdonewhite';st.textContent='html body #kzt2 .kzt-row.is-done .kzt-ck:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){background:#fff!important;border-color:#fff!important;box-shadow:none!important;color:#000!important}html body #kzt2 .kzt-row.is-done .kzt-ck:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) svg{color:#000!important;stroke:#000!important}html body #kzt2 .kzt-row.is-done .kzt-ck:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) svg *{stroke:#000!important}';(document.head||document.documentElement).appendChild(st);})();}catch(e){setTimeout(function(){throw e},0)}





/* ==== kzvoicenote-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked "Voice first" for Quick note: it opens to a glowing mic that starts listening, your words
     appear as you talk with a live wave, then area chips fade in and Done saves it ("Saved to Health"). "Type instead"
     drops to the keyboard. Where speech isn't available it opens straight to typing. Saves through the normal note sheet. */
  if (window.__kzvn) return; window.__kzvn = 1;
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var css = '.kzvn{position:fixed;inset:0;z-index:2147482000;background:radial-gradient(70% 50% at 50% 42%,#2a1205,#000 72%);color:#fff;font-family:' + F + ';opacity:0;transition:opacity .16s ease-out;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 14px) 22px calc(env(safe-area-inset-bottom,0px) + 18px)}.kzvn.on{opacity:1}' +
    '.kzvn-tb{display:flex;justify-content:space-between;align-items:center;font:600 16px ' + F + '}.kzvn-tb button{background:none;border:0;color:#A1A1AA;font:inherit;padding:8px 0}.kzvn-tb .go{color:#EBC976;font-weight:800}.kzvn-tb .st{font:700 13px ' + F + ';color:rgba(255,255,255,.5);letter-spacing:.5px}' +
    '.kzvn textarea{margin-top:18px;flex:1 1 0;min-height:90px;max-height:none;background:none;border:0;outline:0;resize:none;color:#fff;font:600 24px/1.4 ' + F + ';caret-color:#EBC055}.kzvn textarea::placeholder{color:#52525B}' +
    '.kzvn-mid{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-height:0;margin:12px 0 4px}' +   /* Dec 11 · the founder: the mic sits lower and smaller so the note has room */
    '.kzvn-orb{position:relative;width:128px;height:128px;border-radius:50%;border:0;background:radial-gradient(circle at 35% 30%,#EBD08B,#EBC055 55%,#A9862C);box-shadow:0 0 60px rgba(235,192,85,.55);display:grid;place-items:center;transition:transform .4s cubic-bezier(.3,1.4,.5,1),width .4s,height .4s;-webkit-tap-highlight-color:transparent}' +
    '.kzvn-orb svg{width:40px;height:40px}.kzvn.listen .kzvn-orb::before,.kzvn.listen .kzvn-orb::after{content:"";position:absolute;inset:-14px;border-radius:50%;border:2px solid rgba(235,192,85,.5);animation:kzvnWv 1.8s ease-out infinite}.kzvn.listen .kzvn-orb::after{animation-delay:.9s}' +
    '@keyframes kzvnWv{from{transform:scale(.9);opacity:1}to{transform:scale(1.5);opacity:0}}' +
    '.kzvn:not(.listen) .kzvn-orb{width:72px;height:72px;box-shadow:0 0 24px rgba(235,192,85,.35)}.kzvn:not(.listen) .kzvn-orb svg{width:28px;height:28px}' +
    '.kzvn .kzvn-orb{width:92px!important;height:92px!important}.kzvn .kzvn-orb svg{width:30px!important;height:30px!important}.kzvn:not(.listen) .kzvn-orb{width:60px!important;height:60px!important}.kzvn:not(.listen) .kzvn-orb svg{width:22px!important;height:22px!important}.kzvn.listen .kzvn-orb::before,.kzvn.listen .kzvn-orb::after{inset:-10px}' +
    '.kzvn-bot{display:flex;justify-content:space-between;align-items:center;margin-top:12px}.kzvn-bot .kzvn-type{margin-top:0}' +
    '.kzvn-ah{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:12px;padding:9px 12px;background:#1F1F22;color:#E4E4E7;font:700 14px ' + F + '}.kzvn-ah .d{width:9px;height:9px;border-radius:50%;background:var(--c,#636366)}.kzvn-ah b{color:#8E8E93;transition:transform .25s}.kzvn.aopen .kzvn-ah b{transform:rotate(-90deg)}' +
    '.kzvn:not(.aopen) .kzvn-chips{display:none!important}.kzvn.aopen .kzvn-chips{margin-top:10px;flex:none;opacity:1!important;transform:none!important;pointer-events:auto!important}' +   /* areas at the bottom, folded until you open them */
    '.kzvn-wave{display:none!important}' +   /* Dec 10 · the founder: the bars looped the same way whatever you said; gone */
    '.kzvn-wave{height:46px;display:flex;align-items:center;gap:4px;transition:opacity .3s}.kzvn:not(.listen) .kzvn-wave{opacity:0}.kzvn-wave i{width:4px;border-radius:2px;background:#EBC976;animation:kzvnB .6s ease-in-out infinite alternate}@keyframes kzvnB{from{height:8px}to{height:44px}}' +
    '.kzvn-chips{display:flex;flex-wrap:wrap;gap:8px;opacity:0;transform:translateY(10px);transition:all .35s;pointer-events:none}.kzvn.has .kzvn-chips{opacity:1;transform:none;pointer-events:auto}' +
    '.kzvn-chips button{display:inline-flex;align-items:center;gap:7px;border:0;border-radius:12px;padding:9px 12px;background:#1F1F22;color:#E4E4E7;font:700 14px ' + F + '}.kzvn-chips button i{width:9px;height:9px;border-radius:50%;background:var(--c)}.kzvn-chips button.on{background:color-mix(in srgb,var(--c) 18%,#111);box-shadow:inset 0 0 0 1.5px var(--c);color:#fff}' +
    '.kzvn-type{align-self:flex-end;margin-top:14px;background:none;border:0;color:#A1A1AA;font:700 14px ' + F + '}' +
    '.kzvn-pill{position:fixed;left:50%;top:42%;z-index:2147482001;transform:translate(-50%,0) scale(.6);opacity:0;background:#1F1F22;color:#fff;border-radius:22px;padding:13px 20px;font:800 15px ' + F + ';transition:all .45s cubic-bezier(.2,1.5,.4,1);box-shadow:0 20px 50px rgba(0,0,0,.5)}.kzvn-pill.on{opacity:1;transform:translate(-50%,0) scale(1)}' +
    'html.kzvn-saving .kznt-sheet,html.kzvn-saving .kznt-layer,html.kzvn-saving .kznt{opacity:0!important;pointer-events:none!important}';
  var st = document.createElement('style'); st.id = 'kzvn-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  window.KZvoiceNote = function () {
    var K = window.KZ, SR = window.SpeechRecognition || window.webkitSpeechRecognition, P = (K && K.PATHS) || [];
    var w = ''; for (var i = 0; i < 24; i++) w += '<i style="animation-delay:' + (i % 6 * 0.1).toFixed(1) + 's"></i>';
    var o = document.createElement('div'); o.className = 'kzvn'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Quick note');
    o.innerHTML = '<div class="kzvn-tb"><button type="button" data-v="x">Cancel</button><span class="st" data-v="st"></span><button type="button" class="go" data-v="ok">Done</button></div>' +
      '<textarea rows="3" maxlength="4000" placeholder="' + (SR ? 'Start talking…' : 'Just a thought? Speak it or write it down.') + '" aria-label="Note"></textarea>' +
      '<div class="kzvn-chips">' + P.map(function (p) { return '<button type="button" data-p="' + esc(p.id) + '" style="--c:' + esc(p.c2) + '"><i></i>' + esc(p.name) + '</button>'; }).join('') + '</div>' +
      // Dec 22 · the founder: "make this page look like Apple made it". One row at the bottom, no title, a smaller blue mic (looks: kzvnapple-1222)
      '<div class="kzvn-bot"><div><button type="button" class="kzvn-ah" data-v="area" aria-expanded="false"><i class="d"></i><span>Area</span></button></div>' +
      '<button type="button" class="kzvn-orb" data-v="mic" aria-label="Talk">' + MIC + '</button>' +
      '<div><button type="button" class="kzvn-type" data-v="type" aria-label="Type instead"><svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="22" height="14.500" rx="3.200"/><path d="M7.500 11.500h.01M11.800 11.500h.01M16.200 11.500h.01M20.500 11.500h.01M10 17.300h8"/></svg></button></div></div>';
    document.body.appendChild(o); post({ type: 'pageScroll', on: false }); requestAnimationFrame(function () { o.classList.add('on'); });
    var ta = o.querySelector('textarea'); ['font-size:22px','line-height:1.4','font-weight:500','color:#fff','background:transparent','border:0','padding:0'].forEach(function (d) { var kv = d.split(':'); ta.style.setProperty(kv[0], kv[1], 'important'); }); var stl = o.querySelector('[data-v="st"]'), rec = null, on = false, base = '', area = '', dFrom = 0, pol = 0, sid = null, stxt = '';
    function has() { o.classList.toggle('has', !!ta.value.trim()); }
    // quiet unless there's something to say
    function hint() { ta.placeholder = on ? 'Start talking…' : SR ? 'Tap the mic or type' : 'Just a thought? Write it down.'; o.querySelector('.kzvn-orb').setAttribute('aria-label', on ? 'Stop' : 'Talk'); }
    function stop() { on = false; o.classList.remove('listen'); stl.textContent = ''; hint(); if (rec && !rec.__off) { rec.__off = 1; try { rec.stop(); } catch (e) {} } }
    function start() {
      if (!SR) { ta.focus(); return; }
      rec = new SR(); rec.continuous = true; rec.interimResults = true; rec.lang = navigator.language || 'en-US';
      base = ta.value ? ta.value.replace(/\s*$/, ' ') : ''; dFrom = base.length; ta.__kzundo = null; rec.__from = dFrom; rec.__fmt = 1;
      rec.onresult = function (e) { var fin = '', mid = ''; for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) fin += t; else mid += t; } base = window.KZdict(rec, ta, base, fin, mid); has(); };
      rec.onend = function () { if (rec.__shown != null && ta.value !== rec.__shown) { base = ta.value.replace(/\s*$/, ' '); rec.__mid = ''; } if (rec.__mid && rec.__mid.trim()) { base += rec.__mid.trim() + ' '; rec.__mid = ''; } rec.__shown = null; rec.__com = []; if (on) try { rec.start(); } catch (e) { stop(); } };
      rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { stop(); stl.textContent = 'Mic is off'; ta.focus(); } };
      try { rec.start(); on = true; o.classList.add('listen'); stl.classList.remove('kzvn-undo'); stl.textContent = ''; hint(); post({ type: 'haptic', n: 1 }); } catch (e) { stop(); }
    }
    // Dec 22 · the founder: "when I press Done it takes too long". Nothing waits any more: the tidy text shows at once, and what comes
    // later (the last words, the phone's own cleanup) goes into the saved note, unless that note has been changed or is open.
    function sync() {
      if (!sid) return; var v = ta.value.trim().slice(0, 4000), n = (K.get('notes', []) || []).filter(function (x) { return x && x.id === sid; })[0];
      if (!n || n.txt !== stxt || !v || v === stxt || document.querySelector('.kznt-back')) return; K.updateNote(sid, v, n.path); stxt = v; try { document.dispatchEvent(new CustomEvent('kz:notes')); } catch (e) {}
    }
    function pstate(st) { stl.classList.toggle('kzvn-undo', st === 'done'); stl.textContent = st === 'done' ? 'Cleaned up · Undo' : ''; has(); sync(); }
    function endTalk(then) { var r = rec, was = on; stop(); if (!was || !window.KZpolishAfter) { if (then) then(); return; } pol = 1; window.KZpolishAfter(r, ta, dFrom, pstate, function () { pol = 0; sync(); if (then) then(); }, true); }
    stl.addEventListener('click', function () { if (stl.classList.contains('kzvn-undo') && window.KZpolishUndo(ta)) { stl.classList.remove('kzvn-undo'); stl.textContent = 'Back to what you said'; has(); } });
    function close(cb) { stop(); o.classList.remove('on'); post({ type: 'pageScroll', on: true }); setTimeout(function () { o.remove(); if (cb) cb(); }, 300); }
    function save() {
      if (sid) return; var was = on, raw = ta.value;
      if (was && !raw.slice(dFrom).trim() && !raw.trim()) { if (save.w) return; save.w = 1; endTalk(save); return; }   // Done before the first word showed up: wait for it
      var from = rec && rec.__from != null ? rec.__from : dFrom, heard = rec && rec.__raw != null && rec.__last === raw ? rec.__raw : raw.slice(from), txt = (raw.slice(0, from) + (was && window.KZtidy ? window.KZtidy(heard) : raw.slice(from))).trim();
      if (!txt) { close(); return; }
      var n = K.addNote(txt, area); if (n) { sid = n.id; stxt = n.txt; }
      if (was) endTalk();
      post({ type: 'haptic', n: 2 }); close(function () { try { K.toast('Saved to Journal → Notes'); } catch (e) {} });
    }
    ta.addEventListener('input', has);
    o.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v'), p = b.getAttribute('data-p');
      if (p !== null && p !== undefined && b.closest('.kzvn-chips')) { area = area === p ? '' : p; [].forEach.call(o.querySelectorAll('.kzvn-chips button'), function (x) { x.classList.toggle('on', x.getAttribute('data-p') === area); }); post({ type: 'haptic', n: 1 }); var ah = o.querySelector('.kzvn-ah'), pp = P.filter(function (x) { return String(x.id) === String(area); })[0]; if (ah) { ah.querySelector('span').textContent = pp ? pp.name : 'Area'; ah.style.setProperty('--c', pp ? pp.c2 : '#8E8E93'); ah.setAttribute('aria-expanded', 'false'); } o.classList.remove('aopen'); return; }
      if (v === 'area') { var op = !o.classList.contains('aopen'); o.classList.toggle('aopen', op); b.setAttribute('aria-expanded', String(op)); return; }
      if (v === 'x') close(); else if (v === 'ok') save(); else if (v === 'mic') { if (on) endTalk(); else if (!pol) { if (SR) ta.blur(); start(); } } else if (v === 'type') { stop(); ta.focus(); }
    });
    if (SR) setTimeout(start, 350); else setTimeout(function () { ta.focus(); o.classList.add('has'); }, 300);
  };
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzcalm-1208 ==== */ ;try{(function(){/* Dec 8 · the founder: check-off animation was too glitchy on the phone (sparks, pop, ring pulse, soul all off), and the first visible habit row lost its rounded top when the row above moved to Done: the whole list is rounded now. */var st=document.createElement('style');st.id='kzcalm';st.textContent='.kzr-burst{display:none!important}html body .kzt-ck.kzr-pop:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){animation:none!important}html body .kzm-top.kzr-pulse:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q) *{animation:none!important}html body #kzt2 .kzt-sec .kzt-list:not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q):not(#Q){border-radius:18px!important;overflow:hidden!important;-webkit-mask-image:-webkit-radial-gradient(white,black)}';(document.head||document.documentElement).appendChild(st);})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzglow-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder picked check-off option B "Soft glow": a faint white glow behind the row for half a second, the
     circle fills white, and the done text just fades (no line through it). Only opacity moves, so it stays smooth. */
  if (window.__kzglow) return; window.__kzglow = 1;
  var Q = ''; Q += ':not(' + Array(241).join('#Q') + ')';   /* Dec 11 · same priority as 240 separate :not(#Q), checked in one step */
  var R = 'html body #kzt2 li.is-done' + Q;
  var css = R + ',' + R + ' *{text-decoration:none!important;-webkit-text-decoration:none!important}' +
    R + ' .kzt-body{opacity:.45!important;transition:opacity .3s ease!important}' +
    '.kzring{position:fixed;z-index:2147480000;border-radius:50%;border:2px solid #fff;pointer-events:none;opacity:0;will-change:transform,opacity}@keyframes kzRing{0%{transform:scale(1);opacity:.95}70%{opacity:.35}100%{transform:scale(2.4);opacity:0}}' +
    '@media (prefers-reduced-motion:reduce){.kzring{display:none}}';
  var st = document.createElement('style'); st.id = 'kzglow-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!ck) return;
    var li = ck.closest('li'); if (!li || li.classList.contains('is-done') || ck.getAttribute('aria-pressed') === 'true') return;
    // Dec 8 · the founder picked "Ring": one thin white ring grows out of the circle and fades. It lives on top of the
    // page (not inside the row), so the list's rounded edges never cut it off and the row itself is never touched.
    return;   // Dec 8 (later) · the founder: no ring either. Check-off is just the white circle and the text fading.
    var r = ck.getBoundingClientRect(), g = document.createElement('i'); g.className = 'kzring';
    g.style.left = (r.left - 2) + 'px'; g.style.top = (r.top - 2) + 'px'; g.style.width = (r.width + 4) + 'px'; g.style.height = (r.height + 4) + 'px';
    g.style.setProperty('animation', 'kzRing .9s cubic-bezier(.2,.7,.3,1) forwards', 'important');
    document.body.appendChild(g);
    setTimeout(function () { g.remove(); }, 1000);
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzround-1208 ==== */ ;try{(function(){
  /* Dec 8 · the founder: the top habit still had square top corners on the phone. The lists are plain <ul>s and their
     radius depends on what sits above them, so this checks the real layout: any list with nothing joined right above it
     gets round top corners (and round bottom corners if nothing is joined below), and clips its rows to match. */
  if (window.__kzround) return; window.__kzround = 1;
  var R = '18px';
  function vis(e) { var r = e.getBoundingClientRect(); return r.height > 1 && getComputedStyle(e).display !== 'none' ? r : null; }
  function set(e, p, v) { if (v == null) { if (e.style.getPropertyValue(p)) e.style.removeProperty(p); } else if (e.style.getPropertyValue(p) !== v) e.style.setProperty(p, v, 'important'); }
  function rows(ul) { return [].filter.call(ul.children, function (li) { return vis(li); }); }
  function run() {
    q = 0; var root = document.getElementById('kzt2'); if (!root) return;
    var cards = [].filter.call(root.querySelectorAll('.kzt-sec > ul, .kzt-sec > form.kzt-add'), function (e) { return vis(e); });
    // Dec 11 · measure every list first, then set the corners (corners and clipping never change sizes, so the result is the
    // same; setting them between measurements made the phone restyle once per list)
    var plan = [];
    cards.forEach(function (c, i) {
      if (c.tagName !== 'UL') return;
      var r = c.getBoundingClientRect(), pv = cards[i - 1], nx = cards[i + 1];
      var top = !pv || r.top - pv.getBoundingClientRect().bottom > 4, bot = !nx || nx.getBoundingClientRect().top - r.bottom > 4;
      var li = rows(c); plan.push([c, top, bot, li[0], li[li.length - 1]]);
    });
    plan.forEach(function (pl) {
      var c = pl[0], top = pl[1], bot = pl[2], a = pl[3], z = pl[4];
      set(c, 'border-top-left-radius', top ? R : null); set(c, 'border-top-right-radius', top ? R : null);
      set(c, 'border-bottom-left-radius', bot ? R : null); set(c, 'border-bottom-right-radius', bot ? R : null);
      set(c, 'overflow', (top || bot) ? 'clip' : null);
      // Dec 8 · every row gets exactly the corners its current place calls for (rows are now kept when the list changes,
      // so a row that used to be first must lose its top corners when it moves down)
      [].forEach.call(c.children, function (x) { var t = top && x === a ? R : null, b = bot && x === z ? R : null;
        set(x, 'border-top-left-radius', t); set(x, 'border-top-right-radius', t); set(x, 'border-bottom-left-radius', b); set(x, 'border-bottom-right-radius', b); });
    });
  }
  var q = 0; function soon() { if (!q) q = requestAnimationFrame(run); }
  // Dec 11 · it re-measured every list on each single change (14 times during one check-off). Now once per frame, before it paints.
  var mq = 0; function frame() { if (mq) return; mq = 1; (window.__kzRawRAF || requestAnimationFrame)(function () { mq = 0; run(); }); }
  function start() { run(); new MutationObserver(frame).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); addEventListener('resize', soon); setTimeout(run, 400); setTimeout(run, 1500); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzdonedim-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: the white checks in the Done list are too bright. Same 45% as their text.
  if (window.__kzdonedim) return; window.__kzdonedim = 1;
  var Q = ''; Q += ':not(' + Array(241).join('#Q') + ')';   /* Dec 11 · same priority as 240 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzdonedim-css';
  st.textContent = 'html body #kzt2 .kzt-done' + Q + ' .kzt-ck{opacity:.45!important;box-shadow:none!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzleave-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: check-off was too quick and glitchy. The row fades out first, then its height closes softly.
  if (window.__kzleave) return; window.__kzleave = 1;
  var Q = ''; Q += ':not(' + Array(261).join('#Q') + ')';   /* Dec 11 · same priority as 260 separate :not(#Q), checked in one step */
  var R = 'html body #kzt2 li.kzt-row' + Q;
  var st = document.createElement('style'); st.id = 'kzleave-css';
  st.textContent = R + '{transition:max-height .5s cubic-bezier(.4,0,.2,1) .12s,padding .5s cubic-bezier(.4,0,.2,1) .12s,min-height .5s cubic-bezier(.4,0,.2,1) .12s,opacity .3s ease!important}' +
    R + '.kzt-leave{opacity:0!important}' +
    R + ' .kzt-body{transition:opacity .45s ease!important}' +
    // the "N of M done today" pulse switched its title to inline-block, which made the card 3.6px taller for 0.65s and
    // dipped everything under it. Keep its layout fixed.
    'html body .kzm-top' + Q + ' > div > b{display:block!important;transform-origin:left center!important}' +
    '.kzm-top{position:relative!important;overflow:hidden!important}html body .kzm-top circle.kzarc{transition:stroke-dasharray .6s cubic-bezier(.3,.8,.3,1),opacity .25s ease!important}' +
    'html body .kzm-top' + Q + ' .kzm-glow{position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(80% 140% at 18% 50%,rgba(235,192,85,.45),transparent 70%);opacity:0;animation:kzAllGlow 1.6s ease-out 1 forwards!important}' +
    '@keyframes kzAllGlow{0%{opacity:0}35%{opacity:1}100%{opacity:0}}@keyframes kzDraw{from{stroke-dashoffset:20}to{stroke-dashoffset:0}}' +
    '@media (prefers-reduced-motion:reduce){.kzm-glow{display:none!important}html body .kzm-top circle.kzarc{transition:none!important}}' +
    // Dec 8 · the founder: no pulse on Today: the done-today card and the check circle stay still (the ring is the only motion)
    'html body .kzm-top' + Q + ',html body .kzm-top' + Q + ' *,html body #kzt2 .kzt-ck' + Q + '{animation:none!important}' +
    '@media (prefers-reduced-motion:reduce){' + R + '{transition:none!important}}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzdraw-1208 ==== */ ;try{(function(){
  // Dec 8 · the check draws itself: a quick stroke inside the circle when you check something on (not when unchecking)
  if (window.__kzdraw) return; window.__kzdraw = 1;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!ck || ck.getAttribute('aria-pressed') === 'true') return;
    var p = ck.querySelector('path'); if (!p) return;
    p.style.animation = 'none'; void p.getBoundingClientRect();
    p.style.setProperty('animation', 'kzDraw .3s cubic-bezier(.3,.7,.3,1) .04s both', 'important');
    setTimeout(function () { p.style.removeProperty('animation'); }, 500);
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzpulse2-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: "add back the pulse". When you check something on, the done-today ring swells with an orange glow and
  // the count bumps. Set inline (beats the old "no animation" rules), and the title stays display:block so nothing under it dips.
  if (window.__kzpulse2) return; window.__kzpulse2 = 1;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function run(el, anim) { if (!el) return; el.style.setProperty('animation', 'none', 'important'); void el.getBoundingClientRect(); el.style.setProperty('animation', anim, 'important');
    clearTimeout(el.__kzpt); el.__kzpt = setTimeout(function () { el.style.removeProperty('animation'); }, 800); }
  addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!ck || ck.getAttribute('aria-pressed') === 'true') return;
    setTimeout(function () {
      var top = document.querySelector('#kzt2 .kzm-top') || document.querySelector('.kzm-top'); if (!top) return;
      run(top.querySelector('svg'), 'kzrPulse .55s ease-out both');
      var b = top.querySelector('b'); if (b) { b.style.setProperty('display', 'block', 'important'); b.style.setProperty('transform-origin', 'left center', 'important'); run(b, 'kzrBump .45s cubic-bezier(.2,1.6,.4,1) both'); }
    }, 380);
  }, true);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzmscenter-1208 ==== */ ;try{(function(){
  // Dec 8 · the founder: on a goal with milestones (title, milestone line and bar) the check sat level with the title. Center it on the row.
  if (window.__kzmsc) return; window.__kzmsc = 1;
  var Q = ''; Q += ':not(' + Array(301).join('#Q') + ')';   /* Dec 11 · same priority as 300 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzmscenter';
  st.textContent = 'html body #kzt2 li.kzt-row:has(> .kzt-body > .kzt-ms)' + Q + ' > .kzt-ck{align-self:center!important;margin-top:0!important;margin-bottom:0!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzreward3-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder: three more check-off rewards, each only in its own section so they never stack.
  //  To-dos: a line draws through the words and they dim, during the hold before the row slides to Done.
  //  Habits: when the streak number goes up, the flame pops and throws a few sparks.
  //  Goals with a milestone bar: a shine runs across the bar. (The bar's % follows milestones, not daily
  //  check-offs, so it doesn't fake a fill.)
  if (window.__kzr3) return; window.__kzr3 = 1;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var Q = ''; Q += ':not(' + Array(61).join('#Q') + ')';   /* Dec 11 · same priority as 60 separate :not(#Q), checked in one step */
  var R = 'html body #kzt2' + Q;
  var st = document.createElement('style'); st.id = 'kzreward3';
  st.textContent =
    R + ' .kzt-row.is-todo .kzt-tx b{position:relative;width:fit-content;max-width:100%}' +
    R + ' .kzt-row.is-todo.kzr3-multi .kzt-tx b::after{display:none}' +
    R + ' .kzt-row.is-todo .kzt-tx b::after{content:"";position:absolute;left:-2px;right:-2px;top:54%;height:2px;border-radius:2px;background:#EBC055;transform:scaleX(0);transform-origin:left center;opacity:1;pointer-events:none;transition:transform .38s cubic-bezier(.6,0,.2,1),background-color .3s ease .45s,opacity .25s ease}' +
    R + ' .kzt-row.is-todo.kzr3-strike .kzt-tx b::after{transform:scaleX(1);background:#6B6B70}' +
    R + ' .kzt-row.is-todo.kzr3-strike .kzt-tx b{color:#6B6B70!important;transition:color .3s ease .35s}' +
    R + ' .kzt-row.is-todo.kzr3-unstrike .kzt-tx b::after{opacity:0}' +
    R + ' .kzt-row[data-kzs].kzr3-pop::after{animation:kzr3Pop .5s cubic-bezier(.3,1.6,.5,1)!important}' +
    '@keyframes kzr3Pop{0%{transform:translateZ(0) scale(1)}40%{transform:translateZ(0) scale(1.28) translateY(-2px)}100%{transform:translateZ(0) scale(1)}}' +
    R + ' .kzt-ms > i{position:relative!important;overflow:hidden!important}' +
    R + ' .kzt-ms > i::after{content:"";position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);transform:translateX(-110%);pointer-events:none}' +
    R + ' .kzt-row.kzr3-shine .kzt-ms > i::after{animation:kzr3Shine .75s cubic-bezier(.4,0,.2,1) .12s}' +
    '@keyframes kzr3Shine{from{transform:translateX(-110%)}to{transform:translateX(330%)}}' +
    '.kzr3-sp{position:fixed;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#EBC976;pointer-events:none;z-index:9999;opacity:0;animation:kzr3Spark .6s ease-out forwards}' +
    '@keyframes kzr3Spark{0%{opacity:1;transform:translate(0,0) scale(1)}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.35)}}';
  (document.head || document.documentElement).appendChild(st);
  // The list redraw resets each row's class list, so a row remembers which reward classes it has and until when,
  // and they're put back in the same frame (before anything paints) if a redraw drops them.
  function hold(el, cls, ms) { (el.__kzr3 = el.__kzr3 || {})[cls] = Date.now() + ms; el.classList.add(cls);
    setTimeout(function () { if (el.__kzr3 && el.__kzr3[cls] <= Date.now()) { delete el.__kzr3[cls]; el.classList.remove(cls); } }, ms + 20); }
  function drop(el, cls) { if (el.__kzr3) delete el.__kzr3[cls]; el.classList.remove(cls); }
  // to-do strike + goal shine on check-on
  addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-ck'); if (!ck || ck.getAttribute('aria-pressed') === 'true') return;
    var li = ck.closest('li.kzt-row'); if (!li) return;
    if (li.classList.contains('is-todo')) {
      var tb = li.querySelector('.kzt-tx b'); if (tb) { var lh = parseFloat(getComputedStyle(tb).lineHeight) || 22; if (tb.getBoundingClientRect().height > lh * 1.5) hold(li, 'kzr3-multi', 2900); }   // wraps to 2+ lines: dim only
      drop(li, 'kzr3-unstrike'); hold(li, 'kzr3-strike', 2900);
      clearTimeout(li.__kzr3s); li.__kzr3s = setTimeout(function () { hold(li, 'kzr3-unstrike', 300); }, 2600);
    } else if (li.querySelector('.kzt-ms > i')) {
      drop(li, 'kzr3-shine'); void li.offsetWidth; hold(li, 'kzr3-shine', 1000);
    }
  }, true);
  // habit streak: when data-kzs goes up on a row you just checked, pop + sparks
  var lastTap = 0; addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#kzt2 .kzt-ck')) lastTap = Date.now(); }, true);
  function sparks(li) {
    var r = li.getBoundingClientRect(), cs = getComputedStyle(li);
    var x = r.right - (parseFloat(cs.paddingRight) || 0) - 9 - 14, y = r.top + r.height / 2;
    [[-18,-16],[17,-17],[-22,4],[21,6],[1,-24],[-9,-22]].forEach(function (d, k) {
      var s = document.createElement('i'); s.className = 'kzr3-sp';
      s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--x', d[0] + 'px'); s.style.setProperty('--y', d[1] + 'px'); s.style.animationDelay = (k % 2) * 40 + 'ms';
      document.body.appendChild(s); setTimeout(function () { s.remove(); }, 800);
    });
  }
  function watch() {
    var root = document.getElementById('kzt2'); if (!root) { setTimeout(watch, 300); return; }
    // each row remembers the last real streak number it showed; a redraw that briefly drops the number doesn't count
    function seed() { [].forEach.call(root.querySelectorAll('li.kzt-row[data-kzs]'), function (li) { if (li.__kzr3n == null) li.__kzr3n = parseInt(li.getAttribute('data-kzs'), 10) || 0; }); }
    seed();
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        var li = m.target; if (!li.classList || !li.classList.contains('kzt-row')) return;
        if (m.attributeName === 'class') {   // put back reward classes a redraw dropped
          var h = li.__kzr3; if (h) for (var c in h) if (h[c] > Date.now() && !li.classList.contains(c)) li.classList.add(c);
          return;
        }
        var now = parseInt(li.getAttribute('data-kzs') || '0', 10) || 0; if (!now) return;
        var was = li.__kzr3n; li.__kzr3n = now;
        if (was != null && was > 0 && now > was && Date.now() - lastTap < 1500) { drop(li, 'kzr3-pop'); void li.offsetWidth; hold(li, 'kzr3-pop', 600); sparks(li); }
      });
      seed();
    }).observe(root, { subtree: true, attributes: true, attributeFilter: ['data-kzs', 'class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzlegalnote-1209 ==== */ ;try{(function(){
  // Dec 9 · the Terms promise an in-app note before material changes. Kaizen is now run by Kaizen Grow LLC, so everyone who
  // finished onboarding sees this once on Today. New users never see it (they meet the current terms from the start).
  if (window.__kzln) return; window.__kzln = 1;
  var V = '2026-12-22', K = window.KZ; if (!K) return;
  function seen() { try { return K.get('legalseen', '') === V; } catch (e) { return true; } }
  function show() {
    if (seen() || document.querySelector('.kzln')) return;
    var w = document.getElementById('kz-welcome'); if (w && !w.hidden) { try { K.set('legalseen', V); } catch (e) {} return; }   // Dec 10: setting up now = new to Kaizen, already on today's terms
    try { if (K.get('tourdone', null) == null) { K.set('legalseen', V); return; } } catch (e) {}   // the tour runs only for new people
    if (document.querySelector('.kztour, .kztp')) { setTimeout(show, 1500); return; }
    if (document.querySelector('.kz-qcard, .kz-p3, .kze-mom, .kz66-over, .kzbd-conv')) { setTimeout(show, 1500); return; }   // after the day's other pop-ups
    var welcomed = false; try { welcomed = !!K.get('welcomed', null); } catch (e) {} if (!welcomed) { try { K.set('legalseen', V); } catch (e) {} return; }
    // Dec 9 b · the founder: smaller, drops in from the top, glass instead of a grey card. Swipe up or tap Got it to dismiss.
    var c = document.createElement('div'); c.className = 'kzln'; c.setAttribute('role', 'status');
    c.innerHTML = '<div class="kzln-t"><b>Terms and Privacy updated</b><span>They now cover trees, tree drops and what friends can see.</span></div>' +
      '<div class="kzln-a"><a href="/legal/terms.html" data-kz-legal="terms">Terms</a><a href="/legal/privacy.html" data-kz-legal="privacy">Privacy</a><button type="button">Got it</button></div>';
    var st = document.createElement('style'); st.textContent =
      '.kzln{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:2147482000;padding:11px 14px 10px;border-radius:18px;' +
      'background:rgba(30,30,34,.64);-webkit-backdrop-filter:blur(24px) saturate(170%);backdrop-filter:blur(24px) saturate(170%);border:1px solid rgba(255,255,255,.14);' +
      'box-shadow:0 10px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.08);font-family:var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;' +
      'transform:translateY(calc(-100% - 60px));transition:transform .55s cubic-bezier(.2,1.25,.35,1);touch-action:none}' +
      '.kzln.in{transform:none}.kzln.out{transform:translateY(calc(-100% - 60px));transition:transform .32s ease-in}' +
      '.kzln b{display:block;font-size:14px;font-weight:700;letter-spacing:-.01em}.kzln span{display:block;font-size:12.5px;line-height:1.35;color:rgba(235,235,245,.72);margin-top:2px}' +
      '.kzln-a{display:flex;align-items:center;gap:14px;margin-top:8px}.kzln a{color:#EBC055;-webkit-text-fill-color:#EBC055;font-size:13px;font-weight:600;text-decoration:none}' +
      '.kzln button{margin-left:auto;background:rgba(255,255,255,.16);color:#fff;-webkit-text-fill-color:#fff;border:0;border-radius:999px;padding:6px 13px;font-size:13px;font-weight:700;font-family:inherit}' +
      '@media (prefers-reduced-motion: reduce){.kzln,.kzln.out{transition:none}}';
    document.head.appendChild(st); document.body.appendChild(c);
    requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('in'); }); });
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (e) {}
    var gone = false, done = function () { if (gone) return; gone = true; try { K.set('legalseen', V); } catch (e) {} c.style.transform = ''; c.classList.remove('in'); c.classList.add('out'); setTimeout(function () { c.remove(); }, 360); };
    c.querySelector('button').addEventListener('click', done);
    [].forEach.call(c.querySelectorAll('a'), function (a) { a.addEventListener('click', function () { try { K.set('legalseen', V); } catch (e) {} }); });
    var y0 = null;
    c.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; c.style.transition = 'none'; }, { passive: true });
    c.addEventListener('touchmove', function (e) { if (y0 == null) return; var d = Math.min(0, e.touches[0].clientY - y0); c.style.transform = 'translateY(' + d + 'px)'; }, { passive: true });
    c.addEventListener('touchend', function (e) { if (y0 == null) return; var d = e.changedTouches[0].clientY - y0; y0 = null; c.style.transition = ''; if (d < -30) done(); else c.style.transform = ''; });
  }
  setTimeout(show, 1500);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzelev-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder picked the "elevation" Kaizen 66 card for the top of Today (sketch: Kaizen 66 Today).
  // One bar per day climbed, gold checkpoints (7, 11, 22, 33, 44, 55), today's bar pulses until the check-in, then grows.
  // Missed days never take anything away: after 3 in a row a storm greys the card and the summit date moves out;
  // the next check-in clears it. After 7+ missed days the check-in also says "You came back."
  // The run's own row (the pinned Kaizen 66 section) is hidden; this card's button ticks that row, so every reward still runs.
  if (window.__kzelev) return; window.__kzelev = 1;
  var K = window.KZ; if (!K || !K.k66) return;
  var LEN = 66, CPS = [7, 11, 22, 33, 44, 55], NS = 'http://www.w3.org/2000/svg';
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var esc = K.esc || function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var tk = function () { return K.key(K.today()); };
  var plus = function (k, n) { return K.key(K.addDays(new Date(k + 'T00:00:00'), n)); };
  var fmt = function (k) { var d = new Date(k + 'T00:00:00'); return MON[d.getMonth()] + ' ' + d.getDate(); };
  var reduce = function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';

  var css = [
    '.kze{position:relative;overflow:hidden;margin:4px 20px 14px;padding:16px 16px 14px;border-radius:22px;background:radial-gradient(120% 80% at 0% 0%,rgba(235,192,85,.16),rgba(235,192,85,0) 60%),#121214;border:1px solid rgba(235,192,85,.22);color:#fff;font-family:' + F + ';-webkit-user-select:none;user-select:none}',
    '.kze *{box-sizing:border-box}',
    '.kze-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}',
    '.kze-k{color:#EBC055;font-size:13px;font-weight:700;margin-bottom:2px}',
    '.kze-hab{font-size:18px;font-weight:600;letter-spacing:-.01em;line-height:1.25;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}',
    '.kze-num{flex:none;display:flex;align-items:baseline;white-space:nowrap;line-height:1}',
    '.kze-num b{font-size:40px;font-weight:800;letter-spacing:-.04em;font-variant-numeric:tabular-nums;display:inline-block;transition:transform .35s cubic-bezier(.3,1.6,.5,1)}',
    '.kze-num b.pop{transform:scale(1.12)}',
    '.kze-num small{color:#8E8E93;font-size:20px;font-weight:700;letter-spacing:-.02em;margin-left:2px}',
    '.kze-vis{position:relative;aspect-ratio:360/132;margin:12px -2px 26px}',
    '.kze-vis svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}',
    '.kze-ax{position:absolute;left:4px;right:4px;bottom:-18px;height:14px}',
    '.kze-ax span{position:absolute;font-size:11px;font-weight:600;color:#636366}',
    '.kze-bars rect{transform-box:fill-box;transform-origin:bottom}',
    '.kze-bars rect.next{fill:#EBC055;animation:kzeBar 1.8s ease-in-out infinite}',
    '.kze-bars rect.today{fill:#EBD08B}',
    '.kze-bars rect.land{animation:kzeLand .5s cubic-bezier(.3,1.7,.5,1)}',
    '.kze-cl{font-size:9.5px;font-weight:700;fill:#A1A1AA;text-anchor:middle;letter-spacing:.02em}',
    '.kze-bars rect.cp{stroke:rgba(212,175,55,.6);stroke-width:1.1;transition:stroke .8s}',
    '.kze-bars rect.cp.got{stroke:#F2D675;stroke-width:1.4}',
    '.kze-shine{fill:none;stroke:#FFE2CC;stroke-width:3;stroke-linecap:round}.kze-shine.glow{stroke:rgba(235,192,85,.45);stroke-width:9}',
    '.kze-burst{fill:none;stroke:#EBC055;stroke-width:2;transform-box:fill-box;transform-origin:center;animation:kzeBurst .7s ease-out forwards}',
    '.kze-spark{fill:#EBD08B;animation:kzeSpark .6s ease-out forwards}',
    '.kze-haze{position:absolute;inset:-18px -10px -6px;pointer-events:none;background:radial-gradient(ellipse closest-side at 55% 50%,rgba(140,150,168,.24),rgba(140,150,168,0));transition:opacity .8s}',
    '.kze.storm .kze-bars rect{fill:url(#kze-g)!important}.kze.storm .kze-bars rect.next{fill:#A1A1AA!important}',
    '.kze.storm .kze-bars rect.cp{stroke:#8E8E93}',
    '.kze.storm .kze-sun{opacity:0}.kze-sun{transition:opacity .8s}',
    '.kze.clearing .kze-haze{opacity:0}',
    '.kze-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:50px;border:0;border-radius:16px;background:#EBC055;color:#000;-webkit-text-fill-color:#000;font:700 17px/1 ' + F + ';letter-spacing:-.01em;cursor:pointer;transition:background .3s,color .3s;-webkit-tap-highlight-color:transparent}',
    '.kze-go:active{transform:scale(.98)}',
    '.kze-go svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    '.kze-go.done{background:#1F1F22;color:#fff;-webkit-text-fill-color:#fff}.kze-go.done svg{stroke:#EBC055}',
    '.kze-go.done.anim svg path{stroke-dasharray:24;stroke-dashoffset:24;animation:kzeCk .35s .15s ease-out forwards}',
    '.kze-go[disabled]{background:#2C2C2E;color:#8E8E93;-webkit-text-fill-color:#8E8E93}',
    '.kze-meta{display:flex;justify-content:space-between;gap:10px;margin-top:10px;font-size:13px;color:#8E8E93;white-space:nowrap}',
    '.kze-meta span{overflow:hidden;text-overflow:ellipsis}.kze-meta span:last-child{flex:none}',
    '.kze-meta b{color:#fff;font-weight:600}.kze.storm .kze-meta b{color:#C9D3E3}',
    '.kze-inv h3{font-size:20px;margin:2px 0 6px;letter-spacing:-.01em}.kze-inv p{color:#A1A1AA;font-size:14.5px;line-height:1.4;margin:0 0 14px}',
    '.kze-later{display:block;margin:10px auto 0;background:none;border:0;color:#8E8E93;font:600 14px/1 ' + F + ';padding:6px}',
    '.kze-mom{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,0);transition:background .3s;font-family:' + F + '}',
    '.kze-mom.in{background:rgba(0,0,0,.72)}',
    '.kze-mom .c{width:100%;max-width:480px;background:#141416;border-radius:28px 28px 0 0;padding:34px 24px calc(30px + env(safe-area-inset-bottom));text-align:center;color:#fff;transform:translateY(100%);transition:transform .42s cubic-bezier(.2,.9,.25,1)}',
    '.kze-mom.in .c{transform:none}',
    '.kze-mom .bd{width:96px;height:96px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,rgba(212,175,55,.35),rgba(212,175,55,0) 70%)}',
    '.kze-mom .bd i{width:44px;height:44px;border-radius:50%;background:#D4AF37;box-shadow:0 0 0 6px rgba(212,175,55,.25);display:grid;place-items:center;color:#000;font-style:normal;font-weight:800;font-size:20px;animation:kzePop .6s cubic-bezier(.3,1.6,.5,1) .25s both}',
    '.kze-mom .k{color:#EBC055;font-size:13px;font-weight:700;margin-bottom:6px}',
    '.kze-mom h3{font-size:28px;margin:0 0 8px;letter-spacing:-.02em;font-weight:700}',
    '.kze-mom p{color:#A1A1AA;font-size:16px;margin:0 0 6px;line-height:1.4}',
    '.kze-mom .bar{height:6px;border-radius:3px;background:#2C2C2E;margin:20px 6px 8px;overflow:hidden}.kze-mom .bar b{display:block;height:100%;width:0;background:#EBC055;border-radius:3px;transition:width .8s .35s}',
    '.kze-mom .lb{display:flex;justify-content:space-between;color:#8E8E93;font-size:12.5px;margin:0 6px 22px}',
    
    '.kze-fs{fill:#D4AF37;opacity:0;transition:opacity .9s .2s}.kze-fs.on{opacity:1}',
    '.kze-old66{display:none!important}',
    '.kz66-over.kz66-won{display:none!important}',
    '.kze-sf{width:200px;height:120px;margin:-6px auto 8px}.kze-sf svg{width:100%;height:100%;overflow:visible}',
    '.kze-ss{display:flex;gap:8px;margin:18px 0 22px}.kze-ss span{flex:1;background:#1C1C1E;border-radius:14px;padding:12px 6px}.kze-ss b{display:block;font-size:22px;font-weight:800;color:#fff}.kze-ss small{display:block;font-size:11.5px;color:#8E8E93;margin-top:2px}',
    '@keyframes kzeBar{0%,100%{opacity:.25}50%{opacity:1}}',
    '@keyframes kzeLand{0%{transform:scaleY(1)}40%{transform:scaleY(1.18)}100%{transform:scaleY(1)}}',
    '@keyframes kzeRing{0%{transform:scale(1)}40%{transform:scale(1.9)}100%{transform:scale(1)}}',
    '@keyframes kzeBurst{0%{transform:scale(1);opacity:1}100%{transform:scale(4.2);opacity:0}}',
    '@keyframes kzeSpark{0%{transform:none;opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}',
    '@keyframes kzeCk{to{stroke-dashoffset:0}}',
    '@keyframes kzePop{0%{transform:scale(.3);opacity:0}100%{transform:none;opacity:1}}',
    // Dec 11 · the founder picked "66 squares": one square per day climbed, gold dots on checkpoints, the summit square ringed in gold
    '.kze-grid{position:relative;display:grid;grid-template-columns:repeat(14,1fr);gap:4px;margin:14px 0 0}',   /* Dec 11 · the founder: two weeks a row, so the checkpoints spread out (11 columns stacked them in one line) */
    '.kze-c{position:relative;aspect-ratio:1;border-radius:5px;background:#232326;transition:background .35s,box-shadow .35s}',
    '.kze-c.on{background:linear-gradient(180deg,var(--kh,#EBCC7E),var(--kc,#EBC055));box-shadow:0 0 8px rgba(var(--kr,255,122,46),.32)}',   /* Dec 11 · the founder picked B: orange on day 1, turning green by day 66 */
    '.kze-c.nx,.kze-c.cp.nx{background:#1C1C1E;box-shadow:inset 0 0 0 2px #fff}',
    '.kze-c.nx.pulse{animation:kzeNx 1.8s ease-in-out infinite}',
    '.kze-c.cp{box-shadow:inset 0 0 0 1.5px rgba(242,207,91,.55)}.kze-c.cp.on{box-shadow:inset 0 0 0 1.5px #F2CF5B,0 0 8px rgba(var(--kr,255,122,46),.32)}',
    '.kze-c.end:not(.on){box-shadow:inset 0 0 0 1.5px #F2CF5B}',
    '.kze-c.land{animation:kzeCell .55s cubic-bezier(.3,1.7,.5,1)}',
    '.kze-c.lit{animation:kzeLit .32s ease-out}',
    '.kze.storm .kze-c.on{background:#4A4E56;box-shadow:none}',
    '.kze-gax{display:flex;justify-content:space-between;margin:7px 1px 0;font-size:11.5px;font-weight:600;color:#636366}',
    '.kze .kze-meta{display:flex;gap:10px;margin:14px 0 0;white-space:normal}',
    '.kze .kze-meta > span{flex:1;min-width:0;background:#1C1C1E;border-radius:16px;padding:11px 13px;color:#8E8E93;font-size:12.5px;line-height:1.3;overflow:visible}',
    '.kze .kze-meta > span b{display:block;color:#fff;font-size:20px;font-weight:800;letter-spacing:-.01em;margin-bottom:1px}',
    '.kze .kze-go{margin-top:14px}',
    '@keyframes kzeNx{0%,100%{box-shadow:inset 0 0 0 2px rgba(255,255,255,.35)}50%{box-shadow:inset 0 0 0 2px #fff}}',
    '.kze-gax span b{color:#F2CF5B;font-weight:700}',
    '@keyframes kzeCell{0%{transform:scale(.4)}60%{transform:scale(1.25)}100%{transform:none}}',
    '@keyframes kzeLit{50%{filter:brightness(1.7)}}',
    '@media (prefers-reduced-motion: reduce){.kze *,.kze-mom *{animation:none!important;transition:none!important}}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzelev-1209'; st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var stt = document.createElement('style'); stt.id = 'kzoak-css';
  stt.textContent = '@layer kzoak{' + [
    '.kze > .kze-tree{display:flex!important;flex-direction:column;align-items:center;width:100%;margin:2px 0 0!important;padding:0!important;border:0!important;background:radial-gradient(46% 44% at 50% 48%,rgba(214,190,140,.13),rgba(214,190,140,0))!important;box-shadow:none!important;color:inherit;position:relative;-webkit-tap-highlight-color:transparent}',
    '.kze.mini > .kze-tree{display:none!important}',
    '.kze-oak{position:relative;display:block;width:240px;pointer-events:none;transition:height .5s ease}',
    '.kze-oak img{position:absolute;left:0;bottom:0;width:240px;height:210px;transform-origin:50% 96%;transition:transform .9s cubic-bezier(.3,.7,.2,1),opacity .4s ease}',
    '.kze-dn{margin:4px 0 2px;font:500 15px/1.3 ' + F + ';color:rgba(235,235,245,.6)}.kze-dn b{font-size:17px;font-weight:700;color:#fff}',
    '.kze-pail{position:absolute;right:0;bottom:1px;display:flex;align-items:center;gap:5px;pointer-events:none}.kze-pail em{font:600 13px/1 ' + F + '!important;font-style:normal!important;color:rgba(235,235,245,.6)!important;font-variant-numeric:tabular-nums}.kze.has-full .kze-pail{visibility:hidden}',
    '.kze > .kze-open{-webkit-appearance:none;appearance:none;position:absolute!important;display:grid!important;place-items:center;right:9px;bottom:5px;width:48px!important;height:48px!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;border-radius:24px!important;background:radial-gradient(circle,rgba(235,192,85,.5),rgba(235,192,85,.14) 55%,rgba(235,192,85,0) 72%)!important;box-shadow:none!important;z-index:4;animation:kzeFull 1.4s ease-in-out 3}.kze > .kze-open:active{opacity:.7}.kze:has(> .kze-inv) > .kze-open{top:8px;bottom:auto}.kze.mini > .kze-open{right:50px;top:50%;bottom:auto;margin:-24px 0 0!important}.kze.mini.has-full .kze-mini{padding-right:92px!important}',
    '.kze > .kze-mpail{display:none}.kze.mini:not(.has-full) > .kze-mpail{display:grid!important;place-items:center;position:absolute;right:56px;top:50%;width:36px;height:36px;margin-top:-18px;pointer-events:none}.kze.mini:not(.has-full) .kze-mini{padding-right:92px!important}',
    '@keyframes kzeFull{50%{opacity:.45}}',
    '.kze[data-kzg] .kze-top::after,.kzt-row[data-kzg]::after{filter:grayscale(1)!important}',
    '.kze-full{text-align:center;margin:4px 0 14px;font:500 15px/1.35 ' + F + ';color:rgba(235,235,245,.75)}',
    '.kze-rain{position:absolute;left:0;right:0;top:-46px;bottom:34px;overflow:hidden;pointer-events:none}',
    '@media (prefers-reduced-motion:reduce){.kze > .kze-open{animation:none!important}.kze-oak img{transition:none!important}.kze-rain{display:none!important}}'
  ].join('') + '}';
  (document.head || document.documentElement).appendChild(stt);

  // The profile: day k (0..66) -> point on a rising line, steeper toward the summit. Bars sit under it.
  var EB = 128, EX = function (k) { return 8 + k * 344 / 66; };
  var EP = (function () { var raw = [], k; for (k = 0; k <= 66; k++) { var t = k / 66; raw.push(Math.pow(t, 1.5) * .88 + t * .12 + .035 * Math.sin(k * .5) * Math.sin(Math.PI * t)); }
    return raw.map(function (v, k) { return [EX(k), EB - 10 - v / raw[66] * 92]; }); })();
  var epAt = function (k) { k = Math.max(0, Math.min(66, k)); var i = Math.min(65, Math.floor(k)), f = k - i, a = EP[i], b = EP[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  var dPath = function (k) { var pts = EP.slice(0, Math.floor(Math.min(66, k)) + 1).concat([epAt(k)]); return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ',' + (p[1] + 5).toFixed(1); }).join(' L'); };

  function store() { var s = K.get('k66', null); return s && typeof s === 'object' ? s : {}; }
  function goal(id) { var gs = (K.goals ? K.goals() : []) || []; for (var i = 0; i < gs.length; i++) if (gs[i].id === id) return gs[i]; return null; }
  // Misses in a row just before today (off days skipped). Today itself never counts as missed.
  function trailing(e) { var n = 0, k = plus(tk(), -1), g = 0; while (g++ < 400) { var v = e.log[k]; if (v === 'm') n++; else if (v !== 'o') break; k = plus(k, -1); } return n; }

  // ---------- state ----------
  function model() {
    // Dec 21: undoing the 66th check-off the same day is a correction, so the run comes back at 65
    var s = store(), lw0 = !s.run && lastWon(); if (lw0 && lw0.end === tk() && goal(lw0.goal) && K.isDone && !K.isDone(lw0.goal, lw0.end)) { s.runs.pop(); s.run = { goal: lw0.goal, start: lw0.start }; s.pending = null; K.set('k66', s); setTimeout(function () { document.dispatchEvent(new CustomEvent('kz:k66')); }, 0); }
    var st0 = K.k66.state(), e = st0.run;
    if (!e) {
      // Dec 21 · the finished tree stays on the card for a week, or until the next focus habit starts
      var w = lastWon(); if (w && !s.run && w.end > plus(tk(), -7) && s.off !== tk()) { var wg = goal(w.goal); return { kind: 'won', sp: spOf(w.goal, w.start), name: (wg && wg.name) || w.name || 'Your habit', goal: w.goal, n: LEN, day: LEN, done: true, end: w.end, start: w.start }; }
      var gs = (K.goals ? K.goals() : []) || [];
      if (!gs.length || s.off === tk() || (s.off && s.off > plus(tk(), -7))) return null;
      return { kind: 'none' };
    }
    var g = goal(e.goal); if (!g) return null;
    if (e.state === 'pending') return { kind: 'pending', sp: spOf(e.goal, e.start), name: g.name, goal: e.goal, start: e.start };
    if (e.state !== 'live') return null;
    var miss = trailing(e);
    return { kind: 'run', sp: spOf(e.goal, e.start), name: g.name, goal: e.goal, day: e.day, n: e.covered, done: !!e.todayDone, miss: miss, storm: false, cleared: false, end: e.end66, start: e.start };
  }

  function spOf(goal, start) { var w = K.get('water', null), l = (w && w.trees) || []; for (var i = l.length - 1; i >= 0; i--) if (l[i].goal === goal && l[i].start === start) return l[i].sp; return 'oak'; }
  // the small bucket: blue only for water. Filled by a transform, so it costs nothing to move.
  function pail() { var s = null; try { s = K.water && K.water.state(); } catch (e) {} return s ? s.bucket : 0; }
  function U() { return window.KZWATER ? window.KZWATER.unit : ''; }
  function full() { try { var r = K.water && K.water.state().ready[0]; return r ? r.kind : ''; } catch (e) { return ''; } }
  // a full bucket glows and waits for a tap. It is never opened for you. Works on the open card and on the folded row.
  function glow() {
    if (!card) return; var n = full(), b = card.querySelector(':scope > .kze-open'); card.classList.toggle('has-full', !!n);
    if (b && b.__k !== n) { b.remove(); b = null; } if (!n || b) return; var extra = n === 'surprise';   // a surprise tree shows a seed, not a full bucket
    b = document.createElement('button'); b.type = 'button'; b.className = 'kze-open'; b.__k = n; b.setAttribute('aria-label', extra ? 'Your check-off brought a tree. Open it.' : 'You got a tree drop. Open it.'); b.innerHTML = extra ? window.KZSEED(24) : window.KZPAIL(100, 27); card.appendChild(b);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (K.openBucket) K.openBucket(b); });
  }
  // Dec 22 · the founder: "show the water bucket here when collapsed". The folded row gets its own small can, filled to the same level.
  function mini() {
    if (!card || !window.KZPAIL) return; var p = card.querySelector(':scope > .kze-mpail'), v = pail(); if (!p) { p = document.createElement('span'); p.className = 'kze-mpail'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = window.KZPAIL(v, 25).replace(/(id="|url\(#)([\w-]+)/g, '$1m-$2'); p.__v = v; card.appendChild(p); }
    if (p.__v === v) return; p.__v = v; var w = p.querySelector('.kz-pw'); if (w) w.style.transform = 'translateY(' + (21 - v * .21).toFixed(1) + 'px)';
  }
  function setPail() {
    glow(); mini(); var b = card && card.querySelector('.kze-pail'), v = pail(); if (!b || b.__v === v) return; b.__v = v;
    var w = b.querySelector('.kz-pw'), t = b.querySelector('em'); if (w) w.style.transform = 'translateY(' + (21 - v * .21).toFixed(1) + 'px)'; if (t) t.textContent = v + ' ' + U(); label();
  }
  function label() { var t = card && card.querySelector('.kze-tree'), o = card && card.querySelector('.kze-oak'); if (t && o) t.setAttribute('aria-label', window.KZOAK.say(+o.getAttribute('data-n') || 0) + ' Watering can ' + pail() + ' of 100 milliliters. Opens your focus habit.'); }

  // ---------- drawing ----------
  var card = null, busy = false, gen = 0;
  // The summit flag: the Kaizen mark on black, one piece of cloth. Its outline is a travelling wave (bigger toward the
  // free end), drawn as 8 shapes the browser blends between (SMIL, no per-frame JS, no seams). The mark rides the wave and a
  // soft light slides across the folds.
  // Dec 11 · the founder picked "orange to green": each square's colour moves from Kaizen orange (day 1) to a leaf green (day 66)
  // Dec 13 · the founder: a sunset instead. Day 1 is yellow, then orange, then a pink-red glow by day 66 (neon)
  window.KZSUN = function (k) { var t = Math.max(0, Math.min(1, (k - 1) / 65)), S = [[110, 240, 255], [36, 178, 255], [26, 104, 240], [28, 54, 158]], p = t * 3, i = Math.min(2, Math.floor(p)), f = p - i, a = S[i], b = S[i + 1]; return a.map(function (v, j) { return Math.round(v + (b[j] - v) * f); }); };
  window.KZ66C = function (k) { var c = window.KZSUN(k), h = c.map(function (v, j) { return Math.round(v + ([200, 248, 255][j] - v) * .25); });
    return '--kc:rgb(' + c + ');--kh:rgb(' + h + ');--kr:' + c.join(','); };
  window.KZ_FLAG = function () { return ''; };   // Dec 11 · the founder: no flag anywhere   // Dec 10: the 66 picker draws this same flag
  function flag(px, sx, n) {
    sx = sx || ''; n = n || 0;
    var W = 27, H = 19, y0 = 2, A = 2.6, K = 8, P = 2.3, k, u, i, keys = [], mid = [], tilt = [];
    var dy = function (u, ph) { return A * Math.pow(u, 1.3) * Math.sin(2 * Math.PI * (u * .9 - ph)); };
    for (k = 0; k <= K; k++) {
      var ph = k / K, top = [], bot = [];
      for (i = 0; i <= 10; i++) { u = i / 10; var x = px - W * u * (1 - .02 * Math.pow(u, 2) * (1 + Math.sin(2 * Math.PI * ph))), d = dy(u, ph); top.push(x.toFixed(2) + ',' + (y0 + d).toFixed(2)); bot.unshift(x.toFixed(2) + ',' + (y0 + H + d * .92).toFixed(2)); }
      keys.push('M' + top.join(' L') + ' L' + bot.join(' L') + ' Z');
      mid.push('0,' + dy(.5, ph).toFixed(2));
      tilt.push((Math.atan2(dy(.58, ph) - dy(.42, ph), W * .16) * 180 / Math.PI * -.45).toFixed(2));
    }
    var vals = keys.join(';'), dur = P + 's', lx = px - W / 2;   // Dec 9: logo sits in the middle of the cloth
    var stripes = CPS.map(function (c, j) { return '<rect class="kze-fs' + (n >= c ? ' on' : '') + '" data-c="' + c + '" x="' + (px - 1.9 - j * 1.3).toFixed(2) + '" y="-6" width=".75" height="34"/>'; }).join('');
    var anim = '<animate attributeName="d" dur="' + dur + '" repeatCount="indefinite" values="' + vals + '"/>';
    return '<defs><clipPath id="kze-fcl' + sx + '"><path d="' + keys[0] + '">' + anim + '</path></clipPath>' +
      '<linearGradient id="kze-fsh' + sx + '" gradientUnits="userSpaceOnUse" x1="' + (px - 30) + '" y1="0" x2="' + px + '" y2="0" spreadMethod="repeat">' +
      '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
      '<animate attributeName="x1" dur="' + dur + '" repeatCount="indefinite" values="' + (px - 30) + ';' + px + '"/><animate attributeName="x2" dur="' + dur + '" repeatCount="indefinite" values="' + px + ';' + (px + 30) + '"/></linearGradient></defs>' +
      '<g class="kze-flag"><path d="' + keys[0] + '" fill="#000">' + anim + '</path>' +
      (window.KZ_ICON ? '<g clip-path="url(#kze-fcl' + sx + ')"><g><animateTransform attributeName="transform" type="translate" dur="' + dur + '" repeatCount="indefinite" values="' + mid.join(';') + '"/>' +
        '<g><animateTransform attributeName="transform" type="rotate" dur="' + dur + '" repeatCount="indefinite" values="' + tilt.map(function (t) { return t + ' ' + lx + ' 11.5'; }).join(';') + '"/>' +
        '<image href="' + window.KZ_ICON + '" x="' + (lx - 8) + '" y="3.5" width="16" height="16"/></g></g></g>' : '') +
      '<g clip-path="url(#kze-fcl' + sx + ')">' + stripes + '</g>' +
      '<path d="' + keys[0] + '" fill="url(#kze-fsh' + sx + ')">' + anim + '</path>' +
      '<path d="' + keys[0] + '" fill="none" stroke="rgba(255,255,255,.28)" stroke-width=".8" stroke-linejoin="round">' + anim + '</path></g>';
  }
  function svg(n0) {
    var bars = '', k;
    for (k = 1; k <= 66; k++) { var x = EX(k), top = EP[k][1] + 5; bars += '<rect id="kze-b' + k + '" x="' + (x - 1.7).toFixed(1) + '" width="3.4" rx="1.7" y="' + top.toFixed(1) + '" height="' + (EB - top).toFixed(1) + '"/>'; }
    var f = EP[66];
    return '<svg viewBox="0 0 360 132" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<defs><linearGradient id="kze-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EBC055"/><stop offset="1" stop-color="#EBC055" stop-opacity=".12"/></linearGradient>' +
      '<linearGradient id="kze-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".055"/><stop offset="1" stop-color="#fff" stop-opacity=".01"/></linearGradient>' +
      '<radialGradient id="kze-s" gradientUnits="userSpaceOnUse" cx="322" cy="8" r="150"><stop offset="0" stop-color="#EBC055" stop-opacity=".16"/><stop offset="1" stop-color="#EBC055" stop-opacity="0"/></radialGradient></defs>' +
      '<rect class="kze-sun" x="-20" y="-120" width="400" height="' + (EB + 120) + '" fill="url(#kze-s)"/>' +
      '<g class="kze-bars">' + bars + '</g><g class="kze-cp"></g><g class="kze-fx"></g>' +
      '<radialGradient id="kze-fg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#FFD9B8" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<circle cx="' + (f[0] - 13.5) + '" cy="11.5" r="24" fill="url(#kze-fg)"/>' +
      '<path d="M' + f[0] + ',' + (f[1] + 5) + ' L' + f[0] + ',1" stroke="#D8D8DC" stroke-width="1.4" stroke-linecap="round"/>' +
      flag(f[0], '', n0) + '</svg>';
  }
  // n = days climbed (may be fractional while animating); rest = not mid-animation
  function place(m, n, rest) {
    if (!card) return;
    var full = Math.floor(n), k;
    var cells = card.__cells || (card.__cells = Array.prototype.slice.call(card.querySelectorAll('.kze-c'))); if (cells.length < 66) return;
    for (k = 1; k <= 66; k++) {
      var c = cells[k - 1], on = k <= full, nx = !on && k === full + 1 && !m.done && m.kind !== 'pending';
      c.classList.toggle('on', on); c.classList.toggle('nx', nx); c.classList.toggle('pulse', nx && !!rest);
    }
  }
  function meta(m) {
    var n = m.n, nextC = null, i; for (i = 0; i < CPS.length; i++) if (CPS[i] > n) { nextC = CPS[i]; break; }
    var left = '<span><b>' + (LEN - n) + '</b>' + (LEN - n === 1 ? 'day to go' : 'days to go') + '</span>';
    if (m.storm) return '<span><b>' + m.miss + ' missed</b>nothing resets</span><span><b>' + esc(fmt(m.end)) + '</b>new summit date</span>';
    if (m.cleared) return left + '<span><b>Back on track</b>storm cleared</span>';
    var right = nextC ? '<span><b>Day ' + nextC + '</b>' + (nextC === 7 ? 'first week' : 'next checkpoint') + ' · ' + (nextC - n) + ' to go</span>' : '<span><b>Day 66</b>the summit · ' + (LEN - n) + ' to go</span>';
    return left + right;
  }
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function btn(m) {
    if (m.done) return '<button type="button" class="kze-go done" data-kze="check" aria-label="Day ' + m.day + ' done. Tap to undo.">' + CHECK + '<span>Day ' + m.day + ' done</span></button>';
    return '<button type="button" class="kze-go" data-kze="check">' + CHECK + '<span>' + (m.storm ? 'Check off today to get back on track' : 'Check off today') + '</span></button>';
  }
  // Dec 21 · the founder: the card is the tree. Tapping it shows the 66 squares behind it. Still pictures only.
  var HT = [78, 112, 142, 150, 178, 200, 210];   // room each picture needs, so a seed doesn't sit in a big empty card
  function tree(m) {
    var n = m.kind === 'pending' ? 0 : m.n, O = window.KZOAK, i = O.stage(n);
    return '<button type="button" class="kze-tree" data-kze="page" aria-haspopup="dialog" aria-label="' + O.say(n) + '"><span class="kze-oak" data-n="' + n + '" style="height:' + HT[i] + 'px"><img src="' + O.img(n, m.sp) + '" alt="" width="240" height="210" decoding="async" style="transform:scale(' + O.scale(n) + ')"></span>' +
      '<span class="kze-dn"><b>Day ' + n + '</b> of 66</span><span class="kze-pail">' + window.KZPAIL(pail(), 25) + '<em>' + pail() + ' ' + U() + '</em></span></button>';
  }
  function setTree(n) {   // soft fade when the picture changes, a small ease when it only grows
    var box = card && card.querySelector('.kze-oak'); if (!box) return; var O = window.KZOAK, i = O.stage(n), old = box.querySelector('img:last-child');
    var btn = box.parentNode, lb = btn.querySelector('.kze-dn b'); if (lb) lb.textContent = 'Day ' + n;
    var sp = (card.__m && card.__m.sp) || 'oak', src = O.img(n, sp);
    if (old.getAttribute('src') !== src) {
      var im = old.cloneNode(); im.src = src; im.style.transform = 'scale(' + O.scale(n) + ')';
      if (reduce()) { box.replaceChild(im, old); }
      else { im.style.opacity = '0'; box.appendChild(im); var go = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { im.style.opacity = '1'; old.style.opacity = '0'; setTimeout(function () { if (old.parentNode) old.remove(); }, 450); }); }); }; if (im.decode) im.decode().then(go, go); else go(); }
    } else old.style.transform = 'scale(' + O.scale(n) + ')';
    box.style.height = HT[i] + 'px'; box.setAttribute('data-n', n); label(); warm(n);
  }
  function warm(n) { if (n >= 66) return; var u = window.KZOAK.img(n + 1, card && card.__m && card.__m.sp); if (warm.u === u) return; warm.u = u; setTimeout(function () { warm.im = new Image(); warm.im.src = u; }, 1500); }   // only tomorrow's picture is fetched ahead
  // the check-off waters it: drops fall for about a second (transform and opacity only), then the tree grows
  function rain() {
    var box = card && card.querySelector('.kze-tree'); if (!box) return; var h = '', k, fall = HT[window.KZOAK.stage(+card.querySelector('.kze-oak').getAttribute('data-n') || 0)] + 34;
    // four sheets of drops, not twenty separate ones: only four things move, so it stays light
    for (k = 0; k < 4; k++) { h += '<b style="animation-delay:' + k * 190 + 'ms">'; for (var j = 0; j < 6; j++) h += '<i style="left:' + (24 + (k * 13 + j * 9.4 + (j % 2) * 3) % 53) + '%;top:' + (j * 47 + k * 11) % 110 + 'px;height:' + (10 + (j + k) % 4 * 2) + 'px"></i>'; h += '</b>'; }
    // in a shadow root: about a dozen watchers follow every change on this page, and the drops are none of their business
    var el = document.createElement('span'); el.className = 'kze-rain'; el.setAttribute('aria-hidden', 'true');
    el.attachShadow({ mode: 'open' }).innerHTML = '<style>b{position:absolute;left:0;right:0;top:-130px;height:130px;opacity:0;animation:d .8s cubic-bezier(.4,.2,.8,.7) both}i{position:absolute;width:2px;border-radius:2px;background:linear-gradient(rgba(150,205,255,0),rgba(170,215,255,.9))}@keyframes d{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translate3d(0,' + (fall + 60) + 'px,0);opacity:0}}</style>' + h;
    if (!card.classList.contains('kzt66d')) window.__kzRainAt = Date.now();
    box.appendChild(el); setTimeout(function () { el.remove(); }, 1500);
  }
  function html(m) {
    if (m.kind === 'none') return '<div class="kze-inv"><div class="kze-k">Focus Habit</div><h3>Pick one habit to focus on</h3><p>Check it off each day and your tree grows.</p>' +
      '<button type="button" class="kze-go" data-k66-open="">Plant my seed</button><button type="button" class="kze-later" data-k66="hide">Not now</button></div>';
    var top = '<div class="kze-top"><div><div class="kze-k">Focus Habit</div><div class="kze-hab">' + esc(m.name) + '</div></div>' +
      '<div class="kze-num"><b>' + (m.kind === 'pending' ? 0 : m.n) + '</b><small>/66</small></div></div>';
    if (m.kind === 'won') return top + tree(m) + '<div class="kze-full">Your tree is fully grown.</div><button type="button" class="kze-go" data-k66-open="">Start a new focus habit</button>';
    var vis = tree(m);   // Dec 21: the 66 squares moved to the Focus page
    if (m.kind === 'pending') return top + vis + '<div class="kze-meta"></div><button type="button" class="kze-go" disabled>Day 1 starts ' + esc(fmt(m.start)) + '</button>';
    return top + vis + '<div class="kze-meta">' + meta(m) + '</div>' + btn(m);
  }
  function demoPail(m) { var b = card && card.querySelector('.kze-pail'); if (b && m.ml != null && b.__ml !== m.ml) { b.__ml = m.ml; b.innerHTML = window.KZPAIL(m.ml, 25) + '<em>' + m.ml + ' ' + U() + '</em>'; } }
  function sig(m) { return m ? JSON.stringify(m) : ''; }
  // Dec 10 f · the founder: the tour's Focus Habit step shows this exact card (sample data), drawn by this same code
  window.KZelevDemo = { html: function (m) { return html(m); }, rain: function (el) { var c = card; card = el; try { rain(); } finally { card = c; } }, place: function (el, m, n) { var c = card; card = el; try { el.__m = m; var ok = el.querySelector('.kze-oak'); if (ok && +ok.getAttribute('data-n') !== m.n) setTree(m.n); demoPail(m); place(m, n, true); } finally { card = c; } } };

  // The pinned Kaizen 66 section stays in the page (its check button is what we press) but is hidden.
  function hidePin() {
    var sec = document.querySelector('#kzt2 .kzt-sec[data-sec="k66"]');
    var row = sec && sec.querySelector(':scope > ul');   // Dec 11 · the section shows (its header is the block's handle); only the run's own row hides
    if (row && row.style.getPropertyValue('display') !== 'none') row.style.setProperty('display', 'none', 'important');
    var hab = sec && sec.nextElementSibling;
    if (hab && hab.getAttribute('data-sec') === 'hab') {
      var h2 = hab.querySelector(':scope > h2'), ul = hab.querySelector(':scope > ul');
      if (h2 && h2.style.getPropertyValue('display') !== 'flex') h2.style.setProperty('display', 'flex', 'important');
      if (ul && ul.style.getPropertyValue('border-radius') !== '18px') ul.style.setProperty('border-radius', '18px', 'important');
      if (hab.style.getPropertyValue('margin-top') !== '0px') hab.style.setProperty('margin-top', '0px', 'important');
    }
  }
  // ---------- Day 66: the summit ----------
  // Replaces the old finish screen (it still talked about trees and shields). Storms = runs of 3+ missed days you came back from.
  function storms(r) {
    var G = goal(r.goal), n = 0, run = 0, k = r.start, end = r.end || tk(), g = 0;
    while (k <= end && g++ < 800) {
      var off = false; try { off = !!(G && K.offDay && K.offDay(G, k)); } catch (e) {}
      if (K.isDone && K.isDone(r.goal, k)) { if (run >= 3) n++; run = 0; } else if (!off) run++;
      k = plus(k, 1);
    }
    return n;
  }
  function lastWon() { var s = store(), rs = s.runs || [], r = rs[rs.length - 1]; return r && r.won ? r : null; }
  function summit(r) {
    if (!r || document.querySelector('.kze-sum')) return;
    var g = goal(r.goal), name = g ? g.name : 'Your habit', st = storms(r), span = 1 + Math.round((new Date((r.end || tk()) + 'T00:00:00') - new Date(r.start + 'T00:00:00')) / 864e5);
    var el = document.createElement('div'); el.className = 'kze-mom kze-sum'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="c"><div class="kze-sf"><svg viewBox="300 -6 60 36" aria-hidden="true"><circle cx="338" cy="11.5" r="26" fill="url(#kze-sg)"/><defs><radialGradient id="kze-sg"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      '<path d="M352,30 L352,1" stroke="#D8D8DC" stroke-width="1.2" stroke-linecap="round"/>' + flag(352, '-sum', 66) + '</svg></div>' +
      '<div class="k">Kaizen 66 · Summit</div><h3>' + esc(name) + ' is a habit now.</h3><p>66 days climbed, ' + esc(fmt(r.start)) + ' to ' + esc(fmt(r.end || tk())) + '.</p>' +
      '<div class="kze-ss"><span><b>66</b><small>days climbed</small></span><span><b>' + st + '</b><small>' + (st === 1 ? 'storm weathered' : 'storms weathered') + '</small></span><span><b>' + span + '</b><small>days on the mountain</small></span></div>' +
      '<button type="button" class="kze-go" data-k66-open="">Start your next climb</button><button type="button" class="kze-later" data-kze-x>Done</button></div>';
    document.body.appendChild(el); post({ type: 'haptic', n: 3 }); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    var close = function () { el.classList.remove('in'); post({ type: 'pageScroll', on: true }); setTimeout(function () { el.remove(); }, 420); };
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('[data-kze-x]') || e.target.closest('[data-k66-open]')) close(); });
  }
  function claimSummit() {
    var old = document.querySelector('.kz66-over.kz66-won'); if (old) { var x = old.querySelector('[data-k66="close"]'); if (x) x.click(); else old.remove(); }
    // Dec 21 · the founder: no pop-ups. The finished tree on the card is the moment.
  }
  var holdUntil = 0;
  new MutationObserver(function () {
    if (document.querySelector('.kz66-over.kz66-won')) claimSummit();
    if (document.querySelector('.kze-mom')) holdUntil = Date.now() + 2500;
    var p3 = document.querySelector('.kz-p3'); if (p3 && Date.now() < holdUntil) { var x = p3.querySelector('[data-p3="close"]'); if (x) x.click(); else p3.remove(); }
  }).observe(document.body || document.documentElement, { childList: true });

  function paint(force) {
    if (busy && !force) return;
    var host = document.getElementById('kzt2'); if (!host || !host.parentNode) return;
    hidePin();
    if (lastWon()) claimSummit();
    var m = model();
    if (!m) { if (card) { card.remove(); card = null; } return; }
    if (!card || !card.isConnected) { card = document.createElement('section'); card.className = 'kze'; card.setAttribute('aria-label', 'Focus Habit'); }
    var home = host.querySelector('.kzt-sec[data-sec="k66"]'), h2 = home && home.querySelector(':scope > h2');
    if (h2) { if (card.previousElementSibling !== h2) h2.parentNode.insertBefore(card, h2.nextSibling); }
    else if (card.nextElementSibling !== host) host.parentNode.insertBefore(card, host);
    var s = sig(m); if (card.__s === s && !force) return;
    gen++; card.__s = s; card.__m = m;
    card.className = 'kze' + (m.kind === 'run' && m.storm ? ' storm' : '');
    card.innerHTML = html(m); card.__bars = null; card.__cells = null;
    label(); glow(); var pb = card.querySelector('.kze-pail'); if (pb) pb.__v = pail();
    if (m.kind !== 'none') { place(m, m.kind === 'pending' ? 0 : m.n, true); warm(m.kind === 'pending' ? 0 : m.n); }
  }

  // ---------- the check-in ----------
  function rowCheck(id) { return document.querySelector('#kzt2 .kzt-sec[data-sec="k66"] .kzt-ck[data-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]') || document.querySelector('#kzt2 .kzt-ck[data-id="' + id + '"]'); }
  function burst(n, big) {
    if (!card) return; var c = (card.__cells || [])[Math.max(1, Math.min(66, Math.round(n))) - 1]; if (!c) return;
    c.classList.remove('land'); void c.offsetWidth; c.classList.add('land');
  }
  function climb(m, from, to, after) {
    var my = gen, end = function () { busy = false; if (card) { card.__wet = 0; document.dispatchEvent(new Event('kzoak:grown')); } if (after) after(); };
    if (!card) { busy = false; if (after) after(); return; }
    if (reduce()) { place(m, to, true); setTree(to); end(); return; }
    card.__wet = 1; rain();   // 'wet' keeps the card open until the tree has grown (kzemini folds it after)
    setTimeout(function () { if (my === gen && card) { place(m, to, true); setTree(to); } }, 850);
    setTimeout(end, 2100);
  }
  var MOM = {
    7: ['First week done', 'Seven days in a row. This is where it starts to stick.'],
    11: ['Checkpoint 1 reached', 'The first days are the hardest. You did them.'],
    22: ['Checkpoint 2 reached', 'A third of the way up.'],
    33: ['Checkpoint 3 reached', 'Halfway up the mountain.'],
    44: ['Checkpoint 4 reached', 'Two thirds of the way. Keep going.'],
    55: ['Checkpoint 5 reached', 'One more leg to the summit.']
  };
  function sheet(badge, k, h, p, n, right) {
    var el = document.createElement('div'); el.className = 'kze-mom'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="c"><div class="bd"><i>' + badge + '</i></div><div class="k">' + k + '</div><h3>' + h + '</h3><p>' + p + '</p>' +
      '<div class="bar"><b></b></div><div class="lb"><span>Base</span><span>' + right + '</span></div><button type="button" class="kze-go">Keep climbing</button></div>';
    document.body.appendChild(el); post({ type: 'haptic', n: 2 }); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); el.querySelector('.bar b').style.width = (n / 66 * 100).toFixed(1) + '%'; }); });
    var close = function () { el.classList.remove('in'); post({ type: 'pageScroll', on: true }); setTimeout(function () { el.remove(); }, 420); };
    el.querySelector('.kze-go').onclick = close; el.onclick = function (e) { if (e.target === el) close(); };
  }
  function seen(m, key) { var s = K.get('k66mom', {}) || {}, id = m.goal + '@' + m.start + '#' + key; if (s[id]) return true; s[id] = 1; K.set('k66mom', s); return false; }
  function afterCheck(m, missBefore) {
    // Dec 21 · the founder: no pop-ups on the focus habit. The tree is the reward.
  }
  // Dec 10 · the founder: smoother. The button changes in place (its color eases), and the day count rolls to the new number.
  function swapBtn(m) {
    var old = card.querySelector('.kze-go'), t = document.createElement('div'); t.innerHTML = btn(m); var nw = t.firstChild; if (!old || !nw) return old;
    [].slice.call(old.attributes).forEach(function (a) { if (!nw.hasAttribute(a.name)) old.removeAttribute(a.name); });
    [].forEach.call(nw.attributes, function (a) { if (old.getAttribute(a.name) !== a.value) old.setAttribute(a.name, a.value); });
    old.innerHTML = nw.innerHTML; return old;
  }
  function roll(nb, v) {
    if (!nb) return; v = String(v); if (nb.textContent === v) return;
    if (reduce() || !nb.animate) { nb.textContent = v; return; }
    var a = nb.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-45%)', opacity: 0 }], { duration: 150, easing: 'ease-in' });
    a.onfinish = function () { nb.textContent = v; nb.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); };
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.kze:not(.kzt66d) [data-kze="page"]'); if (!t || !card || !card.contains(t) || busy) return;
    if (K.openFocus) K.openFocus(t.querySelector('.kze-oak img:last-child'));
  });
  document.addEventListener('kz:water', setPail);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.kze [data-kze="check"]'); if (!b || busy) return;
    e.preventDefault();
    var m0 = card && card.__m; if (!m0 || m0.kind !== 'run') return;
    var ck = rowCheck(m0.goal); if (!ck) return;
    if (m0.done) {   // tap again = undo, like the row
      busy = true; ck.click(); post({ type: 'tapFeel' });
      var tb = 0, back = function () {
        var m = model();
        if (m && m.kind === 'run' && !m.done) { card.__m = m; setTree(m.n); swapBtn(m); roll(card.querySelector('.kze-num b'), m.n); var mt = card.querySelector('.kze-meta'); if (mt) mt.innerHTML = meta(m); setTimeout(function () { busy = false; paint(true); }, 420); return; }
        if (tb++ < 20) setTimeout(back, 50); else { busy = false; paint(true); }
      };
      setTimeout(back, 30); return;
    }
    busy = true; if (MOM[m0.n + 1] || m0.n + 1 >= LEN || m0.miss >= 7) holdUntil = Date.now() + 6000; ck.click(); post({ type: 'haptic', n: 1 });
    var tries = 0, wait = function () {
      var m = model();
      if (m && m.kind === 'run' && m.done) {
        var wasStorm = m0.storm; card.__s = sig(m); card.__m = m; gen++;
        var gb = swapBtn(m); if (gb) gb.classList.add('anim');
        roll(card.querySelector('.kze-num b'), m.n);   // Dec 10 c · the founder: the number is days done (0 until you check off Day 1)
        card.querySelector('.kze-meta').innerHTML = meta(m);
        if (wasStorm && !reduce()) {
          place(m0, m0.n, false); card.classList.add('clearing');
          setTimeout(function () { if (!card) { busy = false; return; } card.classList.remove('storm', 'clearing'); var hz = card.querySelector('.kze-haze'); if (hz) hz.remove(); climb(m, m0.n, m.n, function () { afterCheck(m, m0.miss); }); }, 900);
        } else { card.classList.remove('storm'); climb(m, m0.n, m.n, function () { afterCheck(m, m0.miss); }); }
        return;
      }
      if (!store().run && lastWon() && lastWon().goal === m0.goal) { gen++; climb(m0, m0.n, LEN, function () { claimSummit(); paint(true); }); return; }
      if (tries++ < 20) setTimeout(wait, 50); else { busy = false; paint(true); }
    };
    setTimeout(wait, 30);
  }, true);

  // Day 30 used to get its own pop-up as well as the gold 30-day medal: the run's checkpoints replace it.
  (function () { try { var ms = K.get('ms', {}) || {}; if (!ms[30] && K.get('ms3')) { ms[30] = tk(); K.set('ms', ms); } } catch (e) {} })();

  var raf = 0, soon = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(false); }); };
  ['kz:step', 'kz:changed', 'kz:goals', 'kz:sync', 'kz:k66'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(soon, 40); }); });
  window.addEventListener('pageshow', soon);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(); });
  var main = document.getElementById('kz-main') || document.body;
  new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kze, .kze-mom')) continue; soon(); return; } }).observe(main, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', soon); else soon();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzremask-1209 ==== */ ;try{(function(){
  // Dec 9 · the founder: the first time you open the app, a glass pop-up in the middle asks to turn on reminders.
  // Allow = the preset (9 AM and 8 PM, every day), Pick my own times = the Reminders sheet, Don't allow = nothing.
  // Shown once, after setup, the tour and the day's other pop-ups. Never if reminders are already on.
  if (window.__kzremask) return; window.__kzremask = 1;
  var K = window.KZ; if (!K) return;
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  function busy() { return document.querySelector('.kz-qcard, .kz-p3, .kze-mom, .kz66-over, .kzbd-conv, .kzln, .kztour, .kz-sheet49.on, .kzar.on') || (document.getElementById('kz-welcome') && !document.getElementById('kz-welcome').hidden) || [].some.call(document.querySelectorAll('.kz-sheet-in, #kz-goalpage'), function (e) { return e.offsetParent || e.getClientRects().length; }); }
  // Dec 18 · the founder: the reminders ask is part of setup only. It shows right after setup and the tour, in the same
  // session; an app opened later never asks (reminders stay one tap away in Settings).
  var setupNow = !K.get('welcomed', null) || K.get('tourdone', null) == null;
  var t0 = 0, t1 = 0;
  function show() {
    if (K.get('remask', null) || !setupNow) return;
    if (!K.get('welcomed', null) || K.get('tourdone', null) == null || document.querySelector('.kztour')) { setTimeout(show, 2000); return; }
    var s = K.notifySettings ? K.notifySettings() : null; if (!s) return;
    if (s.on) { K.set('remask', 'on'); return; }
    if (busy() || document.querySelector('.kzr-day,.kze-rain')) { setTimeout(show, 1500); return; }
    // Dec 22 (the founder): ask after the first check-off, once there's something worth coming back to. If that doesn't happen within 90 s of the tour, ask anyway.
    if (!t0) t0 = Date.now(); var any = false; try { any = K.goals().some(function (g) { return K.isDone(g.id); }); } catch (e) {}
    if (!any && Date.now() - t0 < 90000) { setTimeout(show, 1000); return; }
    if (any && !t1) { t1 = 1; setTimeout(show, 5200); return; }   // the rain, the tree and Day complete come first
    var st = document.createElement('style'); st.textContent =
      '.kzra{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:center;justify-content:center;padding:0 28px;background:rgba(0,0,0,0);transition:background .3s;font-family:' + F + '}' +
      '.kzra.in{background:rgba(0,0,0,.42)}' +
      '.kzra-c{width:100%;max-width:340px;border-radius:26px;padding:26px 22px 16px;text-align:center;color:#fff;background:rgba(40,40,44,.62);-webkit-backdrop-filter:blur(30px) saturate(170%);backdrop-filter:blur(30px) saturate(170%);border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 60px rgba(0,0,0,.5);transform:scale(.92);opacity:0;transition:transform .4s cubic-bezier(.2,1.3,.4,1),opacity .25s}' +
      '.kzra.in .kzra-c{transform:none;opacity:1}' +
      '.kzra-i{width:56px;height:56px;margin:0 auto;border-radius:28px;background:rgba(235,192,85,.16);display:flex;align-items:center;justify-content:center}' +
      '.kzra h2{margin:14px 0 0;font-size:21px;font-weight:800;letter-spacing:-.01em}.kzra p{margin:8px 0 0;font-size:14.5px;line-height:1.45;color:rgba(235,235,245,.75)}' +
      '.kzra-t{display:inline-flex;gap:8px;margin-top:14px}.kzra-tm{position:relative;display:inline-block;cursor:pointer}.kzra-tm span{display:inline-block;font-size:14px;font-weight:700;padding:8px 12px;border-radius:11px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16)}' +
      '.kzra-tm:active span{background:rgba(255,255,255,.18)}.kzra-tm input{position:absolute;inset:0;width:100%;height:100%;opacity:0;-webkit-appearance:none;appearance:none;border:0;margin:0;padding:0;font-size:16px;cursor:pointer}' +
      '.kzra-hint{margin-top:6px;font-size:12px;color:rgba(235,235,245,.45)}' +
      '.kzra button{display:block;width:100%;border:0;font-family:inherit;cursor:pointer}' +
      '.kzra .a{margin-top:18px;height:50px;border-radius:15px;background:#EBC055;color:#000;-webkit-text-fill-color:#000;font-size:16.5px;font-weight:700}' +
      '.kzra .b{margin-top:8px;height:48px;border-radius:15px;background:rgba(255,255,255,.12);color:#fff;-webkit-text-fill-color:#fff;font-size:15.5px;font-weight:600}' +
      '.kzra .c{margin-top:4px;height:44px;background:none;color:rgba(235,235,245,.6);-webkit-text-fill-color:rgba(235,235,245,.6);font-size:15px;font-weight:600}' +
      '@media (prefers-reduced-motion: reduce){.kzra,.kzra-c{transition:none}}';
    document.head.appendChild(st);
    var o = document.createElement('div'); o.className = 'kzra'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'kzra-t');
    o.innerHTML = '<div class="kzra-c"><div class="kzra-i"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#EBC055" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 004 0"/></svg></div>' +
      '<h2 id="kzra-t">Want a reminder?</h2><p>One in the morning for your focus habit, and one in the evening for what’s left.</p>' +
      '<div class="kzra-t"><label class="kzra-tm"><span data-ra-l="am">9:00 AM</span><input type="time" data-ra-t="am" value="09:00" aria-label="Morning reminder time"></label><label class="kzra-tm"><span data-ra-l="pm">8:00 PM</span><input type="time" data-ra-t="pm" value="20:00" aria-label="Evening reminder time"></label></div><div class="kzra-hint">Tap a time to change it</div>' +
      '<button type="button" class="a" data-ra="allow">Continue</button></div>';
    document.body.appendChild(o); post({ type: 'pageScroll', on: false });
    requestAnimationFrame(function () { requestAnimationFrame(function () { o.classList.add('in'); }); });
    var close = function () { o.classList.remove('in'); post({ type: 'pageScroll', on: true }); setTimeout(function () { o.remove(); st.remove(); }, 320); };
    // Dec 9 · the founder: tap a time to change it right here (iOS shows its time wheel)
    o.addEventListener('change', function (e) {
      var t = e.target; if (!t.matches || !t.matches('[data-ra-t]') || !/^\d\d:\d\d$/.test(t.value)) return;
      var hm = t.value.split(':'), h = +hm[0], mi = hm[1], lab = (h % 12 || 12) + ':' + mi + ' ' + (h >= 12 ? 'PM' : 'AM');
      var l = o.querySelector('[data-ra-l="' + t.getAttribute('data-ra-t') + '"]'); if (l) l.textContent = lab;
    });
    o.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ra]'); if (!b) return; var a = b.getAttribute('data-ra');
      K.set('remask', a);
      if (a === 'allow') {
        var tv = function (k, d) { var i = o.querySelector('[data-ra-t="' + k + '"]'); return (i && /^\d\d:\d\d$/.test(i.value)) ? i.value : d; };
        var s2 = K.notifySettings(); s2.on = 1; s2.style = 'twice'; s2.am = tv('am', '09:00'); s2.pm = tv('pm', '20:00'); s2.amOn = 1; s2.pmOn = 1; s2.days = [1, 1, 1, 1, 1, 1, 1];
        K.set('notify', s2); try { K.notifySync && K.notifySync(true); } catch (er) {}   // asks iOS for permission
        post({ type: 'haptic', n: 2 }); if (K.toast) try { 0; } catch (er) {}
      }
      close();
      if (a === 'pick') setTimeout(function () { try { K.openNotify && K.openNotify(); } catch (er) {} }, 340);
    });
  }
  setTimeout(show, 2600);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kztour-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: a tour on first open. The quote button has to be pressed to go on, and the tab steps point at
     the real tab bar (Apple's, native: Today, Plan, Me). The phone tells the page where those tabs are (tabFrames). */
  if (window.__kztour) return; window.__kztour = 1;
  var K = null;
  var TABS = { Today: 0, Plan: 1, Me: 2 }, WEBTAB = { Today: 'a[href="/"]', Plan: 'a[href="/pages/plan"]', Me: 'a[href="/pages/me"]' };
  // Dec 22 (the founder): 12 steps became 6. The tree comes first, since you just planted it, then water. The logo step keeps its press.
  // n = the number on the card (the logo and the sheet it opens are both 3). The tips for the timer, reminders, bio, journal and moving sections are gone.
  var STEPS = [
    { n: 1, t: '.kze:not(.kzt66d), .kzem', k66: 1, h: 'This is your tree', b: 'Check off your habit each day and it grows for 66 days.', b0: 'Pick one habit to focus on, check it off each day, and it grows for 66 days.', r: 24 },
    { n: 2, t: '.kze:not(.kzt66d), .kzem', k66: 1, pail: 1, h: 'Your water', b: 'Every check-off adds water, and a full watering can may bring a new tree.', r: 16 },
    { n: 3, t: '.kzda-b, .kzdy-q', h: 'Write and reflect', b: 'Tap the Kaizen mark.', tap: 1 },   // Dec 10 · the founder: the mark replaced the quote marks
    { n: 3, t: '.kzlm', h: 'All in one place', b: 'Quick notes, your journal, today’s quote and today’s question are all here.', r: 26, sheet: 1 },
    { n: 4, t: '.kz-hadd', handoff: 1, h: 'Add more', b: 'Tap plus to add a habit, a bigger goal, or something you want to quit.' },
    { h: 'You’re set', b: 'Check off your habit today and watch what happens.', b0: 'Start with one small thing today, then do it again tomorrow.', end: 1 }
  ];
  function hasRun() { try { var r = K.k66 && K.k66.state().run; return r || null; } catch (e) { return null; } }
  function vis(e) { if (!e) return false; var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }
  function find(sel) { if (!sel) return null; var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) if (vis(l[i])) return l[i]; return null; }
  function busy() { return document.querySelector('.kz-qcard, .kz-p3, .kze-mom, .kz66-over, .kzbd-conv, .kzln, .kzra, .kzsu-over, .kzsm, .kzlm, .kz-sheet49.on, .kzar.on') || (document.getElementById('kz-welcome') && !document.getElementById('kz-welcome').hidden) || [].some.call(document.querySelectorAll('.kz-sheet-in, [role=dialog]:not([hidden]), dialog[open]'), function (e) { if (e.closest('.kztour')) return false; var r = e.getBoundingClientRect(); return r.height > 40 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; }); }
  function native() { return !!window.__kzSolid; }
  function tabRect(name) {
    if (native()) { var f = window.KZtabFrames, k = TABS[name]; if (f && f[k] && f[k].y + f[k].h <= innerHeight + 2 && f[k].y > innerHeight / 2) return { left: f[k].x, top: f[k].y, width: f[k].w, height: f[k].h, right: f[k].x + f[k].w, bottom: f[k].y + f[k].h }; return null; }
    var a = find(WEBTAB[name]); return a ? a.getBoundingClientRect() : null;
  }
  function css() {
    if (document.getElementById('kztour-css')) return;
    var F = '-apple-system,BlinkMacSystemFont,"SF Pro Text",system-ui,sans-serif';
    var st = document.createElement('style'); st.id = 'kztour-css'; st.textContent =
      '.kztour{position:fixed;inset:0;z-index:2147483000;font-family:' + F + ';-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .3s ease}' +
      '.kztour.on{opacity:1}' +
      '.kztour.sheet{z-index:2147483000}' +
      '.kztour-catch{position:absolute;inset:0}' +
      '.kztour-hole{position:absolute;border-radius:16px;box-shadow:0 0 0 2px rgba(235,192,85,.95),0 0 0 9999px rgba(0,0,0,.66);transition:top .42s cubic-bezier(.2,.8,.2,1),left .42s cubic-bezier(.2,.8,.2,1),width .42s cubic-bezier(.2,.8,.2,1),height .42s cubic-bezier(.2,.8,.2,1),border-radius .42s ease;pointer-events:none}' +
      '.kztour-hole::after{content:"";position:absolute;inset:-2px;border-radius:inherit;box-shadow:0 0 0 2px rgba(235,192,85,.7);animation:kztourP 1.8s ease-out infinite}' +
      '.kztour-hole.none{box-shadow:0 0 0 0 rgba(235,192,85,0),0 0 0 9999px rgba(0,0,0,.66)}.kztour-hole.none::after{display:none}' +
      '.kztour-hole.big::after{display:none}' +
      '.kztour.tap .kztour-hole::after{animation-duration:1.2s}' +
      '@keyframes kztourP{0%{transform:scale(1);opacity:.9}70%{transform:scale(1.14);opacity:0}100%{opacity:0}}' +
      '.kztour-card{position:absolute;left:16px;right:16px;max-width:420px;margin:0 auto;box-sizing:border-box;padding:18px 18px 14px;border-radius:22px;background:rgba(36,36,40,.96);-webkit-backdrop-filter:blur(26px) saturate(1.7);backdrop-filter:blur(26px) saturate(1.7);border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.45);color:#fff;transition:top .42s cubic-bezier(.2,.8,.2,1),bottom .42s cubic-bezier(.2,.8,.2,1),opacity .2s ease,transform .42s cubic-bezier(.2,.8,.2,1)}' +
      '.kztour-card.mid{top:50%!important;bottom:auto!important;transform:translateY(-50%)}' +
      '.kztour-card.swap{opacity:0}' +
      '.kztour-card i.kztour-caret{position:absolute;bottom:-8px;width:16px;height:16px;margin-left:-8px;background:rgba(44,44,48,.95);border-right:1px solid rgba(255,255,255,.14);border-bottom:1px solid rgba(255,255,255,.14);transform:rotate(45deg);border-radius:0 0 4px 0;display:none}' +
      '.kztour-card.down i.kztour-caret{display:block}' +
      '.kztour-n{font-size:12.5px;line-height:1;font-weight:600;letter-spacing:.02em;color:#EBC055;margin:0}' +
      '.kztour-top{display:flex;align-items:center;justify-content:space-between;margin:0 0 8px;min-height:20px}' +
      '.kztour-top .kztour-skip{-webkit-appearance:none;appearance:none;border:0;background:none;padding:6px 0 6px 12px;margin:-6px 0;font:600 14px/1 ' + F + ';color:rgba(235,235,245,.55);white-space:nowrap}' +
      '.kztour-back{background:rgba(255,255,255,.1)!important;color:#fff!important}' +
      '.kztour-card h3{margin:0 0 6px;font:700 19px/1.2 ' + F + ';letter-spacing:-.01em;color:#fff}' +
      '.kztour-card p{margin:0;font:400 15px/1.4 ' + F + ';color:rgba(235,235,245,.78)}' +
      '.kztour-ft{display:flex;align-items:center;justify-content:space-between;margin-top:16px;min-height:38px}' +
      '.kztour-dots{display:flex;gap:4px;flex:0 1 auto;min-width:0}.kztour-dots i{width:6px;height:6px;border-radius:3px;background:rgba(255,255,255,.22);transition:width .3s ease,background .3s ease}.kztour-dots i.on{width:16px;background:#EBC055}' +
      '.kztour-bt{display:flex;gap:6px;align-items:center}' +
      '.kztour-bt button{white-space:nowrap;flex:none;-webkit-appearance:none;appearance:none;border:0;font:600 15px/1 ' + F + ';border-radius:999px;padding:11px 18px;cursor:pointer}' +
      '.kztour-skip{background:none;color:rgba(235,235,245,.6)}' +
      '.kztour-next{background:#EBC055;color:#000;min-width:84px}' +
      '.kztour-hint{white-space:nowrap;font:600 14px/1 ' + F + ';color:#EBC976;padding:0 4px;animation:kztourH 1.2s ease-in-out infinite}' +
      '@keyframes kztourH{50%{opacity:.45}}' +
      '.kztour-next:active,.kztour-skip:active{transform:scale(.96)}';
    document.head.appendChild(st);
  }
  var ov, hole, card, i = 0, list = STEPS, timer, tb = null, tbOld = null;
  function showTabs(on) {
    if (native()) return;
    if (on) { tb = document.querySelector('.kz-tabbar'); if (!tb) return; tbOld = [tb.style.getPropertyValue('visibility'), tb.style.getPropertyPriority('visibility'), tb.style.getPropertyValue('opacity'), tb.style.getPropertyPriority('opacity'), tb.style.getPropertyValue('transform'), tb.style.getPropertyPriority('transform')]; tb.style.setProperty('visibility', 'visible', 'important'); tb.style.setProperty('opacity', '1', 'important'); tb.style.setProperty('transform', 'none', 'important'); }
    else if (tb && tbOld) { ['visibility', 'opacity', 'transform'].forEach(function (p, k) { if (tbOld[k * 2]) tb.style.setProperty(p, tbOld[k * 2], tbOld[k * 2 + 1]); else tb.style.removeProperty(p); }); tb = tbOld = null; }
  }
  var parked = false;   // Dec 10: while another page shows the tour, this one draws no ring (it flashed on the quote button)
  // Dec 10 · the founder: on "Make Today yours" the tour shows the move itself: Habits slides under To-dos and back, slowly, on a loop.
  // Only a picture of the move: nothing is saved. The ring wraps both sections so it holds still while they swap.
  var demoOn = null;
  function demoSecs() {
    var a = find('#kzt2 .kzt-fold[data-fold="hab"]'), b = find('#kzt2 .kzt-fold[data-fold="todo"]');
    // Dec 13 · the founder: the move disappeared when there was no Habits section showing. Use any two sections then.
    if (!a || !b) { var fs = [].slice.call(document.querySelectorAll('#kzt2 .kzt-sec')).filter(function (x) { return x.getClientRects().length && x.querySelector('.kzt-fold'); }); if (fs.length < 2) return null; a = fs[0].querySelector('.kzt-fold'); b = fs[1].querySelector('.kzt-fold'); }
    var sa = a.closest('.kzt-sec') || a, sb = b.closest('.kzt-sec') || b; if (sa === sb) return null;
    return sa.compareDocumentPosition(sb) & 4 ? [sa, sb] : [sb, sa];
  }
  function swapDemo(pair) {
    if (demoOn && (!pair || pair[0] !== demoOn.a || pair[1] !== demoOn.b || !ov)) { demoOn.anims.forEach(function (x) { try { x.cancel(); } catch (e) {} }); if (demoOn.dot) demoOn.dot.remove(); [demoOn.a].concat(demoOn.mids || [demoOn.b]).forEach(function (e) { ['position', 'z-index', 'background', 'border-radius'].forEach(function (k) { e.style.removeProperty(k); }); }); demoOn = null; }
    if (!pair || demoOn || !ov || !pair[0].animate) return;
    var A = pair[0], B = pair[1], ra = A.getBoundingClientRect(), rb = B.getBoundingClientRect(), gap = Math.max(0, rb.top - ra.bottom);
    // everything between Habits and To-dos (an empty Goals title, say) slides up with To-dos while Habits goes under them
    var mids = []; for (var mn = A.nextElementSibling; mn; mn = mn.nextElementSibling) { if (mn.classList && mn.classList.contains('kzt-sec')) mids.push(mn); if (mn === B) break; }
    if (mids[mids.length - 1] !== B) mids = [B];
    var nx0 = mids[0].getBoundingClientRect(); gap = Math.max(0, nx0.top - ra.bottom);
    var da = rb.bottom - ra.bottom, db = -(ra.height + gap), E = 'cubic-bezier(.45,0,.25,1)';
    var kf = function (d, lift) { return [
      { offset: 0, transform: 'translateY(0) scale(1)', boxShadow: 'none' },
      { offset: .18, transform: 'translateY(0) scale(' + (lift ? 1.015 : 1) + ')', boxShadow: lift ? '0 14px 30px rgba(0,0,0,.55)' : 'none', easing: E },
      { offset: .42, transform: 'translateY(' + d + 'px) scale(' + (lift ? 1.015 : 1) + ')', boxShadow: lift ? '0 14px 30px rgba(0,0,0,.55)' : 'none' },
      { offset: .5, transform: 'translateY(' + d + 'px) scale(1)', boxShadow: 'none' },
      { offset: .68, transform: 'translateY(' + d + 'px) scale(' + (lift ? 1.015 : 1) + ')', boxShadow: lift ? '0 14px 30px rgba(0,0,0,.55)' : 'none', easing: E },
      { offset: .92, transform: 'translateY(0) scale(' + (lift ? 1.015 : 1) + ')', boxShadow: lift ? '0 14px 30px rgba(0,0,0,.55)' : 'none' },
      { offset: 1, transform: 'translateY(0) scale(1)', boxShadow: 'none' }]; };
    A.style.setProperty('position', 'relative', 'important'); A.style.setProperty('z-index', '2', 'important'); A.style.setProperty('background', '#000', 'important'); A.style.setProperty('border-radius', '16px', 'important'); mids.forEach(function (m) { m.style.setProperty('position', 'relative', 'important'); m.style.setProperty('z-index', '1', 'important'); });
    var o = { duration: 6000, iterations: Infinity, delay: 700 };
    // a finger: an orange dot presses on the Habits title, rides along while it's dragged, lifts off, then does it again to drag it back
    var hd = A.querySelector('.kzt-fold') || A, hr = hd.getBoundingClientRect(), dot = document.createElement('i');
    dot.setAttribute('aria-hidden', 'true');
    dot.style.cssText = 'position:absolute!important;z-index:5!important;left:' + Math.round(hr.left - ra.left + hr.width * .62) + 'px!important;top:' + Math.round(hr.top - ra.top + hr.height / 2) + 'px!important;width:30px!important;height:30px!important;margin:-15px 0 0 -15px!important;border-radius:50%!important;background:rgba(255,122,46,.85)!important;box-shadow:0 0 0 7px rgba(255,122,46,.22),0 4px 14px rgba(0,0,0,.45)!important;pointer-events:none!important;opacity:0;display:block!important';   // Dec 13 · the founder: the finger stays orange
    A.appendChild(dot);
    var fk = [
      { offset: 0, opacity: 0, transform: 'scale(1.5)' },
      { offset: .05, opacity: 0, transform: 'scale(1.5)' },
      { offset: .12, opacity: 1, transform: 'scale(1)' },   // press
      { offset: .18, opacity: 1, transform: 'scale(.86)' },  // hold
      { offset: .42, opacity: 1, transform: 'scale(.86)' },  // dragged down with it
      { offset: .48, opacity: 0, transform: 'scale(1.4)' },  // lift off
      { offset: .52, opacity: 0, transform: 'scale(1.5)' },
      { offset: .58, opacity: 1, transform: 'scale(1)' },
      { offset: .68, opacity: 1, transform: 'scale(.86)' },
      { offset: .92, opacity: 1, transform: 'scale(.86)' },  // dragged back up
      { offset: .97, opacity: 0, transform: 'scale(1.4)' },
      { offset: 1, opacity: 0, transform: 'scale(1.5)' }];
    demoOn = { a: A, b: B, dot: dot, mids: mids, anims: [A.animate(kf(da, 1), o), dot.animate(fk, o)].concat(mids.map(function (m) { return m.animate(kf(db, 0), o); })),
      box: { top: ra.top, left: Math.min(ra.left, rb.left), width: Math.max(ra.right, rb.right) - Math.min(ra.left, rb.left), height: rb.bottom - ra.top, bottom: rb.bottom, right: Math.max(ra.right, rb.right) } };
  }
  // Dec 10 e · the founder: on the Focus Habit step, show what it really looks like. A sample card fades in at Day 32,
  // the finger checks off today, the count rolls to 33, the day's bar rises and turns gold for the checkpoint. On a loop.
  var k66d = null, k66t = [];
  // Dec 10 f · the founder didn't like the first sample card (cramped bars, a pill on top of them, a blank flash between loops).
  // Now it is the real 66 card, drawn by the card's own code with sample data: Day 32 of "Read 10 pages". The finger
  // checks off today, the count rolls to 33, the day's bar rises and turns gold, a small "Checkpoint 3" badge pops in
  // the empty sky on the left. Then it quietly rolls back to 32 and plays again. No blank frame.
  function k66css() {
    if (document.getElementById('kzt66d-css')) return; var c = document.createElement('style'); c.id = 'kzt66d-css';
    var F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
    c.textContent = '.kzt66d{position:absolute;margin:0!important;box-shadow:0 0 0 6px #000;pointer-events:none;opacity:0;transform:translateY(8px) scale(.98);transition:opacity .45s ease,transform .5s cubic-bezier(.2,.8,.2,1)}' +
      '.kzt66d.in{opacity:1;transform:none}' +
      '.kzt66d .kze-go{pointer-events:none}' +
      '.kzt66d .cpb{position:absolute;left:50%;top:50%;margin:-14px 0 0 -90px;box-shadow:0 6px 20px rgba(0,0,0,.6);background-color:#1C1C1E!important;display:flex;align-items:center;gap:7px;padding:6px 11px 6px 7px;border-radius:999px;background:rgba(212,175,55,.16);border:1px solid rgba(242,214,117,.55);color:#F2D675;font:700 12.5px/1 ' + F + ';white-space:nowrap;opacity:0;transform:translateY(4px) scale(.9);transition:opacity .35s ease,transform .45s cubic-bezier(.3,1.6,.5,1)}' +
      '.kzt66d .cpb i{width:16px;height:16px;border-radius:50%;background:#D4AF37;color:#000;display:grid;place-items:center;font:800 10px/1 ' + F + ';font-style:normal}' +
      '.kzt66d .cpb{display:none!important}' +
      '.kzt66d .sp{position:absolute;width:5px;height:5px;border-radius:2px;pointer-events:none}' +
      'html.kzt66-on.kzt66-on body .kzem.kzem.kzem, html.kzt66-on.kzt66-on body .kze.kze.kze:not(.kzt66d){display:none!important}';
    (document.head || document.documentElement).appendChild(c);
  }
  var K66M = function (n, done) { var nm = 'Read 10 pages', sp = 'oak'; try { var hr = hasRun(), hg = hr && K.goals().filter(function (x) { return x.id === hr.goal; })[0]; if (hg) nm = hg.name; var wt = K.water && K.water.state().tree; if (wt && wt.sp) sp = wt.sp; } catch (e) {} return { kind: 'run', sp: sp, ml: done ? 80 : 40, name: nm, n: n, day: n, done: done, storm: false, cleared: false }; };
  var K66CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function k66Build() {
    k66css(); var d = document.createElement('section'); d.className = 'kze kzt66d'; d.setAttribute('aria-hidden', 'true');
    var H = window.KZelevDemo;
    d.innerHTML = H ? H.html(K66M(32, false)) : '';
    // the real button is a <button>; the sample uses a <b> so nothing on the page can press or restyle it
    // Dec 12 · the founder: the sample looks like the real card now. The check square sits left of the name (no button at the bottom).
    var bt = d.querySelector('.kze-go'); if (bt) bt.remove();
    var kk = d.querySelector('.kze-k'); if (kk) kk.remove();
    var top = d.querySelector('.kze-top'), hab = d.querySelector('.kze-hab');
    if (hab && !d.querySelector('.kze-why')) { var w = document.createElement('div'); w.className = 'kze-why'; w.textContent = 'What it can look like on day 32.'; hab.parentNode.insertBefore(w, hab.nextSibling); }
    if (top) { var ck = document.createElement('b'); ck.className = 'kze-ock go'; ck.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'; top.insertBefore(ck, top.firstChild); }
    var vis = d.querySelector('.kze-grid'); if (vis) { var p = document.createElement('div'); p.className = 'cpb'; p.innerHTML = '<i>3</i>Checkpoint 3 · Day 33';   /* the card's own names: 7 is Week 1, then 11, 22, 33 are checkpoints 1, 2, 3 */ vis.appendChild(p); }
    return d;
  }
  function k66Paint(n, done) { if (k66d && window.KZelevDemo) window.KZelevDemo.place(k66d, K66M(Math.round(n), done), n); }
  function k66Meta(n) { var m = k66d && k66d.querySelector('.kze-meta'); if (!m) return; var nc = [7, 11, 22, 33, 44, 55].filter(function (c) { return c > n; })[0];
    m.innerHTML = '<span><b>' + (66 - n) + '</b>days to go</span><span>' + (nc ? '<b>Day ' + nc + '</b>next checkpoint · ' + (nc - n) + ' to go' : '<b>Day 66</b>the summit · ' + (66 - n) + ' to go') + '</span>'; }
  function k66Roll(to) {
    if (k66d && !k66d.querySelector('.kze-num b')) return;
    var nb = k66d && k66d.querySelector('.kze-num b'); if (!nb) return;
    if (!nb.animate) { nb.textContent = to; return; }
    var up = +nb.textContent < to, a = nb.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (up ? '-45%' : '45%') + ')', opacity: 0 }], { duration: 150, easing: 'ease-in' });
    a.onfinish = function () { nb.textContent = to; nb.animate([{ transform: 'translateY(' + (up ? '45%' : '-45%') + ')', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); };
  }
  function k66Grow(from, to, done, ms) {   // the day's bar rises (or settles back) smoothly
    var t0 = 0; (function fr(now) { if (!k66d) return; if (!t0) t0 = now; var u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3);
      k66Paint(from + (to - from) * e, u >= 1 ? done : false); if (u < 1) requestAnimationFrame(fr); })(performance.now());
  }
  function k66Btn(done, anim) {
    var go = k66d && k66d.querySelector('.go'); if (!go) return;
    go.classList.toggle('on', done); go.classList.toggle('done', done);
    if (anim && done) { go.classList.remove('kzsq-pop'); void go.offsetWidth; go.classList.add('kzsq-pop'); setTimeout(function () { go.classList.remove('kzsq-pop'); }, 500); }
  }
  function k66Reset() {
    if (!k66d) return; k66Btn(false); k66Paint(32, false); k66Meta(32);
    var nb = k66d.querySelector('.kze-num b'); if (nb) nb.textContent = '32';
    var p = k66d.querySelector('.cpb'); if (p) p.classList.remove('on'); [].forEach.call(k66d.querySelectorAll('.sp'), function (x) { x.remove(); });
  }
  function k66Hit() {
    if (!k66d) return; post({ type: 'tapFeel' });
    k66Btn(true, true); if (window.KZelevDemo) window.KZelevDemo.rain(k66d); k66Roll(33); k66Grow(32, 33, true, 520); k66Meta(33);
    var bar = k66d.querySelectorAll('.kze-c')[32], vis = k66d.querySelector('.kze-grid');
    k66t.push(setTimeout(function () {
      if (!k66d || !bar || !vis) return; var vr = vis.getBoundingClientRect(), br = bar.getBoundingClientRect(), cx = br.left - vr.left + br.width / 2, cy = br.top - vr.top;
      for (var q = 0; q < 14; q++) { var sp = document.createElement('i'); sp.className = 'sp'; sp.style.left = cx + 'px'; sp.style.top = cy + 'px'; sp.style.background = ['#FFE38A', '#EBC976', '#fff', '#D4AF37'][q % 4]; vis.appendChild(sp);
        var ang = Math.PI * (1.05 + q / 13 * 0.9), rr = 30 + Math.random() * 36; if (sp.animate) sp.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + (Math.cos(ang) * rr).toFixed(0) + 'px,' + (Math.sin(ang) * rr).toFixed(0) + 'px) rotate(300deg)', opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }); }
    }, 480));
    // Dec 11 · the founder: no 'Checkpoint 3 · Day 33' pill in the tour (it covered the squares); to be reworked later
  }
  function k66Undo() {   // back to Day 32, smoothly, so the loop never shows an empty card
    if (!k66d) return; var p = k66d.querySelector('.cpb'); if (p) p.classList.remove('on');
    k66Btn(false); k66Roll(32); k66Grow(33, 32, false, 420); k66Meta(32); [].forEach.call(k66d.querySelectorAll('.sp'), function (x) { x.remove(); });
  }
  function k66Press(wait) {
    k66t.push(setTimeout(function () { if (!k66d) return; var go = k66d.querySelector('.go'); if (window.KZfinger) window.KZfinger(go, k66Hit, { pulse: 450 }); else k66Hit(); }, wait));
  }
  function k66Play() {
    if (!k66d) return; k66Reset();
    requestAnimationFrame(function () { if (k66d) k66d.classList.add('in'); });
    k66Press(1300); k66Loop(1300);
  }
  function k66Loop(first) {
    // press at `first`, the finger lands ~0.9 s later; hold the checkpoint ~3.6 s, roll back, pause, press again
    k66t.push(setTimeout(function () { if (!k66d) return; k66Undo(); k66Press(1500); k66Loop(1500); }, first + 900 + 3600));
  }
  function k66Demo(r0) {
    if (!r0) { if (k66d) { k66t.forEach(clearTimeout); k66t = []; var d = k66d; k66d = null; d.classList.remove('in'); if (d.classList.contains('flow')) { d.remove(); document.documentElement.classList.remove('kzt66-on'); } else setTimeout(function () { d.remove(); }, 450); } return null; }
    // Dec 15 · the founder: the sample used to float over the real Today page and you could see through it. Now it sits in the page
    // like a sample account: it goes in above the list, everything below moves down, and the card is solid.
    var host = document.getElementById('kzt2');
    if (k66d && !k66d.isConnected) { k66t.forEach(clearTimeout); k66t = []; k66d = null; }
    if (!k66d) {
      k66d = k66Build();
      if (host && host.parentNode) {
        k66d.classList.add('flow');
        ['position:relative', 'left:auto', 'top:auto', 'width:auto', 'margin:0 16px 16px 16px', 'box-shadow:0 1px 0 rgba(255,255,255,.06) inset, 0 10px 30px rgba(0,0,0,.45)',
         'background:linear-gradient(170deg,#2b2b30 0%,#18181b 55%,#111113 100%)', 'background-color:#151517', 'backdrop-filter:none', '-webkit-backdrop-filter:none', 'opacity:1']
          .forEach(function (d) { var c = d.indexOf(':'); k66d.style.setProperty(d.slice(0, c), d.slice(c + 1), 'important'); });
        host.parentNode.insertBefore(k66d, host); document.documentElement.classList.add('kzt66-on');
        try { (document.scrollingElement || document.documentElement).scrollTop = 0; } catch (e) {}
      } else ov.insertBefore(k66d, card);
      k66Play();
    }
    if (!k66d.classList.contains('flow')) { k66d.style.left = Math.max(26, r0.left) + 'px'; k66d.style.width = Math.min(innerWidth - 52, r0.width) + 'px';   /* Dec 15 · the founder: room between the card and its outline, and the outline stays on screen */ k66d.style.top = Math.max(r0.top, (safeTop().t || 0) + 8) + 'px'; }
    return k66d.getBoundingClientRect();
  }
  function place() {
    if (!ov) return; if (parked) { hole.className = 'kztour-hole none'; return; } var under = 0, s = list[i], W = innerWidth, H = innerHeight, r = null;
    swapDemo(s.demo ? demoSecs() : null);
    if (s.tab) r = tabRect(s.tab); else if (s.t) { var el = find(s.t) || (s.k66 ? find('#kzt2') : null); r = el && el.getBoundingClientRect(); }   /* Dec 12: no 66 card yet: the sample shows where it would be */
    if (s.k66 && r) { var kr = k66Demo(r); if (kr) r = { top: kr.top, left: kr.left, right: kr.right, bottom: kr.bottom, width: kr.width, height: kr.height }; var pe = s.pail && k66d && k66d.querySelector('.kze-pail'), pr = pe && pe.getBoundingClientRect(); if (pr && pr.width) { r = { top: pr.top - 3, left: pr.left - 4, right: pr.right + 4, bottom: pr.bottom + 3, width: pr.width + 8, height: pr.height + 6 }; under = kr.bottom; } } else k66Demo(null);
    if (s.demo && demoOn) { var dr = demoOn.box; if (dr) r = dr; }
    // Dec 13 · the founder: the Quote and question outline starts just above the rows (under the grabber and the close chevron)
    if (s.rows && el) { var bs = [].filter.call(el.querySelectorAll(':scope > button'), function (b) { var q = b.getBoundingClientRect(); return q.width > 40 && q.height > 20; });
      if (bs.length) { var a0 = bs[0].getBoundingClientRect(), a1 = bs[bs.length - 1].getBoundingClientRect(); r = { top: a0.top - 4, left: Math.min(a0.left, a1.left), right: Math.max(a0.right, a1.right), bottom: a1.bottom + 4 }; r.width = r.right - r.left; r.height = r.bottom - r.top; } }
    card.classList.remove('down');
    if (!r) { hole.className = 'kztour-hole none'; hole.style.cssText = 'top:' + (H / 2) + 'px;left:' + (W / 2) + 'px;width:0;height:0'; card.classList.add('mid'); return; }
    card.classList.remove('mid');
    if (s.tab && native()) {
      // Apple's bar sits above the page, so it stays bright while the page dims; the card points down at the tab
      hole.className = 'kztour-hole none'; hole.style.cssText = 'top:' + (H / 2) + 'px;left:' + (W / 2) + 'px;width:0;height:0';
      card.classList.add('down'); card.style.bottom = (H - r.top + 14) + 'px'; card.style.top = 'auto';
      var cr = card.getBoundingClientRect(), c = card.querySelector('.kztour-caret');
      if (c) c.style.left = Math.max(24, Math.min(cr.width - 24, r.left + r.width / 2 - cr.left)) + 'px';
      return;
    }
    var pad = s.tab ? 4 : s.k66 ? 9 : 6, rad = s.r || (Math.min(r.width, r.height) < 48 ? Math.min(r.width, r.height) / 2 + pad : 16);
    if (s.top) { hole.className = 'kztour-hole'; hole.style.top = (r.top - pad) + 'px'; hole.style.left = (r.left - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px'; hole.style.borderRadius = rad + 'px'; card.style.top = (Math.max(safeTop().t, 20) + 10) + 'px'; card.style.bottom = 'auto'; clampHole(); return; }   /* Dec 10: placed once at its final spot (it jumped between two spots) */
    hole.className = 'kztour-hole';
    hole.style.top = (r.top - pad) + 'px'; hole.style.left = (r.left - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px'; hole.style.borderRadius = rad + 'px'; clampHole();
    if (s.tab) { card.classList.add('down'); card.style.bottom = (H - r.top + pad + 14) + 'px'; card.style.top = 'auto'; var cr2 = card.getBoundingClientRect(), c2 = card.querySelector('.kztour-caret'); if (c2) c2.style.left = Math.max(24, Math.min(cr2.width - 24, r.left + r.width / 2 - cr2.left)) + 'px'; return; }
    if (under) { card.style.top = Math.min(under + 25, H - 230) + 'px'; card.style.bottom = 'auto'; }   /* the card keeps its place under the tree while the ring moves to the bucket */
    else if (r.top + r.height / 2 < H / 2) { card.style.top = Math.min(r.bottom + pad + 16, H - 230) + 'px'; card.style.bottom = 'auto'; }
    else { card.style.bottom = (H - r.top + pad + 16) + 'px'; card.style.top = 'auto'; }
    keepOnScreen();
  }
  // Dec 9 · the founder: on a phone the card above a tall sheet ran up under the clock. Keep it below the status bar
  // and above the bottom edge, whatever it points at.
  // Dec 10 · the founder: the orange ring never runs off the screen
  function clampHole() { var W = innerWidth, H = innerHeight, m = 6, sb = 0; try { sb = safeTop().b; } catch (e) {} var bm = sb > 0 ? sb + 6 : m, t = parseFloat(hole.style.top) || 0, l = parseFloat(hole.style.left) || 0, w = parseFloat(hole.style.width) || 0, h = parseFloat(hole.style.height) || 0; var nl = Math.max(m, l), nt = Math.max(m, t), nr = Math.min(W - m, l + w), nb = Math.min(H - bm, t + h);   /* Dec 10: clear of the screen's rounded corners and the home bar */ hole.classList.toggle('big', nr - nl > W * 0.8); if (nr - nl < 8 || nb - nt < 8) return; hole.style.left = nl + 'px'; hole.style.top = nt + 'px'; hole.style.width = (nr - nl) + 'px'; hole.style.height = (nb - nt) + 'px'; }
  function safeTop() {
    var p = document.getElementById('kztour-safe');
    if (!p) { p = document.createElement('div'); p.id = 'kztour-safe'; p.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none'; document.body.appendChild(p); }
    var cs = getComputedStyle(p); return { t: parseFloat(cs.paddingTop) || 0, b: parseFloat(cs.paddingBottom) || 0 };
  }
  function keepOnScreen() {
    if (!card || card.classList.contains('mid')) return;
    var sa = safeTop(), min = Math.max(sa.t, 20) + 10, H = innerHeight, cr = card.getBoundingClientRect();
    if (cr.top < min) { card.style.top = min + 'px'; card.style.bottom = 'auto'; }
    else if (cr.bottom > H - sa.b - 10) { card.style.bottom = (sa.b + 10) + 'px'; card.style.top = 'auto'; }
  }
  function render(first) {
    var s = list[i], n = list.length;
    // Dec 15 · the founder: Today always remembers which card you're on, so a reload of Today never reads as "left the tour" and ends it
    if (!parked) { try { K.set('tourstage', s.end ? 'back' : 'today:' + i); } catch (e) {} }
    ov.classList.toggle('tap', !!s.tap);
    if (s.tab && native()) { window.KZtabFrames = null; post({ type: 'tabFrames' }); }
    // Dec 10 · the founder: a Back button; Skip tour moves up beside the step count so the bottom row stays on one line
    var back = i > 0 ? '<button type="button" class="kztour-back">Back</button>' : '';
    var btns = back + (s.tap ? '<span class="kztour-hint">Press it</span>' : '<button type="button" class="kztour-next">' + (s.end ? 'Let’s go' : 'Next') + '</button>');
    var html = '<i class="kztour-caret"></i><div class="kztour-top"><div class="kztour-n">' + (s.end ? 'All done' : s.n + ' of ' + TOTAL) + '</div>' + (s.end ? '' : '<button type="button" class="kztour-skip">Skip tour</button>') + '</div><h3>' + s.h + '</h3><p>' + (s.b0 && !hasRun() ? s.b0 : s.b) + '</p>' +
      '<div class="kztour-ft"><div class="kztour-dots">' + Array.apply(null, Array(TOTAL + 1)).map(function (x, k) { var on = s.end ? k === TOTAL : k === s.n - 1; return '<i' + (on ? ' class="on"' : '') + '></i>'; }).join('') + '</div><div class="kztour-bt">' + btns + '</div></div>';
    if (first) {
      // Dec 10 d · the founder: the first card showed at the very top, then slid down under the quote button. The page was still
      // settling when it was placed. Now it waits (hidden) until the button stops moving, then appears right where it goes.
      card.innerHTML = html; card.style.setProperty('opacity', '0', 'important');
      var st0 = Date.now(), lastR = '', same = 0;
      (function settle() {
        if (!ov) return; var el = list[i] && list[i].t ? find(list[i].t) : null, r = el && el.getBoundingClientRect(), k = r ? Math.round(r.top) + ',' + Math.round(r.left) + ',' + Math.round(r.width) : '';
        same = k && k === lastR ? same + 1 : 0; lastR = k;
        if (same < 4 && Date.now() - st0 < 900) { requestAnimationFrame(settle); return; }
        card.style.setProperty('transition', 'opacity .3s ease', 'important'); hole.style.setProperty('transition', 'none', 'important');
        place(); void card.offsetHeight;
        card.style.removeProperty('opacity');
        requestAnimationFrame(function () { hole.style.removeProperty('transition'); }); setTimeout(function () { card.style.removeProperty('transition'); }, 360);
      })();
      return;
    }
    card.classList.add('swap');
    setTimeout(function () { if (!ov) return; card.innerHTML = html; place(); requestAnimationFrame(function () { card.classList.remove('swap'); }); }, 180);
  }
  function post(m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} }
  function closeSheet() { if (window.KZlogoMenu) window.KZlogoMenu(false); }
  // Dec 9 · the founder: plan, reminders, bio and journal are shown on their real pages. The tour hands off to Plan,
  // the shared bundle walks Plan > Me (settings) > Journal, then sends you back here for the last card.
  var TOTAL = 6;   // Dec 15: the Next up step is gone, so 12 (Plan is 7)   // Dec 11: + the Feed step · Dec 12: + Notes and journal, + Next up
  function handoff() {
    var nb = card && card.querySelector('.kztour-next'), nb0 = null; if (nb) { var r0 = nb.getBoundingClientRect(); if (r0.width) nb0 = { x: r0.left + r0.width / 2, y: r0.top + r0.height / 2 }; }
    try { K.set('tourstage', 'plan'); } catch (e) {}
    /* Dec 15 · the founder: the 66 card stays dimmed like the rest of the screen while To-dos slides in (the sample stays put), and no finger */
    try { if (k66d) { k66d.style.transition = 'filter .3s ease'; k66d.style.filter = 'brightness(.34)'; k66d.style.pointerEvents = 'none'; } } catch (e) {}
    if (ov) { parked = true; card.classList.add('swap'); hole.className = 'kztour-hole none'; }   // Dec 10: the screen stays dimmed while Plan slides in
    var nav = function () { (window.KZtourNav || function (u) { location.href = u; })('/pages/plan'); };
    /* Dec 15 b · the founder: the finger starts in the middle of the screen and glides down to the To-dos tab, then presses it */
    /* Polish · the app owns the move: it presses To-dos, switches when the press lands and hands To-dos its step */
    if (window.KZtourMove) { try { window.KZtourMove(1, 'plan', { x: innerWidth / 2, y: innerHeight / 2 }, { url: '/pages/plan' }); return; } catch (e) {} }
    if (window.KZfingerTab) { try { window.KZfingerTab(1, nav, { x: innerWidth / 2, y: innerHeight / 2 }); return; } catch (e) {} }
    nav();
  }
  function resume() {
    if (!ov) return;
    if (K.get('tourdone', null) != null) { done(K.get('tourdone')); return; }
    var st = null; try { st = K.get('tourstage', null); } catch (e) {}
    var at = st === 'back' ? list.length - 1 : (/^today:\d+$/.test(st || '') ? Math.min(list.length - 1, +st.split(':')[1]) : -1); if (at < 0) return;
    if (!parked && i === at && ov.style.display !== 'none') return;   // already showing it
    // Dec 10 b · the founder: the tour ran twice. Coming back for the last card, the app could reload Today right after this
    // cleared the stage, and a fresh Today with no stage started the tour from step 1. 'back' now stays until the tour ends.
    parked = false; ov.style.display = ''; card.classList.remove('swap'); showTabs(true); i = at; render();
  }
  function back() {
    if (i <= 0) return; post({ type: 'tick' });
    /* Polish · Back on the last card goes to the step before it, Your Feed (12). It went to Journal (11), from before Feed was a step. */
    if (list[i].end) { try { K.set('tourstage', 'feed'); } catch (e) {} parked = true; card.classList.add('swap'); hole.className = 'kztour-hole none'; if (window.KZtourMove) window.KZtourMove(3, 'feed', null, { url: '/pages/feed', finger: false }); else (window.KZtourNav || function (u) { location.href = u; })('/pages/feed'); return; }
    var to = i - 1;
    if (list[i].sheet && !list[to].sheet) { if (hole) hole.className = 'kztour-hole none'; closeSheet(); }
    if (list[to].sheet && !find('.kzlm')) { if (hole) hole.className = 'kztour-hole none'; if (card) card.classList.add('swap'); var b = find(list[to - 1].t); if (b) b.click(); var n = 0; (function w() { if (find('.kzlm') || n++ > 25) { setTimeout(function () { i = to; render(); }, 380); } else setTimeout(w, 80); })(); return; }   // Dec 15 · the founder: the outline waits until the sheet has finished rising
    i = to; render();
  }
  function next() {
    if (list[i].handoff) { handoff(); return; }
    if (list[i].sheet) { if (hole) hole.className = 'kztour-hole none'; closeSheet(); }   // Dec 15 · the founder: the outline stayed as an empty box while the sheet slid away
    if (i >= list.length - 1) { post({ type: 'haptic', n: 2 }); done(1); return; }
    i++; render();
  }
  // the tap step: the page stays covered; a tap inside the ring presses the real button, anything else does nothing
  var pressing = false;
  function catchTap(e) {
    if (!ov || !list[i].tap || pressing) return; var el = find(list[i].t); if (!el) return;
    var r = el.getBoundingClientRect(), x = e.clientX, y = e.clientY, p = 10;
    if (x < r.left - p || x > r.right + p || y < r.top - p || y > r.bottom + p) return;
    pressing = true; post({ type: 'haptic', n: 1 }); el.click();
    var tries = 0; (function wait() { if (!ov) return; if (find('.kzlm') || tries++ > 25) { setTimeout(function () { pressing = false; if (ov) { i++; render(); } }, 380); } else setTimeout(wait, 80); })();
  }
  function done(how) {
    try { swapDemo(null); } catch (e) {} try { k66Demo(null); } catch (e) {}
    try { if (K.get('tourdone', null) == null) K.set('tourdone', how || 1); K.set('tourstage', null); K.track && K.track('kz_tour_' + (how || 'done'), { step: i }); } catch (e) {}
    setTimeout(function () { try { window.dispatchEvent(new Event('pageshow')); } catch (e) {} }, 700);   // the daily quote can come up now
    removeEventListener('resize', place); removeEventListener('scroll', place, true); removeEventListener('kztabframes', place);
    closeSheet(); showTabs(false); post({ type: 'tour', on: false });
    if (!ov) return; var o = ov; ov = null; o.classList.remove('on'); setTimeout(function () { o.remove(); }, 320);
  }
  function start() {
    css();
    if (native()) post({ type: 'tabFrames' });
    ov = document.createElement('div'); ov.className = 'kztour'; ov.setAttribute('role', 'group'); ov.setAttribute('aria-label', 'Quick tour');   // not a dialog: dialogs hide the tab bar, and the tour points at it
    ov.innerHTML = '<div class="kztour-catch"></div><div class="kztour-hole none"></div><div class="kztour-card mid"></div>';
    hole = ov.querySelector('.kztour-hole'); card = ov.querySelector('.kztour-card');
    document.body.appendChild(ov); showTabs(true); i = 0;
    post({ type: 'tour', on: true });   /* Polish · the app doesn't rebuild the screen on view while the tour runs */
    try { if (!K.get('tourstage', null)) ['plan', 'tim', 'rem', 'bio', 'jour', 'feed'].forEach(function (k) { localStorage.removeItem('kz_tppast_' + k); }); } catch (e) {}   // Dec 13: a fresh tour starts with no steps marked as passed
    try { var st0 = K.get('tourstage', null); K.set('tourstarted', 1); if (st0 === 'back') { i = list.length - 1; } else if (/^today:\d+$/.test(st0 || '')) { i = Math.min(list.length - 1, +st0.split(':')[1]); } else if (st0) { parked = true; card.classList.add('swap'); } } catch (e) {}
    render(true);
    requestAnimationFrame(function () { ov.classList.add('on'); });
    /* Polish · a quick double tap on Next moved two steps (2 to 4). A second Next or Back while the card is still changing
       (450 ms) is ignored. */
    var lastTap = 0;
    card.addEventListener('click', function (e) {
      if (e.target.closest('.kztour-skip')) { done('skip'); return; }
      var nb = e.target.closest('.kztour-back, .kztour-next'); if (!nb) return;
      if (Date.now() - lastTap < 450) return; lastTap = Date.now();
      if (nb.classList.contains('kztour-back')) back(); else next();
    });
    /* Polish · the tour was skipped or ended on another screen: the app says so at once, and Today, hidden behind it, drops
       its dim right away. It used to keep it until you came back, then fade it out in front of you. */
    window.KZtourEnd = function () { if (!ov) return; if (document.hidden || window.__kzIsActive && !window.__kzIsActive()) { var o = ov; done(K.get('tourdone', null) || 'skip'); o.remove(); } else resume(); };
    ov.querySelector('.kztour-catch').addEventListener('click', catchTap);
    addEventListener('resize', place); addEventListener('scroll', place, true); addEventListener('kztabframes', place);
    addEventListener('pageshow', resume); addEventListener('focus', resume); document.addEventListener('visibilitychange', function () { if (!document.hidden) resume(); });
    addEventListener('kztourarrive', resume);   /* Polish · the app hands Today its step (the last card, or a step Back returns to) */
    var tick = setInterval(function () { if (!ov) clearInterval(tick); else { resume(); if (!ov) return; if (native() && list[i].tab && !tabRect(list[i].tab)) post({ type: 'tabFrames' }); place(); } }, 400);
    try { K.track && K.track('kz_tour_start'); } catch (e) {}
  }
  window.KZtour = function () { K = K || window.KZ; if (!ov && K) start(); };
  function wait() {
    K = window.KZ; if (!K || !K.get) { setTimeout(wait, 400); return; }
    if (K.get('tourdone', null) != null) return;
    if (!ov && K.get('tourstarted', null) && K.get('tourstage', null) == null) { K.set('tourdone', 'left'); return; }   // Dec 10 b: a tour already ran (or was left halfway): never start it over
    // Dec 15 · the founder: after setup, Today sat bright for two seconds before the tour dimmed it. It dims at once now and the
    // tour checks four times as often.
    if (K.get('welcomed', null) && !K.get('tourstarted', null) && window.__kzPreDim) window.__kzPreDim();
    if (!K.get('welcomed', null) || busy() || !find('.kze, .kz-hadd')) {   // Dec 10: no 66 card when setup was skipped; the plus button means Today is drawn
     clearTimeout(timer); timer = setTimeout(wait, 350); return; }
    setTimeout(function () { if (K.get('tourdone', null) == null && !busy() && !ov) start(); else wait(); }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzhdr-1209 ==== */ ;try{(function(){
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var st = document.createElement('style'); st.id = 'kzhdr-css';
  st.textContent = 'html body' + Q + ' .kzt-fold-t, html body' + Q + ' .kz-tsec-h h2, html body' + Q + ' .kztn-sec > h2{font-size:16px!important;line-height:1.25!important;font-weight:700!important;letter-spacing:-.01em!important}' +
    'html body' + Q + ' .kzt-fold{min-height:0!important;padding-top:6px!important;padding-bottom:6px!important}';
  (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzemini-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: once today's Kaizen 66 is checked off, the card folds down to one row (name, 1/66, a check to undo).
     The arrow opens it back up for the rest of the day; the top of the open card folds it again. */
  if (window.__kzemini) return; window.__kzemini = 1;
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzemini-css';
  st.textContent =
    S + '.kze.mini > :not(.kze-mini):not(.kze-fold){display:none!important}' +
    S + '.kze .kze-mini{display:none}' +
    S + '.kze.mini{padding-top:14px!important;padding-bottom:14px!important}' +
    S + '.kze.mini .kze-mini{display:flex!important;align-items:center;gap:12px}' +
    '@keyframes kzemIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}' +
    S + '.kze-mini .kze-mck{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:34px;height:34px;border-radius:17px;border:0;padding:0;background:#EBC055;color:#000;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    S + '.kze-mini .kze-mck svg{width:18px;height:18px}' +
    S + '.kze-mini .kze-mck:active{transform:scale(.92)}' +
    S + '.kze-mini .kze-mt{flex:1;min-width:0}' +
    S + '.kze-mini .kze-mk{font:600 12px/1.2 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:#EBC055;margin:0 0 2px}' +
    S + '.kze-mini .kze-mn{font:700 17px/1.25 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    S + '.kze-mini .kze-mx{font:800 24px/1 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:#fff;letter-spacing:-.02em;white-space:nowrap}' +
    S + '.kze-mini .kze-mx small{font-size:14px;font-weight:700;color:rgba(235,235,245,.45);margin-left:1px}' +
    S + '.kze-mini .kze-mo{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:34px;height:34px;border-radius:17px;border:0;padding:0;background:rgba(255,255,255,.08);color:rgba(235,235,245,.75);display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    S + '.kze-mini .kze-mo svg{width:16px;height:16px}' +
    S + '.kze .kze-fold{-webkit-appearance:none;appearance:none;position:absolute;right:14px;top:14px;width:34px;height:34px;border-radius:17px;border:0;padding:0;background:rgba(255,255,255,.08);color:rgba(235,235,245,.75);display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:3;transition:background .2s}' +
    S + '.kze .kze-fold svg{width:16px;height:16px;transition:transform .42s cubic-bezier(.32,.72,0,1);transform:rotate(180deg)}' +
    S + '.kze.mini .kze-fold svg{transform:rotate(0deg)}' +
    S + '.kze .kze-fold:active{background:rgba(255,255,255,.14)}' +
    S + '.kze-mini .kze-mo{display:none!important}' +
    S + '.kze.has-fold:not(.mini) .kze-num{margin-right:46px!important}' +
    S + '.kze.mini .kze-mini{padding-right:44px}' +
    S + '.kze.mini > .kze-fold{display:flex!important}' +
    S + '.kze{position:relative}' +
    // Dec 9 · the founder: no words under the check-in button ("First week at day 7 · 6 to go  65 to the summit")
    S + '.kze > .kze-meta{display:none!important}' +
    S + '.kze .kze-why{margin-top:3px;font:500 13.5px/1.3 -apple-system,BlinkMacSystemFont,system-ui,sans-serif;color:rgba(235,235,245,.6)}';
  (document.head || document.documentElement).appendChild(st);

  var CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5l6 6 6-6"/></svg>';
  var UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14.5l6-6 6 6"/></svg>';
  function K() { return window.KZ; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function opened() { try { return K() && K().get('k66open', null) === today(); } catch (e) { return false; } }
  function setOpen(v) { try { K().set('k66open', v ? today() : null); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function blocked() { return document.querySelector('.kze-mom, .kz-p3, .kzsu-over, .kztour'); }
  var pending = 0, justChecked = 0;

  // Dec 9 · the founder: smoother open and close. What's showing fades out, the card eases to its new height,
  // then the new rows fade up one after another.
  var morphing = false;
  function shown(card) { return [].filter.call(card.children, function (k) { return k.getClientRects().length && getComputedStyle(k).display !== 'none'; }); }
  function resize(card, change) {
    if (!card.animate || matchMedia('(prefers-reduced-motion: reduce)').matches || morphing) { change(); return; }
    morphing = true;
    var h0 = card.offsetHeight; change(); var h1 = card.offsetHeight;
    card.style.overflow = 'hidden';
    var E = 'cubic-bezier(.32,.72,0,1)', D = 420;
    shown(card).forEach(function (k) { if (!k.classList.contains('kze-fold')) k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 80, easing: 'ease-out', fill: 'backwards' }); });
    var a = card.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: D, easing: E });
    var end = function () { card.style.overflow = ''; morphing = false; };
    a.onfinish = a.oncancel = end; setTimeout(function () { if (morphing) end(); }, D + 300);
  }
  function sync() {
    var card = document.querySelector('.kze:not(.kzt66d)'); if (!card) return;
    var m = card.__m, done = !!(m && m.kind === 'run' && m.done);
    // the folded row
    var mini = card.querySelector(':scope > .kze-mini');
    if (done) {
      var sig = m.name + '|' + m.day;
      if (!mini) { mini = document.createElement('div'); mini.className = 'kze-mini'; card.appendChild(mini); }
      if (mini.__sig !== sig) {
        mini.__sig = sig;
        mini.innerHTML = '<button type="button" class="kze-mck" aria-label="Day ' + m.day + ' done. Tap to undo.">' + CK + '</button>' +
          '<div class="kze-mt"><div class="kze-mn">' + esc(m.name) + '</div><div class="kze-mk">Day ' + m.day + '</div></div>' +
          '<div class="kze-mx">' + m.day + '<small>/66</small></div>' +
          '<button type="button" class="kze-mo" aria-label="Open Kaizen 66">' + DOWN + '</button>';
      }
      var fold = card.querySelector(':scope > .kze-fold');
      if (!fold) { fold = document.createElement('button'); fold.type = 'button'; fold.className = 'kze-fold'; fold.setAttribute('aria-label', 'Open or fold Kaizen 66'); fold.innerHTML = DOWN; card.appendChild(fold); }
      card.classList.add('has-fold');
    } else {
      if (mini) mini.remove(); var f0 = card.querySelector(':scope > .kze-fold'); if (f0) f0.remove(); card.classList.remove('has-fold');
    }
    // Dec 9 · the founder: one line under the name for the first week, so new people know what the 66 means
    var why = card.querySelector('.kze-top .kze-why'), hab = card.querySelector('.kze-top .kze-hab');
    var showWhy = false;   // Dec 21 · the founder: the app no longer says 66 days makes a habit
    if (showWhy && hab && !why) { why = document.createElement('div'); why.className = 'kze-why'; why.textContent = 'Check it off each day and your tree grows.'; hab.parentNode.insertBefore(why, hab.nextSibling); }
    else if (!showWhy && why) why.remove();
    if (!m) return;
    var want = done && !opened();
    var has = card.classList.contains('mini');
    if (want && !has) {
      // right after a check-in, let the climb and any celebration play first
      if (card.__wet) return;   // Dec 21: let the rain and the growing finish
      if (justChecked && Date.now() - justChecked < 1500) { clearTimeout(pending); pending = setTimeout(sync, 1550 - (Date.now() - justChecked)); return; }
      if (blocked()) { clearTimeout(pending); pending = setTimeout(sync, 700); return; }
      var animate = !!justChecked; justChecked = 0;
      if (animate) resize(card, function () { card.classList.add('mini'); }); else card.classList.add('mini');
    } else if (!want && has) card.classList.remove('mini');
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t.closest) return;
    var card = t.closest('.kze'); if (!card) return;
    if (t.closest('.kze-mck')) { e.preventDefault(); e.stopPropagation(); var b = card.querySelector('[data-kze="check"]'); setOpen(false); card.classList.remove('mini'); if (b) b.click(); return; }
    if (morphing && (t.closest('.kze-mo') || t.closest('.kze-fold'))) { e.preventDefault(); e.stopPropagation(); return; }
    if (t.closest('.kze-mo')) { e.preventDefault(); e.stopPropagation(); setOpen(true); resize(card, function () { card.classList.remove('mini'); }); try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tick' }); } catch (x) {} return; }
    if (t.closest('.kze-fold')) { e.preventDefault(); e.stopPropagation(); var toMini = !card.classList.contains('mini'); setOpen(!toMini); resize(card, function () { card.classList.toggle('mini', toMini); }); try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'tick' }); } catch (x) {} return; }
    var go = t.closest('[data-kze="check"]'); if (go && card.__m && !card.__m.done) { justChecked = Date.now(); setOpen(false); }
  }, true);
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  function start() {
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && (t.classList.contains('kze') || (t.closest && t.closest('.kze')) || [].some.call(ms[i].addedNodes, function (x) { return x.nodeType === 1 && x.classList && x.classList.contains('kze'); }))) { soon(); return; } } }).observe(main, { childList: true, subtree: true });
    ['kz:step', 'kz:changed', 'kz:k66', 'focus', 'pageshow', 'kzoak:grown'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    sync(); setTimeout(sync, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzems-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder picked "Next milestone line": when the Kaizen 66 goal has milestones, the card shows the next one
     (number, name, due date, n of m). Tap it to open the goal and its full breakdown. */
  if (window.__kzems) return; window.__kzems = 1;
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ', F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var st = document.createElement('style'); st.id = 'kzems-css';
  st.textContent =
    // Dec 11 · the founder: the milestone line was a busy card inside the card. Now one quiet line: a dot per milestone (done ones
    // orange), then "Next: name" and when it's due. Floating on the card, no box.
    S + '.kze .kzems{display:flex;align-items:center;gap:10px;margin:12px 0 2px;padding:2px 0;text-decoration:none;color:inherit;-webkit-tap-highlight-color:transparent}' +
    S + '.kze .kzems:active{opacity:.6}' +
    S + '.kze .kzems-d{display:flex;gap:4px;flex:none}.kze .kzems-d i{width:7px;height:7px;border-radius:50%;background:#3A3A3C}.kze .kzems-d i.on{background:#EBC055}.kze .kzems-d i.nx{background:none;box-shadow:inset 0 0 0 1.5px #fff}' +
    S + '.kze .kzems-t{flex:1;min-width:0;font:500 14px/1.3 ' + F + ';color:rgba(235,235,245,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    S + '.kze .kzems-t b{color:#fff;font-weight:600}' +
    S + '.kze .kzems-c{flex:none;font:600 16px/1 ' + F + ';color:rgba(235,235,245,.35)}';
  (document.head || document.documentElement).appendChild(st);
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sync() {
    var K = window.KZ, card = document.querySelector('.kze:not(.kzt66d)'); if (!K || !card) return;
    var m = card.__m, row = card.querySelector(':scope > .kzems');
    var g = null; try { g = m && m.goal && K.goals().filter(function (x) { return x.id === m.goal; })[0]; } catch (e) {}
    var ms = g && Array.isArray(g.ms) ? g.ms : [];
    if (!ms.length || !m || m.kind === 'none') { if (row) row.remove(); return; }
    var done = ms.filter(function (x) { return x.d; }).length, nextI = -1;
    for (var i = 0; i < ms.length; i++) if (!ms[i].d) { nextI = i; break; }
    var all = nextI < 0, nx = all ? null : ms[nextI];
    var when = ''; try { when = nx && nx.by ? (K.bd && K.bd.fmtYM ? K.bd.fmtYM(nx.by) : nx.by) : ''; } catch (e) { when = nx.by || ''; }
    var dots = ms.slice(0, 8).map(function (x, k) { return '<i class="' + (x.d ? 'on' : k === nextI ? 'nx' : '') + '"></i>'; }).join('');
    var html = '<span class="kzems-d">' + dots + '</span>' +
      '<span class="kzems-t">' + (all ? '<b>All ' + ms.length + ' milestones done</b>' : 'Next: <b>' + esc(nx.t || 'Milestone ' + (nextI + 1)) + '</b>' + (when ? ' · by ' + esc(when) : '')) + '</span>' +
      '<span class="kzems-c">›</span>';
    if (!row) { row = document.createElement('a'); row.className = 'kzems'; }
    var href = '/pages/goal?id=' + encodeURIComponent(g.id);
    if (row.getAttribute('href') !== href) row.setAttribute('href', href);
    if (row.__h !== html) { row.__h = html; row.innerHTML = html; row.setAttribute('aria-label', (all ? 'All milestones done' : 'Next milestone: ' + (nx.t || '') + (when ? ', by ' + when : '')) + '. ' + done + ' of ' + ms.length + '. Open the goal.'); }
    var vis = card.querySelector(':scope > .kze-gax'), anchor = vis ? vis.nextElementSibling : null;   // Dec 11: under the 66 squares
    if (vis && row.previousElementSibling !== vis) card.insertBefore(row, anchor === row ? row.nextSibling : anchor);
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  function start() {
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 3) t = t.parentNode; if (t && t.closest && t.closest('.kzems')) continue; if (t && (t.classList && t.classList.contains('kze') || (t.closest && t.closest('.kze')) || [].some.call(ms[i].addedNodes, function (x) { return x.nodeType === 1 && x.classList && x.classList.contains('kze'); }))) { soon(); return; } } }).observe(main, { childList: true, subtree: true });
    ['kz:changed', 'kz:goals', 'kz:sync', 'kz:k66', 'pageshow', 'focus'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    sync(); setTimeout(sync, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzempty-1209 ==== */ ;try{(function(){
  /* Dec 9 · the founder: with no habits or goals yet, Today shows a glass card that says to add one. */
  if (window.__kzempty) return; window.__kzempty = 1;
  var F = '-apple-system,BlinkMacSystemFont,system-ui,sans-serif';
  var Q = ''; Q += ':not(' + Array(621).join('#Q') + ')';   /* Dec 11 · same priority as 620 separate :not(#Q), checked in one step */
  var S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzempty-css';
  st.textContent =
    S + '.kzem{position:relative;margin:4px 0 22px;padding:22px 20px 20px;border-radius:24px;overflow:hidden;text-align:center;' +
      'background:linear-gradient(160deg,rgba(235,192,85,.16),rgba(255,255,255,.04) 55%);-webkit-backdrop-filter:blur(24px) saturate(1.6);backdrop-filter:blur(24px) saturate(1.6);' +
      'border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 12px 36px rgba(0,0,0,.35);animation:kzemIn .45s cubic-bezier(.22,1,.36,1) both}' +
    '@keyframes kzemIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    S + '.kzem-ic{width:52px;height:52px;margin:0 auto 12px;border-radius:16px;display:flex;align-items:center;justify-content:center;background:rgba(235,192,85,.18);color:#EBC055}' +
    S + '.kzem-ic svg{width:26px;height:26px}' +
    S + '.kzem h3{margin:0;font:800 21px/1.2 ' + F + ';letter-spacing:-.01em;color:#fff}' +
    S + '.kzem p{margin:6px auto 0;max-width:280px;font:400 15px/1.4 ' + F + ';color:rgba(235,235,245,.7)}' +
    S + '.kzem button{-webkit-appearance:none;appearance:none;margin-top:16px;border:0;border-radius:999px;padding:13px 22px;background:#EBC055;color:#000;font:700 16px/1 ' + F + ';cursor:pointer}' +
    S + '.kzem button:active{transform:scale(.97)}' +
    '@media (prefers-reduced-motion:reduce){' + S + '.kzem{animation:none}}';
  (document.head || document.documentElement).appendChild(st);
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.8 6.7 19.6l1.1-6L3.4 9.4l6-.8z"/></svg>';
  function sync() {
    var K = window.KZ, host = document.getElementById('kzt2'); if (!K || !host || !host.parentNode) return;
    var gs = []; try { gs = K.goals() || []; } catch (e) {}
    var card = document.querySelector('.kzem');
    // Dec 12 · the founder: this card was see-through and left a big empty gap at the top of Today. Next up already says
    // "Nothing planned yet · Tap + to add a habit, a goal or a to-do", so it isn't shown any more.
    if (card) card.remove(); return;
    if (gs.length) { if (card) card.remove(); return; }
    if (!card) {
      card = document.createElement('section'); card.className = 'kzem'; card.setAttribute('aria-label', 'Get started');
      card.innerHTML = '<div class="kzem-ic">' + ICON + '</div><h3>Start with one thing</h3><p>Add a habit or a goal and it shows up here every day.</p><button type="button">Add a habit or goal</button>';
      card.querySelector('button').addEventListener('click', function () { var a = document.querySelector('.kz-hadd'); if (a) a.click(); });
    }
    if (card.nextElementSibling !== host) host.parentNode.insertBefore(card, host);
  }
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  function start() {
    if (!window.KZ) { setTimeout(start, 300); return; }
    ['kz:goals', 'kz:changed', 'kz:sync', 'pageshow', 'focus'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.closest && t.closest('.kzem')) continue; soon(); return; } }).observe(document.getElementById('kz-main') || document.body, { childList: true });
    sync(); setTimeout(sync, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzk66blk-1211 ==== */ ;try{(function(){
  /* Dec 11 · the founder: the 66 Day Challenge is a block like To-dos: a plain "66 Day Challenge" header (hold it to drag, tap to fold)
     with the climb card under it. Habits keeps its own header. */
  if (window.__kzk66blk) return; window.__kzk66blk = 1;
  var Q = ''; Q += ':not(' + Array(321).join('#Q') + ')';   /* Dec 11 · same priority as 320 separate :not(#Q), checked in one step */
  var S = 'html body #kzt2' + Q + ' .kzt-sec[data-sec="k66"]', H = 'html body #kzt2' + Q + ' .kzt-sec[data-sec="hab"]';
  var css = [
    S + '{display:block!important;background:none!important;background-image:none!important;border:0!important;box-shadow:none!important;padding:0!important}',
    S + '::before,' + S + '::after{display:none!important;content:none!important}',
    S + ' > h2 .kzt-fold-t{font-size:inherit!important;color:inherit!important;-webkit-text-fill-color:currentColor!important}',
    S + ' > h2 .kzt-fold-t::after{content:none!important;display:none!important}',
    S + ' > h2,' + S + ' > h2 *{text-transform:none!important;letter-spacing:normal!important}',
    S + ' > h2{margin:0 0 10px!important;padding:0!important}',
    S + ' > h2 .kzt-fold-t{font:700 16px/1.2 var(--kz-sans,-apple-system,system-ui,sans-serif)!important;color:rgba(235,235,245,.6)!important;-webkit-text-fill-color:rgba(235,235,245,.6)!important}',
    S + ' > .kze .kze-k{display:none!important}',
    S + '{margin-bottom:22px!important}',
    S + ' > ul{display:none!important}',
    S + ' > .kze{margin:0!important}',
    S + '.is-shut > .kze{display:none!important}',
    H + '{margin-top:0!important}',
    H + ' > h2{display:flex!important}',
    H + ' > ul{border-radius:18px!important}',
    /* Dec 11 · the founder: section headers (66 Day Challenge, Habits, Goals, To-dos, Quit, Done) a step quieter */
    'html body #kzt2' + Q + ' .kzt-sec > h2 .kzt-fold-t,html body #kzt2' + Q + ' .kzt-done h2 .kzt-fold-t,html body' + Q + ' .kztn-sec > h2{color:rgba(235,235,245,.6)!important;-webkit-text-fill-color:rgba(235,235,245,.6)!important}',
    /* Dec 11 · the founder: no "Welcome back. Glad you're here." line */
    'html body' + Q + ' .kz-wb,html body' + Q + ' #kz-week-s1{display:none!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzk66blk-1211'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzopen66-1211 ==== */ ;try{(function(){
  /* Dec 11 · the founder: Feed's "Start my climb" / "Start today" brings you here. Feed leaves a note (kz_open66, a few seconds old
     at most): with a habit picked, its 66 Day Challenge starts right away; without one, the 66 picker opens. */
  if (window.__kzopen66) return; window.__kzopen66 = 1;
  function run(tries) {
    var raw = null; try { raw = localStorage.getItem('kz_open66'); } catch (e) {}
    if (!raw) return;
    var K = window.KZ; if (!K || !K.k66 || !K.goals) { if ((tries || 0) < 20) setTimeout(function () { run((tries || 0) + 1); }, 150); return; }
    var o = null; try { o = JSON.parse(raw); } catch (e) {}
    try { localStorage.removeItem('kz_open66'); } catch (e) {}
    if (!o || !(Date.now() - (o.at || 0) < 30000)) return;
    var st = null; try { st = K.k66.state(); } catch (e) {}
    if (st && st.run) return;   // one at a time: already climbing
    var g = o.pick && (K.goals() || []).filter(function (x) { return x.id === o.pick; })[0];
    if (g && (g.quit || g.kind === 'quit' || g.kind === 'daily')) {
      K.k66.start(g.id);
      try { document.dispatchEvent(new CustomEvent('kz:changed')); } catch (e) {}
      setTimeout(function () { var c = document.querySelector('#kzt2 .kzt-sec[data-sec="k66"]'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 350);
      return;
    }
    var t = document.createElement('button'); t.type = 'button'; t.setAttribute('data-k66-open', ''); t.hidden = true; document.body.appendChild(t); t.click(); t.remove();
  }
  ['kzfront', 'kzactive', 'pageshow', 'focus'].forEach(function (ev) { window.addEventListener(ev, function () { setTimeout(run, 60); }); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 300); }); else setTimeout(run, 300);
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzk66ck-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: the check-off circle sits left of the name, like every other row. No "0 / 66" (the squares already say
     Day 1), no big "Check off today" button at the bottom, and "Next checkpoint Day 7" is orange. Tapping the circle fills it
     right away, then the card folds to one row with the circle in the same spot. */
  if (window.__kzk66ck) return; window.__kzk66ck = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzk66ck-1212';
  st.textContent =
    S + '.kze .kze-num{display:none!important}' +
    S + '.kze > .kze-go[data-kze="check"]{display:none!important}' +
    S + '.kze .kze-mx{display:none!important}' +
    S + '.kze .kze-gax span b{color:#EBC055!important}' +
    S + '.kze .kze-top{justify-content:flex-start!important;align-items:center!important;gap:12px!important;padding-right:44px}' +
    S + '.kze .kze-top > div:not(.kze-num){flex:1;min-width:0}' +
    S + '.kze .kze-ock,' + S + '.kze-mini .kze-mck{-webkit-appearance:none;appearance:none;flex:0 0 auto;width:34px!important;height:34px!important;border-radius:30%!important;padding:0;margin:0;cursor:pointer;display:flex!important;align-items:center;justify-content:center;background:linear-gradient(160deg,rgba(255,255,255,.15),rgba(255,255,255,.03))!important;border:0!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.34),inset 0 1px 0 rgba(255,255,255,.22)!important;color:#000!important;transition:background .22s ease,box-shadow .22s ease,transform .12s ease}' +
    S + '.kze .kze-ock.on,' + S + '.kze-mini .kze-mck{background:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;background-image:linear-gradient(160deg,#FFFFFF,#EDEDF2 55%,#D9D9E0)!important;color:#111!important;border-color:rgba(255,255,255,.95)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.55),0 0 2px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.35)!important}' +
    S + '.kze .kze-ock:active,' + S + '.kze-mini .kze-mck:active{transform:scale(.9)}' +
'html body .kze-mini .kze-mck{width:26px!important;height:26px!important;margin:0 4px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,1),inset 0 -2px 3px rgba(0,0,0,.14),0 0 14px rgba(255,255,255,.55),0 0 2px rgba(255,255,255,.9),0 2px 6px rgba(0,0,0,.35)!important}' +
'html body .kze-mini .kze-mck svg{width:15px!important;height:15px!important}' +
'html body .kze-mini .kze-mk{margin:3px 0 0!important;font:600 13px/1.2 -apple-system,BlinkMacSystemFont,system-ui,sans-serif!important;color:#EBC055!important;letter-spacing:0!important;text-transform:none!important}' +
    S + '.kze .kze-ock svg,' + S + '.kze-mini .kze-mck svg{width:18px;height:18px;opacity:0;transition:opacity .15s}' +
    S + '.kze .kze-ock.on svg,' + S + '.kze-mini .kze-mck svg{opacity:1}' +
    S + '.kze .kze-ock.pop svg path{stroke-dasharray:24;stroke-dashoffset:24;animation:kzockDraw .32s .05s ease-out forwards}' +
    '@keyframes kzockDraw{to{stroke-dashoffset:0}}' +
    S + '.kze .kze-ock.pop{animation:kzsqSq .42s cubic-bezier(.3,1.4,.5,1)}' +   // Dec 12 · glass square squish

    '@keyframes kzockPop{0%{transform:scale(.82)}100%{transform:scale(1)}}';
  (document.head || document.documentElement).appendChild(st);
  var CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var tapAt = 0, want = null, K0 = function () { try { return KZ.key(KZ.today()); } catch (e) { return ''; } };
  function sync() {
    var card = document.querySelector('.kze:not(.kzt66d)'); if (!card) return;
    var top = card.querySelector(':scope > .kze-top'), m = card.__m;
    if (!top || !m || m.kind !== 'run') { var x = card.querySelector('.kze-ock'); if (x) x.remove(); return; }
    var c = top.querySelector(':scope > .kze-ock');
    if (!c) { c = document.createElement('button'); c.type = 'button'; c.className = 'kze-ock'; c.innerHTML = CK; top.insertBefore(c, top.firstChild); }
    if (want !== null && (!!m.done === want || Date.now() - tapAt > 3000)) want = null;   // the save caught up
    var on = want !== null ? want : !!m.done;
    c.classList.toggle('on', on);
    c.setAttribute('aria-label', on ? 'Day ' + m.day + ' done. Tap to undo.' : 'Check off today');
    var mk = card.querySelector('.kze-mini .kze-mk'); if (mk && m.day) { var t = 'Day ' + m.day + (window.KZFR && KZFR.ls && m.done && KZFR.ls.get('kzfr.posted', '') === K0() ? ' · On your Feed' : '');   /* Dec 14 · the founder: just the day, in yellow, under the name */ if (mk.textContent !== t) mk.textContent = t; }
  }
  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.kze .kze-ock'); if (!c) return;
    e.preventDefault(); e.stopPropagation();
    if (Date.now() - tapAt < 700 || want !== null) return;   // one tap at a time, and not while the last one is still saving
    var card = c.closest('.kze'), b = card && card.querySelector('[data-kze="check"]'); if (!b) return;
    tapAt = Date.now(); want = !(card.__m && card.__m.done);
    c.classList.toggle('on', want); c.classList.remove('pop'); if (want) { void c.offsetWidth; c.classList.add('pop'); }
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'haptic', n: 1 }); } catch (x) {}
    // let the circle draw first, then do the (slower) save
    requestAnimationFrame(function () { setTimeout(function () { b.click(); }, 0); });
  }, true);
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; sync(); }); }
  function start() {
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && (t.classList.contains('kze') || (t.closest && t.closest('.kze')))) { soon(); return; } if ([].some.call(ms[i].addedNodes, function (x) { return x.nodeType === 1 && x.classList && x.classList.contains('kze'); })) { soon(); return; } } }).observe(main, { childList: true, subtree: true });
    ['kz:step', 'kz:changed', 'kz:k66', 'pageshow', 'kzfr:posted'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kznext-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder picked "Next up" for Today: under the header, three quick buttons (Quick note, Quote, Question), then one
     big card with the next thing to do. Tap its circle to check it off and the card moves on to the next one. The full
     list stays below it, minus the row shown in the card. */
  if (window.__kznext) return; window.__kznext = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kznext-1212';
  st.textContent =
    S + '.kznx-q{display:flex;gap:8px;margin:4px 20px 12px}' +
    S + '.kznx-q button{flex:1;min-width:0;height:40px;border-radius:20px;border:1px solid rgba(255,255,255,.1);background:#141416;color:#fff;-webkit-text-fill-color:#fff;font:600 13px var(--kz-sans,-apple-system,system-ui,sans-serif);display:flex;align-items:center;justify-content:center;gap:6px;padding:0 8px;white-space:nowrap}' +
    S + '.kznx-q button:active{transform:scale(.96)}' +
    S + '.kznx-q svg{width:15px;height:15px;flex:none;fill:none;stroke:#EBC055;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}' +
    S + 'html body .kznx[hidden]{display:none!important}.kznx{margin:0 20px 14px;padding:16px 18px 18px;border-radius:22px;background:#141416;border:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;gap:12px}' +
    S + '.kznx[hidden]{display:none!important}' +
    S + '.kznx-h{display:flex;justify-content:space-between;align-items:center}' +
    S + '.kznx-h b{font:700 12px/1 var(--kz-sans,-apple-system,sans-serif);color:#EBC055;letter-spacing:.04em}' +
    S + '.kznx-h span{font:600 12px/1 var(--kz-sans,-apple-system,sans-serif);color:#8E8E93}' +
    S + '.kznx-m{display:flex;align-items:center;gap:14px;transition:opacity .18s,transform .18s}' +
    S + '.kznx-m.out{opacity:0;transform:translateY(-6px)}' +
    S + '.kznx-ck{-webkit-appearance:none;appearance:none;flex:none;width:44px;height:44px;border-radius:22px;padding:0;border:2.5px solid rgba(255,255,255,.9);background:transparent;color:#000;display:flex;align-items:center;justify-content:center;transition:background .2s,border-color .2s,transform .12s}' +
    S + '.kznx-ck:active{transform:scale(.9)}' +
    S + '.kznx-ck svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:0}' +
    S + '.kznx-ck.on{background:#EBC055;border-color:#EBC055}' + S + '.kznx-ck.on svg{opacity:1}' +
    S + '.kznx-t{all:unset;display:flex;flex-direction:column;gap:3px;min-width:0;flex:1;cursor:pointer}' +
    S + '.kznx-t b{font:700 21px/1.2 var(--kz-display,-apple-system,sans-serif);color:#fff;letter-spacing:-.01em;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}' +
    S + '.kznx-t em{font:400 14px/1.3 var(--kz-sans,-apple-system,sans-serif);font-style:normal;color:#AEAEB2}' +
    S + '.kznx-done b{font:700 19px/1.25 var(--kz-display,-apple-system,sans-serif);color:#fff}' + S + '.kznx-done em{display:block;margin-top:3px;font:400 14px/1.3 var(--kz-sans,-apple-system,sans-serif);font-style:normal;color:#AEAEB2}' +
    S + '#kzt2 .kzt-row.kznx-hid{display:none!important}';
  (document.head || document.documentElement).appendChild(st);
  var CK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var I = {
    // Dec 12 · the founder: Quick note is a microphone with a pencil through it; Journal is the same notebook as on Me's Dashboard
    n: '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:19px;height:19px"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3.5M9 21.5h6"/><path d="M20.3 4.2l-1-1a1.2 1.2 0 00-1.7 0L5 15.8 4 20l4.2-1L20.8 6.4a1.2 1.2 0 000-1.7z" style="stroke:#141416;stroke-width:4.2"/><path d="M20.3 4.2l-1-1a1.2 1.2 0 00-1.7 0L5 15.8 4 20l4.2-1L20.8 6.4a1.2 1.2 0 000-1.7zM16.6 4.9l2.5 2.5" style="stroke:#fff;stroke-width:1.7"/></svg>',
    q: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h4v4c0 3-2 5-4 6M14 7h4v4c0 3-2 5-4 6"/></svg>',
    a: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .6-1.5 1.2-1.5 2.3M12 17h.01"/></svg>',
    j: '<svg viewBox="0 0 32 32" aria-hidden="true" style="width:20px;height:20px;overflow:visible"><defs><linearGradient id="kznxjc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2F2F5"/><stop offset="1" stop-color="#8E8E96"/></linearGradient><linearGradient id="kznxjp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#BDBDC4"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient></defs><rect x="8.5" y="4.2" width="18.5" height="24" rx="2.6" style="fill:url(#kznxjp);stroke:none"/><path d="M25.2 6.5v19.5M26.3 7.5v17.5" style="stroke:#9A9AA0;stroke-width:.5;fill:none"/><rect x="5.5" y="3" width="19.5" height="25.5" rx="3" style="fill:url(#kznxjc);stroke:none"/><rect x="5.5" y="3" width="4.6" height="25.5" rx="2.2" style="fill:#5E5E66;stroke:none"/><rect x="9.6" y="3" width=".7" height="25.5" style="fill:#3E3E44;stroke:none"/><rect x="20.2" y="3" width="2.3" height="25.5" style="fill:#4A4A52;stroke:none"/><rect x="13" y="9" width="6" height="1.7" rx=".85" style="fill:#76767E;stroke:none"/><rect x="13" y="12.6" width="4.2" height="1.7" rx=".85" style="fill:#8E8E96;stroke:none"/></svg>'
  };
  var KIND = { hab: 'Habit', goal: 'Goal', todo: 'To-do', quit: 'Quit', k66: 'Habit' };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function K() { return window.KZ; }
  var shownId = null, busyUntil = 0;
  function rows() { var r = document.getElementById('kzt2'); return r ? [].slice.call(r.querySelectorAll('.kzt-row')) : []; }
  function ck(row) { return row.querySelector('.kzt-ck, .kz-tcheck'); }
  function k66Goal() { var c = document.querySelector('.kze:not(.kzt66d)'); return c && c.__m && c.__m.kind === 'run' ? c.__m.goal : null; }
  function pick() {
    var skip = k66Goal(), all = rows(), open = all.filter(function (r) { var c = ck(r); return c && c.getAttribute('aria-pressed') === 'false' && c.getAttribute('data-id') !== skip; });
    return { next: open[0] || null, done: all.filter(function (r) { var c = ck(r); return c && c.getAttribute('aria-pressed') === 'true'; }).length, total: all.length };
  }
  function ensure() {
    var t2 = document.getElementById('kzt2'); if (!t2) return null;
    var main = t2.parentNode, q = main.querySelector(':scope > .kznx-q'), card = main.querySelector(':scope > .kznx');
    var anchor = main.querySelector(':scope > .kze') || t2;
    if (!q) {
      q = document.createElement('div'); q.className = 'kznx-q';
      // Dec 12 b · the founder: two buttons, Quick note and Journal (the quote and the question stay on the Kaizen mark)
      q.innerHTML = '<button type="button" data-nx="n">' + I.n + 'Quick note</button><button type="button" data-nx="j">' + I.j + 'Journal</button>';
    }
    if (!card) { card = document.createElement('section'); card.className = 'kznx'; card.setAttribute('aria-label', 'Next up'); }
    if (q.nextElementSibling !== card || card.nextElementSibling !== anchor) { main.insertBefore(q, anchor); main.insertBefore(card, anchor); }
    return card;
  }
  function paint(force) {
    if (Date.now() < busyUntil && !force) return;
    var card = ensure(); if (!card) return;
    var p = pick(), row = p.next, id = row ? ck(row).getAttribute('data-id') + '|' + (row.getAttribute('data-k') || '') : 'none';
    rows().forEach(function (r) { if (r.classList.contains('kznx-hid')) r.classList.remove('kznx-hid'); });   // Dec 13: no Next up card, so every row stays in its list
    // a section left with nothing visible hides its heading too
    [].forEach.call(document.querySelectorAll('#kzt2 .kzt-sec'), function (s) { var vis = [].some.call(s.querySelectorAll('.kzt-row'), function (r) { return !r.classList.contains('kznx-hid'); }) || s.querySelector('.kzt-add'); s.style.display = vis ? '' : 'none'; });
    var head = '<div class="kznx-h"><b>NEXT UP</b><span>' + p.done + ' of ' + p.total + ' done today</span></div>';
    var sig = id + '|' + p.done + '|' + p.total;
    // Dec 12 · the founder: once everything is done the Next up card goes away (no "All done for today" card)
    var allDone = !row && p.total > 0;
    card.classList.toggle('k66', !!row && /^k66:/.test(row.getAttribute('data-k') || ''));   // the 66 check-off stays orange
    if (!card.hidden) card.hidden = true;   // Dec 13 · the founder: take away Next up (was: hidden once everything is done)
    return;
    if (card.__sig === sig) return; var changed = card.__id !== id; card.__sig = sig; card.__id = id;
    if (!row) {
      card.innerHTML = head + '<div class="kznx-done"><b>' + (p.total ? 'All done for today' : 'Nothing planned yet') + '</b><em>' + (p.total ? 'Nice work. Anything else can wait for tomorrow.' : 'Tap + to add a habit, a goal or a to-do.') + '</em></div>';
      return;
    }
    var name = (row.querySelector('.kzgb-n') || row.querySelector('.kzt-tx b') || row.querySelector('b') || row).textContent.trim();
    var sec = row.closest('.kzt-sec'), kind = KIND[sec && sec.getAttribute('data-sec')] || '';
    var sub = row.querySelector('.kzgb-ctx') || row.querySelector('.kzt-tx small, .kzt-tx em, .kzt-sub, .kzt-body small'); sub = sub ? sub.textContent.trim() : '';
    if (row.classList.contains('kzgb-on')) kind = 'Milestone';
    var link = row.querySelector('a.kzt-tx');
    card.innerHTML = head + '<div class="kznx-m' + (changed && card.__was ? ' out' : '') + '"><button type="button" class="kznx-ck" aria-label="Check off ' + esc(name) + '">' + CK + '</button>' +
      '<button type="button" class="kznx-t"' + (link ? ' data-nx-href="' + esc(link.getAttribute('href')) + '"' : '') + '><b>' + esc(name) + '</b><em>' + esc(sub ? kind + ' · ' + sub : kind) + '</em></button></div>';
    card.__was = 1; shownId = ck(row).getAttribute('data-id');
    var m = card.querySelector('.kznx-m'); if (m.classList.contains('out')) requestAnimationFrame(function () { requestAnimationFrame(function () { m.classList.remove('out'); }); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.kznx-q [data-nx], .kznx .kznx-ck, .kznx .kznx-t'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var k = K(), w = t.getAttribute('data-nx');
    if (w === 'n') { if (window.KZvoiceNote) window.KZvoiceNote(); else if (k && k.openNote) k.openNote(); return; }
    if (w === 'q') { if (k && k.openQuoteCard) k.openQuoteCard(); return; }
    if (w === 'a') { if (k && k.openQuestion) k.openQuestion(); return; }
    if (w === 'j') { var ja = document.createElement('a'); ja.href = '/pages/journal'; ja.style.display = 'none'; document.body.appendChild(ja); ja.click(); setTimeout(function () { ja.remove(); }, 0); return; }
    if (t.classList.contains('kznx-t')) { var href = t.getAttribute('data-nx-href'); if (href) { var a = document.querySelector('#kzt2 a.kzt-tx[href="' + href.replace(/"/g, '\\"') + '"]'); if (a) a.click(); else location.href = href; } return; }
    // the circle: fill now, save next frame, then move on to the next thing
    if (Date.now() < busyUntil) return;
    var row = rows().filter(function (r) { var c = ck(r); return c && c.getAttribute('data-id') === shownId && c.getAttribute('aria-pressed') === 'false'; })[0]; if (!row) { paint(true); return; }
    busyUntil = Date.now() + 900; t.classList.add('on');
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'chk' }); } catch (x) {}
    requestAnimationFrame(function () { setTimeout(function () { ck(row).click(); }, 0); });
    setTimeout(function () { var m = document.querySelector('.kznx .kznx-m'); if (m) m.classList.add('out'); }, 520);
    setTimeout(function () { busyUntil = 0; paint(true); }, 720);
  }, true);
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(false); }); }
  function start() {
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && t.closest && t.closest('.kznx, .kznx-q')) continue; soon(); return; } }).observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    ['kz:step', 'kz:changed', 'kz:k66', 'pageshow'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    paint(true); setTimeout(soon, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzgoalb-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder picked "B" for goals with milestones on Today: the milestone you'd actually do gets the big name and
     the circle ("Market", "Milestone 4 · by Apr 30"); the goal's name sits small on top with a little bar per milestone.
     Tapping the circle checks off that milestone and the row moves on to the next one. When every milestone is done the
     row goes back to the normal goal row. */
  if (window.__kzgoalb) return; window.__kzgoalb = 1;
  var Q = ':not(' + Array(702).join('#Q') + ')', S = 'html body' + Q + ' #kzt2 .kzt-row.kzgb-on';
  var st = document.createElement('style'); st.id = 'kzgoalb-1212';
  st.textContent =
    S + ' .kzt-tx > b,' + S + ' .kzt-tx > small,' + S + ' .kzt-ms{display:none!important}' +
    S + ' .kzgb{display:flex;flex-direction:column;gap:4px;min-width:0}' +
    S + ' .kzgb-top{display:flex;align-items:center;gap:8px;min-width:0}' +
    S + ' .kzgb-g{font:600 12px/1.2 var(--kz-sans,-apple-system,sans-serif);color:#8E8E93;text-transform:uppercase;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    S + ' .kzgb-bars{display:flex;gap:3px;margin-left:auto;flex:none}' +
    S + ' .kzgb-bars i{display:block;width:16px;height:4px;border-radius:2px;background:#3A3A3C}' + S + ' .kzgb-bars i.on{background:#fff}' +
    S + ' .kzgb-c{font:600 12px/1 var(--kz-sans,-apple-system,sans-serif);color:#8E8E93;flex:none}' +
    S + ' .kzgb-n{font-size:17px;font-weight:600;color:#fff;line-height:1.25}' +
    S + ' .kzgb-s{font-size:13px;color:#8E8E93;line-height:1.25}' +
    S + ' .kzt-ck.kzgb-pop{background:#EBC055!important;box-shadow:none!important;transform:scale(.92);transition:transform .15s}' + S + ' .kzt-ck.kzgb-pop svg{opacity:1!important;stroke:#000!important}' +
    'html body' + Q + ' #kzt2 .kzt-row.kzgb-on.kzgb-out .kzgb{opacity:0;transform:translateY(-4px);transition:opacity .16s,transform .16s}';
  (document.head || document.documentElement).appendChild(st);
  function K() { return window.KZ; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function goal(id) { try { return (K().goals() || []).filter(function (g) { return g.id === id; })[0] || null; } catch (e) { return null; } }
  function info(id) {
    var k = K(), g = goal(id); if (!g || !k || !k.bd || !k.bd.isMs || !k.bd.isMs(g)) return null;
    var p = k.bd.prog(g); if (!p.next) return null;
    var ms = g.ms || [], idx = ms.indexOf(p.next);
    return { g: g, p: p, next: p.next, i: idx + 1, by: p.next.by ? k.bd.fmtYM(p.next.by) : '' };
  }
  function apply() {
    [].forEach.call(document.querySelectorAll('#kzt2 .kzt-row[data-k^="goal:"]'), function (row) {
      var ck = row.querySelector('.kzt-ck'), id = ck && ck.getAttribute('data-id'), x = id && ck.getAttribute('aria-pressed') === 'false' ? info(id) : null;
      var box = row.querySelector('.kzt-tx > .kzgb');
      if (!x) { if (box) box.remove(); row.classList.remove('kzgb-on'); return; }
      var bars = (x.g.ms || []).map(function (m) { return '<i' + (m.d ? ' class="on"' : '') + '></i>'; }).join('');
      var h = '<span class="kzgb-top"><span class="kzgb-g">' + esc(x.g.name) + '</span><span class="kzgb-bars">' + bars + '</span><span class="kzgb-c">' + x.p.n + '/' + x.p.t + '</span></span>' +
        '<span class="kzgb-n">' + esc(x.next.t) + '</span><span class="kzgb-s">Milestone ' + x.i + (x.by ? ' · by ' + esc(x.by) : '') + '</span>' +
        '<span class="kzgb-ctx" hidden>' + esc(x.g.name) + '</span>';
      var tx = row.querySelector('.kzt-tx'); if (!tx) return;
      if (!box) { box = document.createElement('span'); box.className = 'kzgb'; tx.appendChild(box); }
      if (box.__h !== h) { box.__h = h; box.innerHTML = h; }
      row.classList.add('kzgb-on');
      ck.setAttribute('aria-label', 'Done: ' + x.next.t + ' (' + x.g.name + ')');
    });
  }
  var busy = 0;
  // on window, so it runs before Today's own check-off (that one would check off the whole goal)
  window.addEventListener('click', function (e) {
    var ck = e.target.closest && e.target.closest('#kzt2 .kzt-row.kzgb-on .kzt-ck'); if (!ck) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (Date.now() < busy) return;
    var id = ck.getAttribute('data-id'), x = info(id); if (!x) return;
    busy = Date.now() + 800;
    var row = ck.closest('.kzt-row');
    ck.classList.add('kzgb-pop');
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'chk' }); } catch (er) {}
    setTimeout(function () { K().bd.toggle(id, x.next.id); }, 0);
    setTimeout(function () { row.classList.add('kzgb-out'); }, 380);
    setTimeout(function () { ck.classList.remove('kzgb-pop'); row.classList.remove('kzgb-out'); apply(); }, 560);
  }, true);
  var raf = 0; function soon() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(); }); }
  function start() {
    var main = document.getElementById('kz-main') || document.body;
    new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t.nodeType === 1 && t.closest && t.closest('.kzgb')) continue; soon(); return; } }).observe(main, { childList: true, subtree: true });
    ['kz:step', 'kz:changed', 'kz:goals', 'pageshow'].forEach(function (ev) { addEventListener(ev, soon); document.addEventListener(ev, soon); });
    apply(); setTimeout(apply, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzq2-1213 ==== */ ;try{(function(){
  // Dec 13 · the founder: the Quit card look (mockup). Green glass Clean, muted I slipped, 7-day strip.
  var Q = ':not(' + Array(641).join('#Q') + ')', R = 'html body #kzt2 li.kzq2' + Q, F = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var GR = 'linear-gradient(160deg,rgba(150,238,172,.96),rgba(52,199,89,.92) 50%,rgba(30,150,66,.86))';
  var css = [
    R + '{display:block!important;padding:16px 16px 16px!important;border-bottom:0!important}',
    R + ' .kzq2-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}',
    R + ' .kzq2-nm{display:flex;flex-direction:column;min-width:0;text-decoration:none}',
    R + ' .kzq2-nm b{font:600 19px/1.2 ' + F + ';color:#fff;-webkit-text-fill-color:#fff}',
    R + ' .kzq2-nm small{font:400 14px/1.3 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93;margin-top:3px}',
    R + ' .kzq2-n{display:flex;flex-direction:column;align-items:flex-end;flex:none}',
    R + ' .kzq2-n b{font:700 28px/1 ' + F + ';color:#fff;-webkit-text-fill-color:#fff;font-variant-numeric:tabular-nums}',
    R + ' .kzq2-n.up b{color:#7EE29A;-webkit-text-fill-color:#7EE29A}',
    R + ' .kzq2-n small{font:500 11.5px/1.3 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93;margin-top:4px}',
    R + ' .kzq2-wk{display:flex;gap:6px;margin:14px 0 2px}',
    R + ' .kzq2-wk i{display:block;flex:1 1 0;margin:0;padding:0;align-self:center;height:7px;border-radius:4px;background:#2A2A2E;box-sizing:border-box}',
    R + ' .kzq2-wk i.kzq2-c{background:' + GR + ';box-shadow:0 0 8px rgba(52,199,89,.28)}',
    R + ' .kzq2-wk i.kzq2-x{background:#5A2A24}',
    R + ' .kzq2-wk i.kzq2-q{background:transparent;border:1.5px dashed #4A4A4E}',
    R + ' .kzq2-wk i.kzq2-na{background:#1C1C1F}',
    R + ' .kzq2-q{margin:14px 0 10px;font:500 15px/1.3 ' + F + ';color:#C7C7CC;-webkit-text-fill-color:#C7C7CC}',
    R + ' .kzq2-bs{display:flex;gap:10px}',
    R + ' .kzq2-b{flex:1 1 0;height:50px;border-radius:16px;display:flex;align-items:center;justify-content:center;gap:6px;font:600 16.5px/1 ' + F + ';margin:0;padding:0 8px;-webkit-tap-highlight-color:transparent;transition:transform .15s}',
    R + ' .kzq2-b:active{transform:scale(.97)}',
    R + ' .kzq2-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}',
    R + ' .kzq2-cl{background:linear-gradient(160deg,rgba(150,238,172,.22),rgba(52,199,89,.14));border:1px solid rgba(52,199,89,.5);color:#7EE29A;-webkit-text-fill-color:#7EE29A;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}',
    R + ' .kzq2-sl{background:#1C1C1F;border:1px solid #2C2C30;color:#A1A1A6;-webkit-text-fill-color:#A1A1A6}',
    R + ' .kzq2-res{display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px 14px;border-radius:16px}',
    R + ' .kzq2-ok{background:linear-gradient(160deg,rgba(150,238,172,.14),rgba(52,199,89,.07));border:1px solid rgba(52,199,89,.35)}',
    R + ' .kzq2-bad{background:#1A1416;border:1px solid #3A2A2A}',
    R + ' .kzq2-dot{width:30px;height:30px;border-radius:9px;flex:none;display:flex;align-items:center;justify-content:center;font:700 16px/1 ' + F + '}',
    R + ' .kzq2-ok .kzq2-dot{background:' + GR + ';box-shadow:0 0 14px rgba(52,199,89,.45);color:#fff}',
    R + ' .kzq2-ok .kzq2-dot svg{width:17px;height:17px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}',
    R + ' .kzq2-bad .kzq2-dot{background:#3A2622;color:#FF9F8A;-webkit-text-fill-color:#FF9F8A}',
    R + ' .kzq2-rt{display:flex;flex-direction:column;min-width:0;flex:1}',
    R + ' .kzq2-rt b{font:600 15.5px/1.25 ' + F + ';color:#fff;-webkit-text-fill-color:#fff}',
    R + ' .kzq2-rt small{font:400 13.5px/1.3 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93;margin-top:2px}',
    R + ' .kzq2-undo{flex:none;background:none;border:0;padding:8px 4px;margin:0;font:500 14px/1 ' + F + ';color:#8E8E93;-webkit-text-fill-color:#8E8E93}',
    'html body #kzt2 section[data-sec="quit"] > ul > li.kzq2' + Q + ' + li.kzq2{border-top:1px solid #1C1C1E!important}'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'kzq2-1213'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzvnkb-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder's recording: tapping Type instead in Quick note pushed the whole screen up with the keyboard, so Cancel
     and Done went off the top and you couldn't get out. While the keyboard is up, the note screen fits the space above it
     (top and height follow the visible area), and the mic hides so the text and the buttons fit. */
  if (window.__kzvnkb) return; window.__kzvnkb = 1;
  var st = document.createElement('style'); st.textContent = '.kzvn.kzvn-kb .kzvn-mid,.kzvn.kzvn-kb .kzvn-wave{display:none!important}.kzvn.kzvn-kb{bottom:auto!important;padding-bottom:10px!important}.kzvn.kzvn-kb textarea{min-height:0!important}';
  (document.head || document.documentElement).appendChild(st);
  var vv = window.visualViewport;
  function place() {
    var o = document.querySelector('.kzvn'); if (!o) return;
    var kb = !!(vv && innerHeight - vv.height > 80) && document.activeElement && o.contains(document.activeElement);
    o.classList.toggle('kzvn-kb', kb);
    if (kb) { o.style.setProperty('top', vv.offsetTop + 'px', 'important'); o.style.setProperty('height', vv.height + 'px', 'important'); }
    else { o.style.removeProperty('top'); o.style.removeProperty('height'); }
  }
  if (vv) { vv.addEventListener('resize', place); vv.addEventListener('scroll', place); }
  document.addEventListener('focusin', function () { setTimeout(place, 50); setTimeout(place, 350); });
  document.addEventListener('focusout', function () { setTimeout(place, 50); setTimeout(place, 350); });
})();}catch(e){setTimeout(function(){throw e},0)}


/* ==== kz66fire-1215.js ==== Dec 15 · the founder: the fire streak on the 66 Day Challenge card, top right */
;try{(function(){
  var K=window.KZ; if(!K||window.__kz66fire) return; window.__kz66fire=1;
  function img(){
    var s=document.getElementById('kzflame-css'), m=s&&/url\("([^"]+)"\)/.exec(s.textContent); if(m) return m[1];
    try{ var row=document.querySelector('.kzt-row[data-kzs]'); if(row){ var b=getComputedStyle(row,'::after').backgroundImage, q=/url\("?([^")]+)"?\)/.exec(b||''); if(q) return q[1]; } }catch(e){}
    var ss=document.styleSheets; for(var i=0;i<ss.length;i++){ var r; try{ r=ss[i].cssRules; }catch(e){ continue; }
      for(var j=0;r&&j<r.length;j++){ var t=r[j].cssText||''; if(/kzt-row\[data-kzs\]::after/.test(t)){ var u=/url\("?([^")]+)"?\)/.exec(t); if(u) return u[1]; } } }
    return ''; }
  var css=0;
  function addCss(){ if(css) return; var u=img(); if(!u) return; css=1;
    var Q=''; for(var i=0;i<20;i++) Q+=':not(#Q)';
    var P='html body section.kze'+Q+'[data-kzs] .kze-top';
    var st=document.createElement('style'); st.id='kz66fire-css';
    st.textContent=P+'{position:relative!important}'+
      P+'::after{content:attr(data-kzs);content:var(--kz66s);position:absolute;top:-4px;right:-2px;width:34px;height:42px;box-sizing:border-box;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;letter-spacing:-.5px;font:800 15px/1 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#000;-webkit-text-fill-color:#000;white-space:nowrap;filter:drop-shadow(0 0 6px rgba(235,191,80,.55));background:url("'+u+'") center/contain no-repeat;will-change:transform;transform:translateZ(0);pointer-events:none}'+
      'html body section.kze'+Q+'[data-kzs] .kze-top > div:not(.kze-num){padding-right:40px!important}';
    document.head.appendChild(st); }
  function paint(){
    var secs=document.querySelectorAll('section.kze'); if(!secs.length) return;
    var s=null; try{ s=K.k66&&K.k66.state&&K.k66.state(); }catch(e){}
    var id=s&&s.run&&s.run.goal, want='';
    var grey=false; if(id&&K.water){ var fr=K.water.fire(id,true); if(fr&&fr.n>=2){ want=String(fr.n); grey=fr.state==='grey'; } }
    for(var j=0;j<secs.length;j++){ var sec=secs[j]; if(!sec.querySelector('.kze-top')) continue; if(sec.hasAttribute('data-kzg')!==grey) sec.toggleAttribute('data-kzg',grey);
      if((sec.getAttribute('data-kzs')||'')!==want){
        if(want){ addCss(); sec.setAttribute('data-kzs',want); sec.style.setProperty('--kz66s',JSON.stringify(want)); }
        else { sec.removeAttribute('data-kzs'); sec.style.removeProperty('--kz66s'); } } }
  }
  var busy=0; function soon(){ if(busy) return; busy=1; requestAnimationFrame(function(){ busy=0; paint(); }); }
  function go(){ paint(); var root=document.getElementById('kzt2')||document.body;
    new MutationObserver(soon).observe(root,{childList:true,subtree:true}); }
  document.addEventListener('kz:water',soon,{once:true}); window.addEventListener('storage',soon); document.addEventListener('visibilitychange',soon);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',go); else go();
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzwelcome-1221 ==== Dec 21 · looks of the welcome back line on Today (kztoday2 draws it). */
;(function () {
  var M = 'html body' + ':not(' + Array(41).join('#Q') + ')' + ' #kzt2 .kzt-wb', st = document.createElement('style'); st.id = 'kzwelcome-1221';
  st.textContent = M + '{display:flex;align-items:center;gap:8px;margin:0 0 18px;padding:6px 6px 6px 18px;border-radius:22px;border:0;background:linear-gradient(135deg,rgba(235,192,85,.16),rgba(255,255,255,.05) 60%);box-shadow:inset 0 0 0 1px rgba(235,192,85,.28)}' +
    M + ' p{flex:1;min-width:0;margin:0;padding:10px 0;font:600 16px/1.35 var(--kz-sans,-apple-system,system-ui,sans-serif);color:#fff;text-align:left}' +
    M + ' button{flex:none;width:44px;height:44px;margin:0;padding:0;border:0;background:none;box-shadow:none;display:grid;place-items:center;color:rgba(235,235,245,.6)}' + M + ' button:active{opacity:.6}';
  document.head.appendChild(st);
})();
