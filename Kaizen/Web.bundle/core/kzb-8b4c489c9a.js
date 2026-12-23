/* ==== kzwater-rules ==== Dec 21 · Water, the bucket, tree drops and the streak fire. Rules and saved data only, nothing on screen.
   Saved in kz_water (so it is in every backup). How it stays honest:
   - Water is worked out from what is checked off, never added up from taps. Undo takes it back by itself, rechecking adds nothing.
   - Full buckets only ever count up (fills). Undoing after a full bucket means earning that water again before the next one.
   - Every roll comes from a saved seed and the roll's own number, so closing the app or asking twice gives the same answer. */
(function (root) {
  function make(S, H) {   // S = the settings, H = the app's data: get, set, today, plus, due, stats (tests pass in a fake one)
    var W = S.water, LV = {}; S.levels.forEach(function (l) { l.trees.forEach(function (t) { LV[t] = l; }); });
    function rnd(seed, tag) {   // the same seed and tag always give the same number, 0 to 1
      var s = seed + '|' + tag, h = 1779033703 ^ s.length, i; for (i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
      h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
      h = h + 0x6D2B79F5 | 0; var t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    function goals() { return (H.get('goals', []) || []).concat(H.get('archived', []) || []); }
    function k66() { var s = H.get('k66', null); return s && typeof s === 'object' ? s : {}; }
    function norm(t) { return String(t || '').trim().toLowerCase(); }

    // ---------- water ----------
    function focusOn(day) {   // which habit was the focus that day
      var s = k66(); if (s.run && s.run.start <= day) return s.run.goal;
      var r = (s.runs || []).filter(function (x) { return !x.removed && x.start <= day && (!x.end || x.end >= day); }).pop(); return r ? r.goal : null;
    }
    function itemsOn(day) {   // everything on the lists: checked (its water) or not (0)
      var out = {}, d = H.get('done', {}) || {}, f = focusOn(day);
      goals().forEach(function (g) {
        var on = !!(d[g.id] && d[g.id][day]), long = !g.quit && g.kind !== 'daily' && g.kind !== 'quit';
        if (!on && long && Array.isArray(g.ms)) on = g.ms.some(function (m) { return m && m.d === day; });
        out['g:' + g.id] = on ? (g.id === f ? W.focus : long ? W.goal : g.quit ? W.quit : W.habit) : 0;
      });
      (H.get('todos', []) || []).forEach(function (t) { if (t && t.txt) { var k = 't:' + norm(t.txt); out[k] = t.done === day ? W.todo : (out[k] || 0); } });
      var p = (H.get('plans', {}) || {})[day]; ((p && p.items) || []).forEach(function (t) { if (t && t.txt) { var k = 't:' + norm(t.txt); out[k] = t.done ? W.todo : (out[k] || 0); } });
      return out;
    }
    function sum(items) {
      var n = 0, todos = 0, k; for (k in items) if (items[k]) { if (k.charAt(0) === 't') todos++; else n += items[k]; }
      return Math.min(W.dayMax, n + Math.min(W.todosPerDay, todos) * W.todo);
    }
    function merge(old, now) {   // a deleted item keeps the water it gave; an unchecked one gives it back
      var o = {}, k; for (k in now) if (now[k]) o[k] = now[k]; for (k in old) if (!(k in now)) o[k] = old[k]; return o;
    }

    // ---------- saved data ----------
    function past(before) {   // lifetime water from check-offs made before this update: for medals only
      var days = {}, d = H.get('done', {}) || {}, id, k, n = 0;
      for (id in d) for (k in (d[id] || {})) if (k < before) days[k] = 1;
      (H.get('todos', []) || []).forEach(function (t) { if (t && typeof t.done === 'string' && t.done < before) days[t.done] = 1; });
      var p = H.get('plans', {}) || {}; for (k in p) if (k < before) days[k] = 1;
      for (k in days) if (/^\d{4}-\d\d-\d\d$/.test(k)) n += sum(itemsOn(k)); return n;
    }
    function begin() {
      var t = H.today(), s = k66(), f = S.firstTree, gs = goals(), it = merge({}, itemsOn(t)), w = {
        v: 1, seed: H.seed ? H.seed() : Math.random().toString(36).slice(2) + Date.now().toString(36), from: t, base: past(t), past: 0, day: t, items: it, skip: sum(it),
        fills: 0, held: 0, rolls: 0, miss: 0, dropDay: '', surDay: '', ready: [], spares: {}, got: {}, trees: [] };
      w.spares[f] = 1; w.got[f] = 1;
      var nm = function (id, r) { var g = gs.filter(function (x) { return x.id === id; })[0]; return (g && g.name) || (r && r.name) || ''; };
      (s.runs || []).forEach(function (r) { if (r.won) w.trees.push({ goal: r.goal, start: r.start, name: nm(r.goal, r), sp: f, day: S.focusDays, state: 'finished', end: r.end || '' }); });
      if (s.run) w.trees.push({ goal: s.run.goal, start: s.run.start, name: nm(s.run.goal), sp: f, day: 0, state: 'growing', end: '' });   // plus the spare above
      return w;
    }
    function load() { var w = H.get('water', null); return w && w.v === 1 && w.seed && w.spares && Array.isArray(w.trees) && Array.isArray(w.ready) ? w : null; }
    function save(w) { H.set('water', w); return w; }
    function earned(w) { return sum(w.items); }
    function total(w) { return Math.max(0, w.past + earned(w) - w.skip); }   // since the update; what the bucket sees
    function spares(w) { var n = 0, k; for (k in w.spares) n += w.spares[k]; return n; }
    function waiting(w) { return w.ready.filter(function (r) { return r.sp && !r.given; }).length; }   // dropped, not opened yet

    // ---------- drops ----------
    function pick(w, tag) {
      var x = rnd(w.seed, tag + ':level') * 100, i = 0; while (i < S.levels.length - 1 && x >= S.levels[i].odds) { x -= S.levels[i].odds; i++; }
      var l = S.levels[i]; return l.trees[Math.min(l.trees.length - 1, Math.floor(rnd(w.seed, tag + ':tree') * l.trees.length))];
    }
    function roll(w, t) {
      var n = ++w.rolls, sure = spares(w) + waiting(w) === 0 || w.miss >= S.drop.sureAfterMisses, hit = sure || rnd(w.seed, 'b' + n) < S.drop.chance;
      if (hit) { w.miss = 0; w.dropDay = t; } else w.miss++;
      // Dec 22 · the founder: a full bucket with no tree is not something to open. It empties, and the screen says so in one line (w.none).
      if (hit) w.ready.push({ id: 'b' + n, kind: 'bucket', day: t, sp: pick(w, 'b' + n) }); else w.none = { id: 'b' + n, day: t }; return hit;
    }
    function rolls(w, t) {
      while (total(w) >= S.bucket * (w.fills + 1)) { w.fills++; w.held++; }
      while (w.held > 0 && w.dropDay !== t) { w.held--; roll(w, t); }   // one tree a day: anything left waits for tomorrow
      var f = focusOn(t);
      if (f && w.items['g:' + f] && w.surDay !== t && w.dropDay !== t) {   // one surprise chance a day, only on a real focus check-off
        w.surDay = t; if (rnd(w.seed, 's' + t) < S.drop.surprise) { w.dropDay = t; w.ready.push({ id: 's' + t, kind: 'surprise', day: t, sp: pick(w, 's' + t) }); }
      }
    }

    // ---------- trees follow the challenge ----------
    function use(w, sp) { if (!w.spares[sp]) return false; if (!--w.spares[sp]) delete w.spares[sp]; return true; }
    function growing(w) { return w.trees.filter(function (x) { return x.state === 'growing'; })[0] || null; }
    function covered(run, t) { var d = (H.get('done', {}) || {})[run.goal] || {}, n = 0, k; for (k in d) if (k >= run.start && k <= t) n++; return Math.min(S.focusDays, n); }
    function trees(w, t) {
      var s = k66(), run = s.run || null, gs = goals(), cur = growing(w), won = (s.runs || []).filter(function (r) { return r.won; });
      w.trees.forEach(function (x) {   // the 66th day finishes a tree; undoing it the same day grows it again
        var end = won.filter(function (r) { return r.goal === x.goal && r.start === x.start; })[0], live = run && run.goal === x.goal && run.start === x.start;
        if (end && x.state !== 'finished') { x.state = 'finished'; x.day = S.focusDays; x.end = end.end || t; } else if (live && x.state === 'finished') { x.state = 'growing'; x.end = ''; }
      });
      cur = growing(w);
      if (cur && (!run || run.goal !== cur.goal || run.start !== cur.start)) { cur.state = 'stopped'; cur.end = t; cur = null; }   // it keeps the day it reached
      if (run && !cur) {   // started from an older button: it uses a spare, the first tree first
        var sp = w.spares[S.firstTree] ? S.firstTree : Object.keys(w.spares)[0] || null, g = gs.filter(function (x) { return x.id === run.goal; })[0];
        cur = { goal: run.goal, start: run.start, name: (g && g.name) || '', sp: sp || S.firstTree, day: 0, state: 'growing', end: '' }; if (sp) use(w, sp); else cur.lent = 1; w.trees.push(cur);
      }
      if (run && cur) { cur.day = covered(run, t); var g2 = gs.filter(function (x) { return x.id === run.goal; })[0]; if (g2) cur.name = g2.name; }
    }

    function sync() {   // brings the saved data up to date with what is checked off. Safe to call any number of times.
      var w = load(), t = H.today(), was = w ? JSON.stringify(w) : ''; if (!w) w = begin();
      w.ready = w.ready.filter(function (r) { return r.sp; });   // full buckets with no tree, left from before Dec 22
      if (t > w.day) {   // a new day: close the old one (and any in between) for good
        w.items = merge(w.items, itemsOn(w.day)); w.past += earned(w) - w.skip; w.base += w.skip; w.skip = 0;
        for (var d = H.plus(w.day, 1), g = 0; d < t && g++ < 800; d = H.plus(d, 1)) w.past += sum(itemsOn(d));
        w.day = t; w.items = {};
      }
      w.items = merge(w.items, itemsOn(w.day)); trees(w, t); rolls(w, w.day); trees(w, t);
      if (JSON.stringify(w) !== was) save(w); return w;
    }

    // ---------- what the screens will use ----------
    var api = {
      settings: S, sync: sync, today: function () { return H.today(); },
      state: function () {
        var w = sync(), T = total(w), life = w.base + w.past + earned(w), e = earned(w), nx = S.medals.filter(function (m) { return m > life; })[0] || null, c = growing(w);
        return { today: e, dayMax: W.dayMax, before: w.base, dayDone: e >= W.dayMax, bucket: Math.max(0, Math.min(S.bucket, T - S.bucket * w.fills)), size: S.bucket, lifetime: life, ready: w.ready.slice(), none: w.none || null, held: w.held,
          sureWithin: spares(w) + waiting(w) === 0 ? 1 : S.drop.sureAfterMisses + 1 - w.miss, spares: Object.assign({}, w.spares), spareCount: spares(w), got: Object.assign({}, w.got),
          tree: c ? Object.assign({}, c) : null, trees: w.trees.map(function (x) { return Object.assign({}, x); }), medals: S.medals.filter(function (m) { return m <= life; }), nextMedal: nx, toNext: nx ? nx - life : 0 };
      },
      level: function (sp) { return LV[sp] || null; }, name: function (sp) { return S.trees[sp] || ''; },
      open: function () {   // the tree is yours and saved before anything moves on screen. Asking again gives the same answer.
        var w = sync(), r = w.ready[0]; if (!r) return null;
        if (r.sp && !r.given) { r.given = 1; r.isNew = w.got[r.sp] ? 0 : 1; w.got[r.sp] = 1; w.spares[r.sp] = (w.spares[r.sp] || 0) + 1; r.count = w.spares[r.sp]; save(w); }
        var within = spares(w) + waiting(w) === 0 ? 1 : S.drop.sureAfterMisses + 1 - w.miss; return Object.assign({}, r, { sureWithin: r.left ? Math.min(r.left, within) : within });
      },
      close: function (id) { var w = sync(); if (w.ready[0] && w.ready[0].id === id && (w.ready[0].given || !w.ready[0].sp)) { w.ready.shift(); save(w); return true; } return false; },
      changeTree: function (sp) {   // looks only: the day count stays
        var w = sync(), c = growing(w); if (!c || c.sp === sp || !w.spares[sp]) return false;
        use(w, sp); if (c.lent) delete c.lent; else w.spares[c.sp] = (w.spares[c.sp] || 0) + 1; c.sp = sp; save(w); return true;
      },
      changeFocus: function (goalId, sp) {   // the old tree stays at its day, the new focus starts at day 0 with a spare
        var w = sync(), s = k66(), c = growing(w), t = H.today(), g = goals().filter(function (x) { return x.id === goalId; })[0]; sp = sp || (w.spares[S.firstTree] ? S.firstTree : Object.keys(w.spares)[0]);
        if (!g || !(g.quit || g.kind === 'quit' || g.kind === 'daily') || !sp || !w.spares[sp] || (s.run && s.run.goal === goalId)) return false;
        s.runs = s.runs || []; s.seen = s.seen || {}; if (s.run) s.runs.push({ goal: s.run.goal, start: s.run.start, end: t, days: c ? c.day : 0, shields: 0, won: 0, quit: 1, switched: goalId });
        // already checked off today as a habit: that one is spent, so the new focus counts from tomorrow
        var d = (H.get('done', {}) || {})[goalId] || {}; s.run = { goal: goalId, start: d[t] ? H.plus(t, 1) : t }; s.pending = null;
        if (c) { c.state = 'stopped'; c.end = t; } use(w, sp); w.trees.push({ goal: goalId, start: s.run.start, name: g.name, sp: sp, day: 0, state: 'growing', end: '' });
        save(w); H.set('k66', s); return true;
      },
      // ---------- the streak fire: one function for habits, goals and the focus ----------
      lifetime: function () { var w = load(); return w ? w.base + w.past + earned(w) : 0; },
      oz: function (n) { return n.toLocaleString() + ' ' + S.unit; },
      canStart: function () { var w = sync(); return spares(w) > 0; },
      fire: function (id, day) {   // day = the focus card: a quit counts its check-offs in a row like a habit
        var g = goals().filter(function (x) { return x.id === id; })[0]; if (!g) return null; if (!day && (g.quit || g.kind === 'quit')) { var q = H.quit ? H.quit(id) : null; return { kind: 'clean', n: q ? q.clean : 0, best: q ? q.best : 0, state: 'none', show: false }; }
        var d = (H.get('done', {}) || {})[id] || {}, t = H.today(), long = !day && g.kind !== 'daily', keys = Object.keys(d).concat(long && Array.isArray(g.ms) ? g.ms.map(function (m) { return m && m.d; }).filter(function (x) { return /^\d{4}-/.test(x || ''); }) : []).sort(), on = {}, n = 0, best = 0, miss = 0, fixed = '', k, i = 0;
        keys.forEach(function (x) { on[x] = 1; });
        for (k = keys[0]; k && k <= t && i++ < 6000; k = H.plus(k, 1)) {
          if (on[k]) { n++; miss = 0; if (n > best) best = n; } else if (k < t && (long || H.due(g, k))) {    // today is never a miss
            if (++miss >= S.fire.lostAfterMisses || (n && fixed && k < H.plus(fixed, S.fire.repairEvery))) n = 0; else if (n) fixed = k;   // one miss is forgiven, once every 7 days
          }
        }
        return { kind: long ? 'goal' : 'habit', n: n, best: best, state: !n ? 'none' : miss ? 'grey' : 'lit', show: long ? n >= S.fire.goalShowsAt : n > 0 };
      },
      // a backup restored onto a phone that already has data: the copy that is further along wins whole, never both added up (that would double trees)
      join: function (mine, theirs) {
        var good = function (w) { return !!(w && w.v === 1 && w.seed && w.spares && Array.isArray(w.trees) && Array.isArray(w.ready) && w.day && w.items); }, far = function (w) { return w.past + earned(w) - w.skip; };
        if (!good(theirs)) return good(mine) ? save(mine) && sync() : sync(); if (!good(mine)) { save(theirs); return sync(); }
        var a = far(theirs) >= far(mine) ? theirs : mine, b = a === theirs ? mine : theirs;
        b.trees.forEach(function (x) { if (!a.trees.some(function (y) { return y.goal === x.goal && y.start === x.start; })) { x = Object.assign({}, x); if (x.state === 'growing') { x.state = 'stopped'; x.end = H.today(); } a.trees.unshift(x); } });
        for (var k in b.got) a.got[k] = 1;
        a.base = Math.max(a.base, b.base, past(a.from)); save(a); return sync();   // history that came back counts for medals
      },
      _rnd: rnd, _roll: roll, _begin: begin, _pick: pick, _sum: sum
    };
    return api;
  }
  root.KZWaterMake = make;
  if (typeof document === 'undefined') return;

  // ---------- inside the app ----------
  if (root.__kzwater) return; root.__kzwater = 1;
  function boot() {
    var K = root.KZ; if (!K || !K.get || !K.set || !K.today || !K.key || !K.addDays) return;
    var D = function (k) { return new Date(k + 'T00:00:00'); };
    var A = K.water = make(root.KZWATER, {
      get: function (k, d) { return K.get(k, d); }, set: function (k, v) { K.set(k, v); }, today: function () { return K.key(K.today()); }, plus: function (k, n) { return K.key(K.addDays(D(k), n)); },
      due: function (g, k) { return K.dueOn ? K.dueOn(g, k) : true; }, quit: function (id) { return K.quitStats ? K.quitStats(id) : null; } });
    if (K.importData && !K.importData.__kzwater) {
      var imp = K.importData, wi = function (o) { var mine = K.get('water', null), n = imp.apply(this, arguments); try { A.join(mine, o && o.data && o.data.water); } catch (e) { setTimeout(function () { throw e; }, 0); } return n; };
      wi.__kzwater = 1; if (imp.__kzsec) wi.__kzsec = 1; K.importData = wi;
    }
    // the fire is asked for on every redraw, so the answer is kept until the check-offs, the list or the day change
    var raw = A.fire, memo = {}, mk = ''; A.fire = function (id, day) { var k = A.today() + (localStorage.getItem('kz_done') || '') + (localStorage.getItem('kz_goals') || ''), i = id + (day ? '!' : ''); if (k !== mk) { mk = k; memo = {}; } return i in memo ? memo[i] : (memo[i] = raw(id, day)); };
    var seen = '', t = 0, soon = function () { clearTimeout(t); t = setTimeout(function () { try { A.sync(); var j = localStorage.getItem('kz_water') || ''; if (j !== seen) { seen = j; document.dispatchEvent(new CustomEvent('kz:water')); } } catch (e) { setTimeout(function () { throw e; }, 0); } }, 250); };   // after the check-off has drawn
    ['kz:changed', 'kz:step', 'kz:goals', 'kz:k66', 'kz:sync'].forEach(function (e) { document.addEventListener(e, soon); });
    ['pageshow', 'kzactive', 'storage'].forEach(function (e) { root.addEventListener(e, soon); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) soon(); }); soon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : globalThis);
