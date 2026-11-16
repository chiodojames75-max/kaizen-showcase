/* Nov 14 c · Today, "calm list" (James picked option A of three mockups: "everything that's completed should go down in the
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
  var HOLD = reduce ? 0 : 650, FOLD = reduce ? 0 : 240;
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
  function order(sec, items) {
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
      out.push({ sec: 'goal', id: x.id, kind: 'g', name: x.name, sub: sub, done: K.isDone(x.id), g: x });   // Nov 14 d (James: show the milestones like the mockup): a daily check AND the milestone line
    });
    try { var p = K.plan ? K.plan(t) : null; (p && p.items || []).forEach(function (x) { out.push({ sec: 'todo', id: 'p:' + x.id, raw: x.id, kind: 'p', name: x.txt, sub: x.time ? K.fmtTime(x.time) : '', done: !!x.done }); }); } catch (e) {}
    try { (K.todosFor ? K.todosFor(t) : []).forEach(function (x) { out.push({ sec: 'todo', id: 't:' + x.id, raw: x.id, kind: 't', name: x.txt, sub: x.time && K.fmtTime ? K.fmtTime(x.time) : '', done: !!x.done }); }); } catch (e) {}
    out.forEach(function (o) { o.key = o.sec + ':' + o.id; });
    return out;
  }

  // Nov 15 (James): a Quit answer can be changed until midnight. Today's answer already can (tap the check / ↺ again);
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
  function rowHTML(o, inDone) {
    var now = Date.now(), cls = 'kzt-row' + (o.done ? ' is-done' : '') + (o.sec === 'todo' ? ' is-todo' : '');
    if (hold[o.key] && !inDone && now - hold[o.key] >= HOLD) cls += ' kzt-leave';
    if (fresh[o.key] && now - fresh[o.key] < 400) cls += ' kzt-in';
    var href = o.kind === 'p' || o.kind === 't' ? '' : '/pages/goal?id=' + encodeURIComponent(o.id);
    var sub = inDone ? (o.kind !== 'q' && o.g && mini(o.id) ? 'Bad day' : '') : o.sub;
    var extra = '';
    if (!inDone && o.g && o.kind === 'g' && o.g.mini && !o.done) extra += '<button type="button" class="kzt-bad" data-kz-mini="' + esc(o.id) + '">Bad day: ' + esc(o.g.mini) + '</button>';
    // Nov 14 e (James: "where did all my progress go on the quit?"): a Quit habit's clean days count back from the last
    // night you checked in. If last night wasn't answered, the count stops there and reads 0, so ask about it right here
    // (the old Today asked "Clean yesterday?"; the first version of this list dropped it).
    if (!inDone && o.kind === 'q' && !yAsk(o.g)) { var ya = yAns()[o.id]; if (ya) extra += '<span class="kzt-yask"><em>Last night: ' + (ya === 'y' ? 'clean' : 'slipped') + '</em><button type="button" class="kzt-bad" data-kzq-ychange="' + esc(o.id) + '">Change</button></span>'; }
    if (!inDone && o.kind === 'q' && yAsk(o.g)) extra += '<span class="kzt-yask"><em>Clean yesterday?</em><button type="button" class="kzt-bad" data-q-y="' + esc(o.id) + '">Yes</button><button type="button" class="kzt-bad" data-q-yslip="' + esc(o.id) + '">I slipped</button></span>';
    if (!inDone && o.g && o.g.kind !== 'daily') { var m = msInfo(o.g); if (m) extra += '<span class="kzt-ms"><span><em>Milestone ' + Math.min(m.done + 1, m.n) + ' of ' + m.n + ' · ' + esc(m.next) + '</em><em>' + m.pct + '%</em></span><i><b style="width:' + m.pct + '%"></b></i></span>'; }
    var name = '<b>' + esc(o.name) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '');
    return '<li class="' + cls + '" data-k="' + esc(o.key) + '">' + checkBtn(o, o.done) +
      '<div class="kzt-body">' + (href ? '<a class="kzt-tx" href="' + href + '">' + name + '</a>' : '<span class="kzt-tx">' + name + '</span>') + extra + '</div></li>';
  }
  // Nov 14 i (James): each section folds open/closed from its heading; the arrow is faint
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
    if (late()) { var nd = new Date(realKey() + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' }), od = new Date(K.key(K.today()) + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long' });
      html += '<div class="kzt-late"><span>Still ' + od + ' until 3 AM</span><button type="button" class="kzt-next" data-kzt-nextday>Start ' + nd + '</button></div>'; }
    // Nov 15 (James): from 9 PM, while a Quit check-in is still open, Quit moves to the top so it's the first thing you see
    var ORDER = hour() >= 21 && all.some(function (o) { return o.sec === 'quit' && !o.done; }) ? ['quit', 'k66', 'hab', 'goal', 'todo'] : ['k66', 'hab', 'goal', 'todo', 'quit'];
    ORDER.forEach(function (sec) {
      var items = order(sec, all.filter(function (o) { return o.sec === sec && open(o); }));
      var title = sec === 'k66' && r ? (r.state === 'pending' ? 'Kaizen 66 · starts tomorrow' : 'Kaizen 66 · Day ' + r.day) : TITLES[sec];
      var add = sec === 'todo' ? '<form class="kzt-add" autocomplete="off"><span class="kzt-plus" aria-hidden="true">' + PLUS + '</span><input type="text" enterkeyhint="done" maxlength="90" placeholder="New to-do" aria-label="New to-do"></form>' : '';
      if (!items.length && sec !== 'todo') return;
      html += '<section class="kzt-sec' + (shut[sec] ? ' is-shut' : '') + '" data-sec="' + sec + '"><h2' + (sec === 'k66' ? ' class="gold"' : '') + '>' + foldBtn(sec, title, items.length) + '</h2>' + add + '<ul>' + items.map(function (o) { return rowHTML(o, false); }).join('') + '</ul></section>';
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
        if (o.outerHTML === w.outerHTML) { place.push(o); return; }
        // same element, new content: keep the element when only its children differ and it isn't a row or plain text
        var sameAttrs = o.attributes.length === w.attributes.length && [].every.call(w.attributes, function (a) { return o.getAttribute(a.name) === a.value; });
        if (o.tagName !== 'LI' && !plain(o) && !plain(w) && o.tagName !== 'BUTTON' && o.tagName !== 'FORM') {
          if (!sameAttrs) { [].slice.call(o.attributes).forEach(function (a) { if (!w.hasAttribute(a.name)) o.removeAttribute(a.name); }); [].forEach.call(w.attributes, function (a) { if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value); }); }
          morph(o, w); place.push(o); return;
        }
        if (o.tagName === 'FORM' && o.classList.contains('kzt-add')) { place.push(o); return; }   // the new to-do field keeps what you're typing
      }
      place.push(document.importNode(w, true));
    });
    olds.forEach(function (o) { if (place.indexOf(o) < 0 && o.parentNode === cur) cur.removeChild(o); });
    place.forEach(function (n, i) { var at = cur.children[i]; if (at !== n) cur.insertBefore(n, at || null); });
  }
  function paint() {
    if (!root) return;
    if (day !== tk()) { day = tk(); rank = {}; first = true; hold = {}; fresh = {}; }   // a new day starts fresh
    var h = build(); if (root.__h === h) return; root.__h = h;
    var inp = root.querySelector('.kzt-add input'), val = inp ? inp.value : '', focused = inp && document.activeElement === inp;
    var list = root.querySelector('.kzt-list');
    // Nov 15 (smoother): only the rows that changed are replaced; everything else stays exactly where it is (before, the whole
    // list was rebuilt on every change, so the phone restyled every row on each check-off)
    if (!list.firstChild) list.innerHTML = h; else { var tpl = document.createElement('template'); tpl.innerHTML = h; morph(list, tpl.content); }
    var ni = root.querySelector('.kzt-add input'); if (ni) { ni.value = val; if (focused) ni.focus(); }
    // a folding row collapses from its real height
    [].forEach.call(root.querySelectorAll('.kzt-leave'), function (li) { li.style.maxHeight = li.scrollHeight + 'px'; void li.offsetHeight; li.style.maxHeight = '0px'; });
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
      var sk = f.getAttribute('data-fold'); if (shut[sk]) delete shut[sk]; else shut[sk] = 1;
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
  document.addEventListener('submit', function (e) {
    if (!root || !root.contains(e.target)) return; e.preventDefault();
    var inp = e.target.querySelector('input'), v = (inp.value || '').trim(); if (!v) { inp.blur(); return; }
    var id = K.addTodo({ txt: v, from: tk(), to: tk(), part: 'any' }); inp.value = ''; post({ type: 'haptic', n: 1 });
    if (id) fresh['todo:t:' + id] = Date.now();
    document.dispatchEvent(new CustomEvent('kz:changed')); soon(); setTimeout(soon, 420);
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
