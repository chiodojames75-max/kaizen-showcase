/* ==== kzgate-1211 ==== */ ;try{(function(){
  /* Dec 11 · the founder: "the app is so heavy… drains your battery". Every tab and a few prebuilt pages stay alive behind the one
     you see, and each used to keep its repeating timers and animations running. Now:
     1. A page that isn't on screen rests: its repeating timers stop and its animations pause. The app tells each page when it
        is or isn't the one in front (window.__kzSetActive). When it comes back, every timer runs once right away, then resumes.
     2. KZwatch(fn): instead of checking the page every 150-400 ms, add-ons run their check only when something on the page
        actually changed (or on scroll, tap, resize), at most once a frame, plus a slow 1.5 s safety check. */
  var W = window; if (W.__kzRestGate) return; W.__kzRestGate = 1;   // Dec 11: own name (__kzGate belongs to the page fade-in gate, kzgate-1106)
  var SI = W.setInterval, CI = W.clearInterval, RAF = W.requestAnimationFrame ? W.requestAnimationFrame.bind(W) : function (f) { return setTimeout(f, 16); };
  var active = true, regs = {}, next = 9000000;
  W.setInterval = function (f, t) {
    if (typeof f !== 'function') return SI.apply(W, arguments);
    var args = [].slice.call(arguments, 2), id = ++next, r = { t: t, h: 0 };
    r.run = function () { try { f.apply(W, args); } catch (e) { setTimeout(function () { throw e; }, 0); } };
    regs[id] = r; if (active) r.h = SI.call(W, r.run, t);
    return id;
  };
  W.clearInterval = function (id) { var r = regs[id]; if (r) { if (r.h) CI.call(W, r.h); delete regs[id]; return; } return CI.call(W, id); };
  var st = null, held = [];
  /* Polish · the pause used to be a class on <html> matched by every element (html.kz-rest *), so resting and waking made the
     phone restyle the whole page: 10 to 100 ms on each tab switch, on the page you were opening too. Now only the elements
     that are animating get the class, and only they are restyled. Same pause, same CSS. */
  function rest(on) {
    var H = document.documentElement; if (!H) return;
    if (!st) { st = document.createElement('style'); st.id = 'kzgate-css'; st.textContent = 'html .kz-restp,html .kz-restp::before,html .kz-restp::after{animation-play-state:paused!important}';   /* same weight as the old html.kz-rest * */ (document.head || H).appendChild(st); }
    if (on) {
      held.forEach(function (e) { e.classList.remove('kz-restp'); }); held = [];
      try { document.getAnimations().forEach(function (a) { var e = a.effect && a.effect.target; if (!e || !a.animationName || held.indexOf(e) > -1) return; held.push(e); }); } catch (e) {}
      held.forEach(function (e) { e.classList.add('kz-restp'); });
    } else { held.forEach(function (e) { e.classList.remove('kz-restp'); }); held = []; }
  }
  /* Dec 13 · the founder ("when switching tabs it bumps down a little"): a tab rebuilt behind the one you see was told to rest
     right away, so the parts drawn by add-ons (the header row, the feed list) waited until you switched to it and then
     popped in, pushing the page down. A page now finishes its first 2.5 s of drawing before it rests. */
  var boot0 = Date.now(), want = null;
  W.__kzSetActive = function (on) {
    on = !!on; want = on;
    if (!on && Date.now() - boot0 < 2500) { setTimeout(function () { if (want === false) W.__kzSetActive(false); }, 2600 - (Date.now() - boot0)); return; }
    if (on === active) return; active = on;
    Object.keys(regs).forEach(function (id) { var r = regs[id];
      if (on) { if (!r.h) { r.h = SI.call(W, r.run, r.t); setTimeout(r.run, 0); } }
      else if (r.h) { CI.call(W, r.h); r.h = 0; } });
    /* Dec 12 · the founder ("it still shows old page switch animations"): a page that rests while its one-time animations are
       still going (a tab rebuilt behind the one you see) kept them frozen at the start, so they played the moment you
       switched to it. One-time animations are now jumped to their end; only the looping ones pause. */
    try { if (document.getAnimations) document.getAnimations().forEach(function (a) { try { if (isFinite(a.effect.getComputedTiming().iterations) && a.playState !== 'finished') a.finish(); } catch (e) {} }); } catch (e) {}
    try { rest(!on); } catch (e) {}
    if (on) { soon(); try { W.dispatchEvent(new Event('kzactive')); } catch (e) {} }
  };
  W.__kzIsActive = function () { return active; };
  W.__kzFront = function () { return want === true || (want === null && !(W.webkit && W.webkit.messageHandlers && W.webkit.messageHandlers.kaizen)); };   // Polish · the app's last word: is this page the one in front (also in the first 2.5 s, before it rests). Not told yet counts as no in the app.
  W.__kzRawRAF = RAF;   // a plain next-frame callback (runs before that frame paints), for add-ons that only need to run once per frame
  // ---- KZwatch ----
  var fns = [], q = 0, started = false;
  function runAll() { q = 0; if (!active) return; for (var i = 0; i < fns.length; i++) { try { fns[i](); } catch (e) { setTimeout(function () { throw e; }, 0); } } }
  function soon() { if (!q && fns.length) q = RAF(runAll); }
  function start() {
    if (started) return; started = true;
    var go = function () {
      new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden', 'open', 'aria-hidden', 'aria-expanded'] });
      ['resize', 'pageshow', 'focus'].forEach(function (ev) { W.addEventListener(ev, soon, { passive: true, capture: true }); });
      // Dec 21 · QA 4 (the founder: scrolling must feel smooth): every check ran on every frame of a scroll, though scrolling changes
      // nothing they look at. With 100 rows that was most of the slow frames. Now they run once, when the scroll stops.
      // The two that follow the scroll (kztopblur, kztourpages) listen to it themselves.
      var sT = 0; W.addEventListener('scroll', function () { clearTimeout(sT); sT = setTimeout(soon, 140); }, { passive: true, capture: true });
      ['click', 'touchend', 'visibilitychange'].forEach(function (ev) { document.addEventListener(ev, soon, { passive: true, capture: true }); });
      W.setInterval(soon, 1500);   // safety net for anything that changes without touching the page (rests with the page)
    };
    if (document.documentElement) go(); else setTimeout(go, 0);
  }
  W.KZwatch = function (fn) { if (typeof fn !== 'function') return; fns.push(fn); start(); soon(); };
  // the app sets this when the tab bar shows or hides; checks that depend on it run right away
  try { var bar; Object.defineProperty(W, '__kzBarOn', { configurable: true, get: function () { return bar; }, set: function (v) { bar = v; soon(); } }); } catch (e) {}
})();}catch(e){setTimeout(function(){throw e},0)}
/* ==== kzfr-1211 · Friends (accounts, friends, day posts) ==== */ ;try{(function(){
  /* Dec 11 · the founder: Friends. Sign in with Apple, a username, friends by username or an iMessage invite, a Feed of the last
     14 days, "Post your day" at the end of the Tonight check-in, friend profiles, cheer / nudge, block and report.
     Privacy rule: only COUNTS leave the phone (habits 3 of 4, to-dos 5 of 6 ...), plus the title and note the person types
     when they post. Never the names of habits, goals, quits or to-dos. The 66 Day Challenge sends only the day number,
     and only shows if they leave "Show my 66 Day Challenge" on. This is NOT the old whole-app sync (KZ_SYNC_CFG); that
     stays off. Everything here talks to the Friends tables only.
     Tests swap the server for window.__KZFR_FAKE (same methods, in memory). */
  if (window.KZFR) return;
  var URL = 'https://njvsfhafofbycxljdimg.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qdnNmaGFmb2ZieWN4bGpkaW1nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3MDA2OTYsImV4cCI6MjEwODI3NjY5Nn0.gibtIAoGHuTQenxa4WA7Se_Dsaucdx3ZCZ0-x_v1caY';
  var post = function (m) { try { window.webkit.messageHandlers.kaizen.postMessage(m); } catch (e) {} };
  var native = function () { try { return !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.kaizen); } catch (e) { return false; } };
  var lsGet = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  var lsSet = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };   // 'kzfr.' keys: never the backup, never a tab refresh

  // ---------- words people can't use in usernames, titles and notes (Apple 1.2: a filter, a report button, a block button) ----------
  var BAD = ['nigg', 'fagg', 'faggot', 'retard', 'kike', 'spic', 'chink', 'tranny', 'cunt', 'whore', 'slut', 'rape', 'nazi', 'hitler', 'kys', 'killyourself', 'pedo'];
  function clean(s) { var t = String(s || '').toLowerCase().replace(/[^a-z]/g, ''); return !BAD.some(function (w) { return t.indexOf(w) >= 0; }); }

  // ---------- the server ----------
  var sb = null, loading = null;
  function client() {
    if (window.__KZFR_FAKE) return Promise.resolve(null);
    if (sb) return Promise.resolve(sb);
    if (loading) return loading;
    loading = new Promise(function (res, rej) {
      var go = function () { try { sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: 'kzfr.auth' } }); res(sb); } catch (e) { rej(e); } };
      if (window.supabase && window.supabase.createClient) return go();
      var s = document.createElement('script'); s.src = '/core/sb-2454.js'; s.onload = go; s.onerror = function () { loading = null; rej(new Error('Could not load')); };
      (document.head || document.documentElement).appendChild(s);
    });
    return loading;
  }
  function F() { return window.__KZFR_FAKE; }
  // Dec 11: server errors become plain words (a raw "row-level security" message reached the screen)
  function nice(e) { var m = String((e && (e.message || e.error_description)) || '');
    if (/too many requests today/i.test(m)) return 'You’ve sent a lot of friend requests today. Try again tomorrow.';
    if (/too many reports/i.test(m)) return 'Thanks. We already have your reports for today.';
    if (/slow down/i.test(m)) return 'Slow down a little and try again in a bit.';
    if (/post day must be today/i.test(m)) return 'You can only post today’s day.';
    if (/duplicate key|profiles_username/i.test(m)) return 'That username is taken.';
    if (/fetch|network|Failed to|timeout|offline/i.test(m)) return 'Couldn’t reach Kaizen. Check your connection and try again.';
    if (/row-level security|violates|permission|JWT|policy|constraint|null value/i.test(m) || m.length > 90) return 'Something went wrong. Please try again.';
    return m || 'Something went wrong. Please try again.'; }
  function chk(r) { if (r && r.error) throw { message: nice(r.error), raw: r.error }; return r ? r.data : null; }
  function rpc(name, args) { if (F()) return Promise.resolve(F().rpc(name, args || {})); return client().then(function (c) { return c.rpc(name, args || {}); }).then(chk); }

  var me = null;   // { id } once signed in
  // Dec 12 · the founder: friend requests as phone notifications. Once you're signed in with a profile, the app is asked to register
  // this phone with Apple; it hands the phone's push address back here (window.__kzPushToken) and the server keeps it, so the
  // kz-push sender can reach you. The address is saved once per account and phone.
  var pushAsked = false;
  function pushHook(p) { if (p && p.id && !pushAsked) { pushAsked = true; try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'pushRegister' }); } catch (e) {} } return p; }
  window.__kzPushToken = function (tok, env) {
    if (!me || !me.id || !/^[0-9a-f]{32,200}$/i.test(String(tok))) return;
    var k = me.id + '|' + tok + '|' + env; if (lsGet('kzfr.pushk', '') === k) return;
    rpc('kz_set_push_token', { tok: tok, env: env === 'dev' ? 'dev' : 'prod' }).then(function () { lsSet('kzfr.pushk', k); }).catch(function () {});
  };
  // Dec 11 · the founder: setup no longer asks your name. Making your profile sets the name on Me (it's still editable there).
  function syncName(p) { try { if (p && p.display_name) localStorage.setItem('kz_username', JSON.stringify(String(p.display_name).slice(0, 20))); } catch (e) {} return p; }
  var API = {
    session: function () {
      if (F()) { me = F().session(); return Promise.resolve(me); }
      return client().then(function (c) { return c.auth.getSession(); }).then(function (r) { var s = r && r.data && r.data.session; me = s ? { id: s.user.id } : null; return me; });
    },
    // Apple's sheet (native) -> Supabase. In a browser (no app) it can't run.
    signIn: function () {
      if (F()) { me = F().signIn(); return Promise.resolve(me); }
      if (!native()) return Promise.reject({ apple: 'web', message: 'Sign in works in the Kaizen app.' });
      return new Promise(function (res, rej) {
        var K = window.KZ = window.KZ || {};
        if (!K.appleResult) K.appleResult = function (r) { var cb = K._appleCb; K._appleCb = null; if (cb) cb(r || {}); };
        K._appleCb = function (r) { if (r.error != null) rej({ apple: r.error, message: r.message }); else res(r); };
        post({ type: 'appleSignIn' });
      }).then(function (r) {
        if (r.givenName) lsSet('kzfr.given', r.givenName);
        return client().then(function (c) { return c.auth.signInWithIdToken({ provider: 'apple', token: r.idToken, nonce: r.rawNonce }); })
          .then(function (x) { if (x.error) throw x.error; me = { id: x.data.user.id };
            // Dec 13 · Apple requires the sign-in to be revoked when the account is deleted. Keep a token for that (server side only).
            if (r.authCode) client().then(function (c) { return c.functions.invoke('kz-siwa', { body: { code: r.authCode } }); }).catch(function () {});
            return me; });
      });
    },
    signOut: function () { me = null; lsSet('kzfr.profile', null); if (F()) { F().signOut(); return Promise.resolve(); } return client().then(function (c) { return c.auth.signOut(); }); },
    myProfile: function () {
      if (!me) return Promise.resolve(null);
      if (F()) { var fp = F().myProfile(); lsSet('kzfr.profile', fp); return Promise.resolve(pushHook(fp)); }
      return client().then(function (c) { return c.from('profiles').select('id,username,display_name,show_66').eq('id', me.id).maybeSingle(); }).then(chk)
        .then(function (p) { lsSet('kzfr.profile', p); return pushHook(p); });
    },
    usernameFree: function (u) { return rpc('kz_username_free', { u: u }); },
    createProfile: function (username, display) {
      if (F()) { var cp = F().createProfile(username, display); lsSet('kzfr.profile', cp); pushHook(cp); return Promise.resolve(syncName(cp)); }
      return client().then(function (c) { return c.from('profiles').insert({ id: me.id, username: username, display_name: display || '' }).select('id,username,display_name,show_66').single(); }).then(chk)
        .then(function (p) { lsSet('kzfr.profile', p); pushHook(p); return syncName(p); });
    },
    updateProfile: function (fields) {
      if (F()) return Promise.resolve(fields.display_name ? syncName(F().updateProfile(fields)) : F().updateProfile(fields));
      return client().then(function (c) { return c.from('profiles').update(fields).eq('id', me.id).select('id,username,display_name,show_66').single(); }).then(chk)
        .then(function (p) { lsSet('kzfr.profile', p); return fields.display_name ? syncName(p) : p; });
    },
    search: function (q) { return rpc('kz_search', { q: q }); },
    addFriend: function (id) { return rpc('kz_add_friend', { target: id }); },
    accept: function (id) { return rpc('kz_accept', { requester: id }); },
    remove: function (id) { return rpc('kz_remove_friend', { other: id }); },
    block: function (id) { return rpc('kz_block', { other: id }); },
    feed: function () { return rpc('kz_feed'); },
    // Dec 21: the kind of tree on each post. If the server doesn't have it yet, everyone sees the oak and we ask again tomorrow.
    trees: function (ids) { var d = new Date().toDateString(); if (!ids.length || lsGet('kzfr.notree', '') === d) return Promise.resolve([]); return Promise.resolve().then(function () { return rpc('kz_post_trees', { ids: ids }); }).catch(function () { lsSet('kzfr.notree', d); return []; }); },
    postTree: function (id) { var t = null; try { t = ((JSON.parse(localStorage.getItem('kz_water') || '{}').trees || []).filter(function (x) { return x.state === 'growing'; })[0] || {}).sp; } catch (e) {} if (!id || !t || F()) return; client().then(function (c) { return c.from('day_posts').update({ tree: t }).eq('id', id); }).catch(function () {}); },
    profile: function (id) { return rpc('kz_profile', { other: id }); },
    inbox: function () { return rpc('kz_inbox'); },
    friends: function (id) { return rpc('kz_friends', { other: id }); },   // Dec 12: a friend's (or your own) friends list
    // Dec 12 · the founder: a profile picture friends can see. A small 160 px JPEG, kept on the server with a version number;
    // phones ask which version each person has and only download pictures that changed.
    setAvatar: function (img) { return rpc('kz_set_avatar', { img: img || null }); },
    avatars: function (ids) { return rpc('kz_avatars', { ids: ids }); },
    avatarImgs: function (ids) { return rpc('kz_avatar_imgs', { ids: ids }); },
    react: function (postId, kind, on) {
      if (F()) return Promise.resolve(F().react(postId, kind, on));
      return client().then(function (c) {
        return on ? c.from('reactions').insert({ post_id: postId, from_user: me.id, kind: kind }) : c.from('reactions').delete().eq('post_id', postId).eq('from_user', me.id).eq('kind', kind);
      }).then(function (r) { if (r.error && r.error.code !== '23505') throw r.error; return true; });
    },
    report: function (userId, postId, reason) {
      if (F()) return Promise.resolve(F().report(userId, postId, reason));
      return client().then(function (c) { return c.from('reports').insert({ reporter: me.id, reported_user: userId, post_id: postId || null, reason: String(reason || '').slice(0, 500) }); }).then(chk);
    },
    postDay: function (p) {
      var row = { day: p.day, title: p.title, note: p.note || '', visibility: p.visibility || 'friends',
        habits_done: p.habits_done, habits_total: p.habits_total, steps_done: p.steps_done, steps_total: p.steps_total,
        todos_done: p.todos_done, todos_total: p.todos_total, quits_clean: p.quits_clean, quits_total: p.quits_total,
        streak: p.streak || 0, k66_day: p.k66_day || null };
      if (F()) return Promise.resolve(F().postDay(row));
      // Dec 11: the signed-in id comes from the session itself (it was empty when posting from Today before Feed had loaded)
      return client().then(function (c) { return c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; if (!u) throw { message: 'Sign in on the Feed tab first.' }; row.user_id = u.id;
        return c.from('day_posts').upsert(row, { onConflict: 'user_id,day' }).select('id').single(); }); }).then(chk).then(function (x) { if (row.k66_day) API.postTree(x && x.id); return x; });
    },
    deletePost: function (id) {
      if (F()) return Promise.resolve(F().deletePost(id));
      return client().then(function (c) { return c.from('day_posts').delete().eq('id', id).eq('user_id', me.id); }).then(chk);
    },
    // Dec 13 · the founder: unchecking the 66 takes that day's post down
    deleteDay: function (day) {
      if (F()) { var d = F(); return Promise.resolve(d.deleteDay ? d.deleteDay(day) : d.deletePost((d._db().posts.find(function (x) { return x.user_id === d._db().me && x.day === day; }) || {}).id)); }
      return client().then(function (c) { return c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; if (!u) return { data: null, error: null };
        return c.from('day_posts').delete().eq('user_id', u.id).eq('day', day); }); }).then(chk);
    },
    deleteAccount: function () {
      if (F()) { F().deleteAccount(); me = null; return Promise.resolve(); }
      // Dec 13: first tell Apple to revoke the Sign in with Apple link (never blocks the delete if Apple can't be reached)
      var revoke = client().then(function (c) { return c.functions.invoke('kz-siwa', { body: { revoke: true } }); }).catch(function () {});
      var cap = new Promise(function (r) { setTimeout(r, 6000); });
      return Promise.race([revoke, cap]).then(function () { return rpc('delete_my_account'); }).then(function () { return API.signOut(); });
    }
  };

  // ---------- today's numbers (read on Today, saved for the Feed and the post sheet) ----------
  function dayKey() { try { return window.KZ.key(window.KZ.today()); } catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); } }
  // Counted from Today's own rows (what you see is what's posted), each item once even if it shows twice (the 66 row)
  function counts() {
    var K = window.KZ || {}, kinds = {}, seen = {}, c = { hab: [0, 0], goal: [0, 0], todo: [0, 0], quit: [0, 0] };
    try { (K.goals ? K.goals() : []).forEach(function (g) { kinds[g.id] = K.isQuit && K.isQuit(g) ? 'quit' : g.kind === 'long' ? 'goal' : 'hab'; }); } catch (e) {}
    [].forEach.call(document.querySelectorAll('#kzt2 .kzt-ck[data-id]'), function (b) {
      var id = b.getAttribute('data-id'); if (seen[id]) return; seen[id] = 1;
      var k = b.getAttribute('data-kzt') === 't' ? 'todo' : (kinds[id] || 'hab');
      c[k][1]++; if (b.getAttribute('aria-pressed') === 'true') c[k][0]++;
    });
    return c;
  }
  function snapshot() {
    if (!document.getElementById('kzt2')) return lsGet('kzfr.today', null);
    var K = window.KZ || {}, cc = counts(), h = cc.hab, g = cc.goal, t = cc.todo, q = cc.quit, k66 = null, streak = 0;
    var k66live = false, k66today = false;
    try { var st = K.k66 && K.k66.state(); var run = st && st.run; if (run && run.state === 'live') { k66live = true; k66today = !!run.todayDone; if (run.covered > 0) k66 = Math.min(66, run.covered); }
      // Dec 21: the 66th check-off ends the run, so that last day never posted. It counts for the rest of today.
      else if (!run) { var rr = (st && st.runs) || [], lw = rr[rr.length - 1]; if (lw && lw.won && lw.end === dayKey() && K.isDone && K.isDone(lw.goal, lw.end)) { k66live = k66today = true; k66 = 66; } } } catch (e) {}
    try { if (K.showedUp && K.addDays) { var d = K.today(); for (var i = 0; i < 400; i++) { var k = K.key(d); if (K.showedUp(k)) streak++; else if (i > 0) break; d = K.addDays(d, -1); } } } catch (e) {}
    var o = { day: dayKey(), habits_done: h[0], habits_total: h[1], steps_done: g[0], steps_total: g[1], todos_done: t[0], todos_total: t[1], quits_clean: q[0], quits_total: q[1], k66_day: k66, streak: streak, k66_live: k66live, k66_today: k66today };   // k66_live / k66_today stay on the phone (postDay sends only its own list)
    var old = lsGet('kzfr.today', null); if (JSON.stringify(old) !== JSON.stringify(o)) { if (old && old.day && old.day !== o.day) lsSet('kzfr.prevday', old); lsSet('kzfr.today', o); }   // keep yesterday's last state for a missed 10 PM post
    return o;
  }
  function doneCount(s) { return s ? s.habits_done + s.steps_done + s.todos_done + s.quits_clean : 0; }
  function totalCount(s) { return s ? s.habits_total + s.steps_total + s.todos_total + s.quits_total : 0; }

  // ---------- shared look ----------
  var FONT = 'var(--kz-sans,-apple-system,system-ui,sans-serif)';
  var G = 'background:linear-gradient(180deg,#323235 0%,#232326 55%,#1D1D20 100%);border:1px solid rgba(255,255,255,.13);box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 -1px 0 rgba(0,0,0,.4),0 2px 8px rgba(0,0,0,.45)';
  var css = [
    '.kzfr-bars{display:flex;flex-direction:column;gap:9px;margin:12px 0 0}',
    '.kzfr-bar{display:grid;grid-template-columns:78px 1fr 38px;align-items:center;gap:10px;font:500 13px ' + FONT + ';color:#8E8E93}',
    '.kzfr-bar i{display:flex;gap:2px;height:8px}.kzfr-bar i b{flex:1;border-radius:2px;background:#2C2C2E}.kzfr-bar i b.on{background:#EBC055}',
    '.kzfr-bar em{font-style:normal;text-align:right;color:#fff;font-weight:600;font-variant-numeric:tabular-nums}',
    '.kzfr-ps{position:fixed;inset:0;z-index:2147483200;display:flex;align-items:flex-end;background:rgba(0,0,0,0);transition:background .25s;font-family:' + FONT + '}',
    '.kzfr-ps.in{background:rgba(0,0,0,.6)}',
    '.kzfr-ps .c{width:100%;max-height:92%;overflow:auto;background:#141416;border-radius:26px 26px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));color:#fff;transform:translateY(100%);transition:transform .38s cubic-bezier(.2,.9,.25,1)}',
    '.kzfr-ps.in .c{transform:none}',
    '.kzfr-ps .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}.kzfr-ps .hd b{font-size:17px}',
    '.kzfr-ps .hd button{background:none;border:0;font:500 16px ' + FONT + ';color:#8E8E93;padding:6px}.kzfr-ps .hd button.go{color:#EBC976;font-weight:700}.kzfr-ps .hd button.go[disabled]{color:#48484A}',
    '.kzfr-pvk{margin:2px 2px 8px;font-size:13px;font-weight:600;color:#8E8E93}',
    '.kzfr-prev{border-radius:22px;padding:16px 16px 14px;background:linear-gradient(160deg,rgba(235,192,85,.12),rgba(255,255,255,.035) 55%);border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}',
    '.kzfr-prev .pv-hd{display:flex;align-items:center;gap:10px}.kzfr-prev .pv-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:#2C2C2E;color:#fff;font:700 15px/1 inherit;font-style:normal}',
    '.kzfr-prev .pv-hd b{display:block;font-size:15px;font-weight:600;color:#fff}.kzfr-prev .pv-hd small{display:block;margin-top:1px;font-size:12.5px;color:#8E8E93}',
    '.kzfr-prev .pv-t{margin:12px 0 0;font-size:19px;font-weight:700;color:#fff;letter-spacing:-.01em}.kzfr-prev .pv-x{margin:4px 0 0;font-size:14.5px;color:rgba(235,235,245,.7);line-height:1.35}',
    // Dec 11 · the founder: a 66 day previews as the climb card friends get (same look as the Feed's)
    '.kzfr-prev .pc-k{margin:14px 0 0;font-size:13px;font-weight:700;color:#EBC055}.kzfr-prev .pc-d{display:flex;align-items:baseline;gap:8px;margin:4px 0 0}.kzfr-prev .pc-d b{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1;color:#fff}.kzfr-prev .pc-d span{font-size:16px;font-weight:600;color:#8E8E93}',
    '.kzfr-prev .pc-g{display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px;margin:14px 0 2px}.kzfr-prev .pc-g i{aspect-ratio:1;border-radius:4px;background:#232326}.kzfr-prev .pc-g i.on{background:#EBC055}.kzfr-prev .pc-g i.now{box-shadow:0 0 0 2px #fff}.kzfr-prev .pc-g i.top{background:#1C1C1E;box-shadow:inset 0 0 0 1.5px #D9B44A}',
    '.kzfr-prev small{display:block;font-size:12px;color:#8E8E93}.kzfr-prev .n{margin:12px 0 2px;font-size:24px;font-weight:800}.kzfr-prev .n span{font-size:14px;color:#8E8E93;font-weight:600}',
    '.kzfr-lab{display:block;margin:16px 2px 6px;font-size:13px;color:#8E8E93;font-weight:600}',
    '.kzfr-in{width:100%;box-sizing:border-box;border:0;border-radius:14px;background:#1C1C1E;color:#fff;font:400 16px ' + FONT + ';padding:14px;outline:0;-webkit-appearance:none}',
    'textarea.kzfr-in{min-height:84px;resize:none}',
    '.kzfr-seg{display:flex;gap:4px;padding:4px;border-radius:14px;background:#1C1C1E}.kzfr-seg button{flex:1;height:38px;border:0;border-radius:10px;background:none;color:#8E8E93;font:600 15px ' + FONT + '}',
    '.kzfr-seg button[aria-checked="true"]{background:#fff;color:#000}',
    '.kzfr-fine{margin:12px 2px 0;font-size:12.5px;color:#8E8E93;line-height:1.4}',
    '.kzfr-btn{display:block;width:100%;height:52px;margin-top:16px;border:0;border-radius:18px;background:linear-gradient(160deg,rgba(255,214,110,.62),rgba(235,192,85,.34) 55%,rgba(200,150,50,.26));color:#FFF7E0;box-shadow:inset 0 0 0 1px rgba(255,222,140,.65),inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.18),0 0 18px rgba(235,192,85,.28),0 8px 22px rgba(0,0,0,.4);font:700 17px ' + FONT + '}.kzfr-btn:active{opacity:.75}.kzfr-btn[disabled]{opacity:.45}',
    '.kzfr-err{margin:10px 2px 0;font-size:13px;color:#FF6961;min-height:1px}'
  ].join('\n');
  function style() { if (document.getElementById('kzfr-css')) return; var s = document.createElement('style'); s.id = 'kzfr-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  function bar(label, d, t) {
    if (!t) return '';
    var n = Math.min(t, 14), on = Math.round(d / t * n), segs = ''; for (var i = 0; i < n; i++) segs += '<b' + (i < on ? ' class="on"' : '') + '></b>';
    return '<div class="kzfr-bar"><span>' + label + '</span><i>' + segs + '</i><em>' + d + '/' + t + '</em></div>';
  }
  function bars(s) { return '<div class="kzfr-bars">' + bar('Habits', s.habits_done, s.habits_total) + bar('Goal steps', s.steps_done, s.steps_total) + bar('To-dos', s.todos_done, s.todos_total) + bar('Quits', s.quits_clean, s.quits_total) + '</div>'; }

  // ---------- Post your day (sheet) ----------
  function postSheet(snap, then) {
    style(); if (document.querySelector('.kzfr-ps')) return;
    snap = snap || snapshot(); if (!snap || doneCount(snap) < 1) return;
    var d = new Date(snap.day + 'T12:00:00'), when = d.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
    var full = doneCount(snap) >= totalCount(snap);
    var mp0 = lsGet('kzfr.mypost', null) || {}, mpT = mp0.day === snap.day ? (mp0.title || '') : '', mpN = mp0.day === snap.day ? (mp0.note || '') : '';
    var k66 = snap.k66_day || 0, cg = '';
    if (k66 && /^Day \d+ of 66$/.test(mpT)) mpT = '';   // the automatic title isn't shown on a climb card
    for (var ci = 1; ci <= 66; ci++) cg += '<i class="' + (ci < k66 ? 'on' : ci === k66 ? 'on now' : ci === 66 ? 'top' : '') + '" style="--kc:rgb(' + window.KZSUN(ci).join(',') + ')"></i>';
    var pvp = lsGet('kzfr.profile', null) || {}, pvName = String((me && me.username) || pvp.username || '');
    var el = document.createElement('div'); el.className = 'kzfr-ps'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Post your day');
    el.innerHTML = '<div class="c"><div class="hd"><button type="button" data-fr="x">Cancel</button><b>Post your day</b><button type="button" class="go" data-fr="go">Post</button></div>' +
      // Dec 11 · the founder: the preview looks like the post your friends will see (your name, the title as you type it, the counts)
      '<p class="kzfr-pvk">What friends see</p><div class="kzfr-prev"><div class="pv-hd"><i class="pv-av">' + esc(pvName.charAt(0).toUpperCase() || 'K') + '</i><div><b>' + esc(pvName ? '@' + pvName : 'You') + '</b><small>' + esc(when) + '</small></div></div>' +
      (k66 ? '<p class="pv-t"' + (mpT ? '' : ' hidden') + '>' + esc(mpT) + '</p><p class="pv-x"' + (mpN ? '' : ' hidden') + '>' + esc(mpN) + '</p><p class="pc-k">Focus Habit</p><div class="pc-d"><b>Day ' + k66 + '</b><span>of 66</span></div><div class="pc-g" aria-hidden="true">' + cg + '</div></div>' +
        '<label class="kzfr-lab" for="kzfr-t">Title (optional)</label><input id="kzfr-t" class="kzfr-in" maxlength="60" enterkeyhint="done" autocomplete="off" placeholder="Add a title" value="' + esc(mpT) + '">'
      : '<p class="pv-t">' + esc(mpT || (full ? 'Everything done today' : 'Locked in today')) + '</p><p class="pv-x"' + (mpN ? '' : ' hidden') + '>' + esc(mpN) + '</p><p class="n">' + doneCount(snap) + ' of ' + totalCount(snap) + ' <span>done</span></p>' + bars(snap) + '</div>' +
      '<label class="kzfr-lab" for="kzfr-t">Title</label><input id="kzfr-t" class="kzfr-in" maxlength="60" enterkeyhint="done" autocomplete="off" placeholder="' + (full ? 'Everything done today' : 'Locked in today') + '" value="' + esc(mpT || (full ? 'Everything done today' : '')) + '">') +
      '<label class="kzfr-lab" for="kzfr-n">How did today go? (optional)</label><textarea id="kzfr-n" class="kzfr-in" maxlength="280" enterkeyhint="done" placeholder="Early start, gym before class.">' + esc(mpN) + '</textarea>' +
      '<p class="kzfr-fine">' + (k66 ? 'Friends see your tree, like Day ' + k66 + ' of 66. The names of your habits, goals and to-dos never leave your phone.' : 'Only the counts go out. Names of your habits, goals and to-dos never leave your phone.') + '</p><p class="kzfr-err" data-fr="err"></p>' +
      '<button type="button" class="kzfr-btn" data-fr="go">Post</button></div>';
    document.body.appendChild(el); post({ type: 'pageScroll', on: false });
    // Dec 11 · the founder: Return closes the keyboard (there's little else to tap to close it); the preview follows what you type
    [].forEach.call(el.querySelectorAll('.kzfr-in'), function (inp) {
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); inp.blur(); } });
      inp.addEventListener('input', function () {
        var tv = el.querySelector('#kzfr-t'), nv = el.querySelector('#kzfr-n'), pt = el.querySelector('.pv-t'), px = el.querySelector('.pv-x');
        if (pt) { pt.textContent = k66 ? tv.value.trim() : (tv.value.trim() || tv.placeholder); if (k66) pt.hidden = !tv.value.trim(); } if (px) { px.textContent = nv.value.trim(); px.hidden = !nv.value.trim(); }
      });
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    var vis = lsGet('kzfr.private', false) ? 'private' : 'friends', busy = false;   // Dec 11 · the founder: no choice here; a private account (Profile settings) posts for you only
    var close = function (ok) { el.classList.remove('in'); post({ type: 'pageScroll', on: true }); setTimeout(function () { el.remove(); if (then) then(ok); }, 380); };
    el.addEventListener('click', function (e) {
      var t = e.target; if (t === el) return close(false);
      var a = t.closest('[data-fr]'); if (!a) return; var w = a.getAttribute('data-fr');
      if (w === 'x') return close(false);
      if (w === 'go' && !busy) {
        var title = el.querySelector('#kzfr-t').value.trim() || (k66 ? 'Day ' + k66 + ' of 66' : el.querySelector('#kzfr-t').placeholder), note = el.querySelector('#kzfr-n').value.trim(), err = el.querySelector('[data-fr="err"]');
        if (!clean(title) || !clean(note)) { err.textContent = 'Please keep it friendly. That wording isn’t allowed.'; return; }
        busy = true; [].forEach.call(el.querySelectorAll('[data-fr="go"]'), function (b) { b.disabled = true; });
        var p = {}; for (var k in snap) p[k] = snap[k]; p.title = title.slice(0, 60); p.note = note.slice(0, 280); p.visibility = vis;
        API.session().then(function (u) { if (!u) throw { message: 'Sign in on the Feed tab first.' }; return API.postDay(p); })
          .then(function () { lsSet('kzfr.posted', snap.day); lsSet('kzfr.mypost', { day: snap.day, title: p.title, note: p.note }); lsSet('kzfr.autoday', snap.day); post({ type: 'haptic', n: 2 }); close(true); })
          .catch(function (x) { busy = false; err.textContent = (x && x.message) || 'Couldn’t post. Check your connection and try again.'; [].forEach.call(el.querySelectorAll('[data-fr="go"]'), function (b) { b.disabled = false; }); });
      }
    });
  }

  // ---------- On Today: keep the snapshot fresh, and offer Post your day after the Tonight check-in ----------
  function onToday() {
    if (!document.getElementById('kzt2') && !/^\/(index(\.html)?)?$/.test(location.pathname)) return;
    var q = 0, soon = function () { if (!q) q = setTimeout(function () { q = 0; autoPost(snapshot()); }, 300); };
    ['kz:step', 'kz:changed', 'kz:goals', 'kz:k66'].forEach(function (ev) { document.addEventListener(ev, soon); });
    document.addEventListener('click', function (e) {
      // Dec 14 · the founder: the 66 card's own check-off (open or folded) and the Next up check count too, so unchecking the 66 takes the post down
      if (e.target.closest && e.target.closest('.kzt-ck, .kze-ock, .kze-mck, .kznx-ck')) { setTimeout(soon, 400); setTimeout(soon, 1600); }
      // the Tonight check-in's Save: then "Post your day", if they're signed in, it's on, and something got done
      if (e.target.closest && e.target.closest('.kztn-save')) setTimeout(function () {
        if (lsGet('kzfr.ask', true) === false || lsGet('kzfr.auto', true) !== false) return;   // auto-posting already shares the day
        var s = snapshot(); if (!s || !s.k66_live || !s.k66_today || lsGet('kzfr.posted', '') === s.day) return;   // Dec 11: only a checked-in 66 day is offered
        API.session().then(function (u) { if (u) postSheet(s); }).catch(function () {});
      }, 700);
    }, true);
    setTimeout(function () { autoPost(snapshot()); }, 1200);
  }
  // Dec 11 · the founder: your day posts by itself once a day at 10 PM (counts only, friends only, or only you with a private account),
  // so you have the evening to finish. It's one post: after it's up, later check-offs don't change it (Edit on Feed still can).
  // Apps can't run in the background on a schedule, so it posts the first time Kaizen is open from 10 PM until the day ends
  // (3 AM); if the app wasn't opened then, yesterday's day posts the next time you open it. Days with nothing done never post.
  var apT = 0;
  function hourNow() { return window.__kzfrHour != null ? window.__kzfrHour : new Date().getHours(); }
  function sendDay(snap) {
    var mp = lsGet('kzfr.mypost', null) || {}, mine = mp.day === snap.day, full = doneCount(snap) >= totalCount(snap);
    var p = {}; for (var k in snap) p[k] = snap[k];
    p.title = (mine && mp.title) || (snap.k66_day ? 'Day ' + snap.k66_day + ' of 66' : (full ? 'Everything done today' : 'Locked in today')); p.note = (mine && mp.note) || '';
    p.visibility = lsGet('kzfr.private', false) ? 'private' : 'friends';
    return API.session().then(function (u) { if (!u) return; return API.postDay(p).then(function () { lsSet('kzfr.autoday', snap.day); lsSet('kzfr.posted', snap.day); try { document.dispatchEvent(new CustomEvent('kzfr:posted')); } catch (e) {}
      // Dec 14 b · the founder: the 66 was unchecked while the post was still sending: take it straight back down
      var nw = null; try { nw = snapshot(); } catch (e) {} if (nw && nw.day === snap.day && nw.k66_live && !nw.k66_today) undoDay(snap.day); }); });
  }
  var undoing = '';
  function undoDay(day) {
    if (undoing === day) return; undoing = day;
    API.deleteDay(day).then(function () {
      if (lsGet('kzfr.autoday', '') === day) lsSet('kzfr.autoday', '');
      if (lsGet('kzfr.posted', '') === day) lsSet('kzfr.posted', '');
      var mp = lsGet('kzfr.mypost', null); if (mp && mp.day === day) lsSet('kzfr.mypost', null);
      try { document.dispatchEvent(new CustomEvent('kzfr:postgone', { detail: day })); } catch (e) {}
    }).catch(function () {}).then(function () { undoing = ''; });
  }
  function autoPost(snap) {
    if (lsGet('kzfr.auto', true) === false || !lsGet('kzfr.profile', null)) return;
    clearTimeout(apT);
    apT = setTimeout(function () {
      var posted = lsGet('kzfr.autoday', ''), prev = lsGet('kzfr.prevday', null);
      // a day that ended without its 10 PM post (the app wasn't open): post it now, frozen as it was at the end
      // Dec 11 · the founder: with a Focus Habit running, the day posts when you check off the 66, never at 10 PM.
      // A 66 day you didn't check off doesn't post. No challenge running: 10 PM as before.
      // Dec 11 (later) · the founder: one habit at a time. Only a checked-in 66 day posts; no 66 running, no post (no 10 PM day post).
      if (prev && prev.day && prev.day !== posted && prev.day !== lsGet('kzfr.posted', '') && prev.k66_live && prev.k66_today && (!snap || prev.day !== snap.day)) { sendDay(prev).catch(function () {}); return; }
      if (snap && snap.k66_live) {
        if (snap.k66_today && posted !== snap.day) sendDay(snap).catch(function () {});
        // Dec 13 · the founder: uncheck the 66 and today's post comes down (check it again and it posts again)
        else if (!snap.k66_today && (posted === snap.day || lsGet('kzfr.posted', '') === snap.day)) undoDay(snap.day);
        return;
      }
    }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onToday); else onToday();

  window.KZFR = { autoPost: autoPost, undoDay: undoDay, api: API, snapshot: snapshot, postSheet: postSheet, clean: clean, bars: bars, doneCount: doneCount, totalCount: totalCount, esc: esc, G: G, FONT: FONT, style: style, native: native, ls: { get: lsGet, set: lsSet }, me: function () { return me; } };
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzavfr-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: "make it so you can upload a profile picture that other people can see on your friend profile."
     One photo: the one on your Me card (kz_avatar). Once you have a friend profile it is shared, shrunk to 160 px.
     Removing it on Me removes it for friends too. On your own friend profile, tap your picture to change it.
     Anywhere a friend's initial shows (feed, profiles, lists, requests), their photo shows instead once they have one. */
  if (window.__kzavfr || !window.KZFR) return; window.__kzavfr = 1;
  var FR = window.KZFR, A = FR.api, ls = FR.ls;
  var cache = ls.get('kzfr.av', {}) || {}, checked = {}, queue = {}, qt = 0;
  function local() { try { var v = localStorage.getItem('kz_avatar'); return v ? JSON.parse(v) || '' : ''; } catch (e) { return ''; } }
  function myId() { var m = FR.me(); var p = ls.get('kzfr.profile', null); return (m && p && p.id === m.id) ? m.id : null; }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i += 7) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + ':' + s.length; }
  function shrink(src, S) {
    return new Promise(function (res) {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement('canvas'); c.width = c.height = S; var x = c.getContext('2d');
        var s = Math.min(img.naturalWidth, img.naturalHeight); x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, S, S);
        var q = 0.82, out = c.toDataURL('image/jpeg', q); while (out.length > 58000 && q > 0.3) { q -= 0.15; out = c.toDataURL('image/jpeg', q); }
        res(out);
      };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }
  var syncing = false;
  function syncMine() {
    var id = myId(); if (!id || syncing) return;
    var l = local(), key = id + '|' + (l ? hash(l) : '-');
    if (l && ls.get('kzfr.avsent', '') === key) return;   // Dec 15: with no photo on the phone, the minute timer below decides
    // Dec 13 · the founder: after Delete my data (or anything else that empties this phone) the photo came off his profile too.
    // An empty phone never takes the photo off the server any more. Only "Remove photo" on Me does (it leaves a note,
    // kzfr.avrm). Otherwise the photo saved on the server comes back down to this phone.
    if (!l) {
      var rm = false; try { rm = localStorage.getItem('kzfr.avrm') === '1'; } catch (e) {}
      // Dec 15 · the founder: after a reinstall his photo never came back. The first check ran the moment he signed in, before the
      // server let this phone read it; the empty answer was remembered for good. An empty answer now gets retried a minute later.
      if (!rm && Date.now() - (+ls.get('kzfr.avtry', 0) || 0) < 60000) return;
      if (!rm) { ls.set('kzfr.avtry', Date.now());
        syncing = true;
        A.avatarImgs([id]).then(function (rs) {
          var r = (rs || [])[0];
          if (r && r.img) {
            try { if (window.KZ && window.KZ.set) window.KZ.set('avatar', r.img); else localStorage.setItem('kz_avatar', JSON.stringify(r.img)); } catch (e) {}
            cache[id] = { v: r.v, img: r.img }; ls.set('kzfr.av', cache);
            ls.set('kzfr.avsent', id + '|' + hash(r.img));
          }
          paint();
        }).catch(function () {}).then(function () { syncing = false; });
        return;
      }
    }
    syncing = true;
    (l ? shrink(l, 160) : Promise.resolve(null)).then(function (img) {
      if (l && !img) throw 0;
      return A.setAvatar(img).then(function (v) {
        ls.set('kzfr.avsent', key);
        if (img) cache[id] = { v: v, img: img }; else delete cache[id];
        try { localStorage.removeItem('kzfr.avrm'); } catch (e) {}
        ls.set('kzfr.av', cache); paint();
      });
    }).catch(function () {}).then(function () { syncing = false; });
  }
  function paint() {
    var me = myId(), mine = local();
    [].forEach.call(document.querySelectorAll('[data-avu]'), function (el) {
      var id = el.getAttribute('data-avu'), u = (id && id === me && mine) ? mine : (cache[id] && cache[id].img) || '';
      var bg = u ? 'url("' + u + '")' : '';
      if (el.__bg !== bg) { el.__bg = bg; el.style.backgroundImage = bg; el.classList.toggle('on', !!u); }
      var host = el.parentElement; if (host) { host.classList.toggle('kzav-has', !!u); host.classList.toggle('kzav-me', !!me && id === me && host.classList.contains('fd-av') && !!host.closest('.fd-pf .who')); }
      if (id && id !== me && !checked[id]) queue[id] = 1;
    });
    // the "Post your day" preview shows your photo too
    [].forEach.call(document.querySelectorAll('.kzfr-prev .pv-av'), function (el) {
      var bg = (me && mine) ? 'url("' + mine + '")' : '';
      if (el.__bg !== bg) { el.__bg = bg; el.style.backgroundImage = bg; el.style.backgroundSize = bg ? 'cover' : ''; el.style.backgroundPosition = 'center'; el.style.color = bg ? 'transparent' : ''; }
    });
    if (Object.keys(queue).length && !qt) qt = setTimeout(fetchNew, 250);
  }
  function fetchNew() {
    qt = 0; var ids = Object.keys(queue).slice(0, 200); ids.forEach(function (i) { delete queue[i]; checked[i] = 1; });
    if (!ids.length || !FR.me()) return;
    A.avatars(ids).then(function (rows) {
      var need = [], seen = {};
      (rows || []).forEach(function (r) { seen[r.id] = 1; if (!r.v) delete cache[r.id]; else if (!cache[r.id] || cache[r.id].v !== r.v) need.push(r.id); });
      ids.forEach(function (i) { if (!seen[i]) delete cache[i]; });
      var chunks = []; for (var i = 0; i < need.length; i += 40) chunks.push(need.slice(i, i + 40));
      return Promise.all(chunks.map(function (c) { return A.avatarImgs(c).then(function (rs) { (rs || []).forEach(function (r) { if (r.img) cache[r.id] = { v: r.v, img: r.img }; }); }); }));
    }).then(function () { ls.set('kzfr.av', cache); paint(); }).catch(function () { ids.forEach(function (i) { delete checked[i]; }); });
  }
  // your own friend profile: tap your picture to pick a new one
  var inp = null;
  function pick() {
    if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.style.display = 'none'; document.body.appendChild(inp);
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return; var url = URL.createObjectURL(f);
        shrink(url, 256).then(function (d) {
          URL.revokeObjectURL(url); inp.value = ''; if (!d) return;
          try { if (window.KZ && window.KZ.set) window.KZ.set('avatar', d); else localStorage.setItem('kz_avatar', JSON.stringify(d)); } catch (e) {}
          try { localStorage.removeItem('kzfr.avrm'); } catch (e) {}
          paint(); syncMine();
        });
      });
    }
    inp.click();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.fd-pf .kzav-me'); if (!a) return;
    e.preventDefault(); e.stopPropagation(); pick();
  }, true);
  FR.avatars = { paint: paint, sync: syncMine, cache: function () { return cache; } };
  var raf = 0;
  function start() {
    new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); syncMine(); }); }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('storage', function (e) { if (e.key === 'kz_avatar') { paint(); syncMine(); } });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { checked = {}; paint(); syncMine(); } });
    paint(); setTimeout(syncMine, 1500);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzpvsq-1212 ==== */ ;try{(function(){
  /* Dec 12 · the founder: the squares in "Post your day" look like Today's 66 card (Ember: rounded, orange glow, newest brightest).
     No white ring on today's square and no gold ring on day 66. */
  if (window.__kzpvsq) return; window.__kzpvsq = 1;
  var Q = ':not(' + Array(760).join('#Q') + ')', S = 'html body' + Q + ' ';
  var st = document.createElement('style'); st.id = 'kzpvsq-1212';
  st.textContent =
    S + '.kzfr-prev .pc-g{gap:4px!important}' +
    S + '.kzfr-prev .pc-g i,' + S + '.kzfr-prev .pc-g i.now,' + S + '.kzfr-prev .pc-g i.top{border-radius:5px!important;background:#232326!important;box-shadow:none!important}' +
    S + '.kzfr-prev .pc-g i.on,' + S + '.kzfr-prev .pc-g i.on.now,' + S + '.kzfr-prev .pc-g i.on.top{background:var(--kc,#24B2FF)!important;background-image:none!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 0 calc(3px + var(--kzi,5) * 2px) rgba(235,192,85,.55)!important;opacity:calc(.55 + var(--kzi,5) * .09)!important}';
  (document.head || document.documentElement).appendChild(st);
  function ember() {
    [].forEach.call(document.querySelectorAll('.kzfr-prev .pc-g'), function (g) {
      var cells = g.children, last = -1, i;
      for (i = 0; i < cells.length; i++) if (cells[i].classList.contains('on')) last = i;
      for (i = 0; i < cells.length; i++) { var c = cells[i], v = c.classList.contains('on') ? String(Math.max(0, 5 - (last - i))) : ''; if (c.style.getPropertyValue('--kzi') !== v) { if (v) c.style.setProperty('--kzi', v); else c.style.removeProperty('--kzi'); } }
    });
  }
  var raf = 0;
  function start() { new MutationObserver(function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (document.querySelector('.kzfr-prev')) ember(); }); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();}catch(e){setTimeout(function(){throw e},0)}

/* ==== kzwidget-1214 ==== */ ;try{(function(){
  /* Dec 14 · the founder: Home Screen widgets. Today hands the phone a few numbers whenever they change: the 66 day count,
     how much of today is done, and what's next. They stay on the phone (the widget reads them; nothing goes online). */
  if (window.__kzwg) return; window.__kzwg = 1;
  var last = '';
  var CPS = [7, 11, 22, 33, 44, 55], MEDALS = [3, 6, 14, 25, 40, 50, 66, 90, 120, 150, 180, 210, 250, 330, 365];
  function txt(e) { return e ? String(e.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  // Dec 14 b · the founder ("make the widgets", "you can check them off in the widgets"): the widgets now get every row on Today
  // (what it is, whether it's done, its area colour and streak), the quits, tonight's journal prompt and the Me line.
  function rows() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('#kzt2 li.kzt-row[data-k]'), function (li) {
      var k = li.getAttribute('data-k') || '', sec = k.split(':')[0], ck = li.querySelector('.kzt-ck'); if (!ck) return;
      var b = li.querySelector('.kzt-tx b'), sm = li.querySelector('.kzt-tx small'), tm = li.querySelector('.kzt-time, .kzt-when, time');
      var col = (li.style.getPropertyValue('--kzc') || getComputedStyle(li).getPropertyValue('--kzc') || '').trim();
      var fl = parseInt(li.getAttribute('data-kzs') || '0', 10) || 0;
      out.push({ k: k, sec: sec, id: ck.getAttribute('data-id') || '', t: txt(b).slice(0, 60), sub: txt(sm).slice(0, 40), time: txt(tm).slice(0, 20),
        on: ck.getAttribute('aria-pressed') === 'true', col: /^#[0-9a-f]{3,8}$/i.test(col) ? col : '', fl: fl });
    });
    return out.slice(0, 40);
  }
  function quits() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll('.kzq-row[data-q]'), function (r) {
      var id = r.getAttribute('data-q'), em = txt(r.querySelector('em')), m = em.match(/(\d+)\s+days?\s+clean/i), st = txt(r.querySelector('.kzq-st'));
      out.push({ id: id, t: txt(r.querySelector('b')).slice(0, 60), days: m ? +m[1] : 0, ans: /clean today/i.test(st) ? 'clean' : (st ? 'slip' : '') });
    });
    return out.slice(0, 4);
  }
  function treeSp() { try { var l = window.KZ.get('water', {}).trees || [], c = l.filter(function (x) { return x.state === 'growing'; })[0] || l.filter(function (x) { return x.state === 'finished'; }).pop(); return c ? c.sp : 'oak'; } catch (e) { return 'oak'; } }
  // Dec 22 (the founder): the quote of the day widget. A month ahead, so it changes every day even if Kaizen stays closed.
  function quotes() { var K = window.KZ, o = [], q; if (window.KZquoteAt) for (var i = 0; i < 30; i++) { q = window.KZquoteAt(K.key(K.addDays(K.today(), i))); if (q) o.push(q); } return o; }
  function pack() {
    var FR = window.KZFR, K = window.KZ; if (!FR || !FR.snapshot || !K || !document.getElementById('kzt2')) return null;
    var s = FR.snapshot(); if (!s) return null;
    var name = '', note = '';
    try { var st = K.k66 && K.k66.state(), run = st && st.run; if (run && run.goal) { var gs = (K.allGoals ? K.allGoals() : K.goals()) || []; for (var i = 0; i < gs.length; i++) if (gs[i].id === run.goal) { name = gs[i].name || gs[i].title || ''; note = gs[i].step || gs[i].why || ''; break; } } } catch (e) {}
    var it = rows(), q = quits(), nextIt = null;
    for (var a = 0; a < it.length; a++) if (!it[a].on && it[a].sec === 'todo') { nextIt = it[a]; break; }
    if (!nextIt) for (a = 0; a < it.length; a++) if (!it[a].on) { nextIt = it[a]; break; }
    var k66 = s.k66_day || 0, nm = 0;
    // Dec 21: a finished tree stays full on the widget for a week too, like the card on Today
    if (!k66 && !s.k66_live) try { var kr = (K.get('k66', null) || {}), lw = (kr.runs || [])[(kr.runs || []).length - 1]; if (!kr.run && lw && lw.won && lw.end > K.key(K.addDays(K.today(), -7))) k66 = 66; } catch (e) {} for (a = 0; a < MEDALS.length; a++) if (MEDALS[a] > (s.streak || 0)) { nm = MEDALS[a]; break; }
    var pr = document.querySelector('.kztn-t'), prompt = pr ? String(pr.firstChild && pr.firstChild.nodeType === 3 ? pr.firstChild.textContent : txt(pr)).trim() : '';
    var bio = ''; try { bio = String(K.get('bio', '') || '').trim(); } catch (e) {}
    return { day: s.day, done: (s.habits_done || 0) + (s.steps_done || 0) + (s.todos_done || 0) + (s.quits_clean || 0),
      total: (s.habits_total || 0) + (s.steps_total || 0) + (s.todos_total || 0) + (s.quits_total || 0),
      tree: treeSp(), k66: k66, k66Live: !!s.k66_live, k66Today: !!s.k66_today, k66Name: String(name).slice(0, 60), k66Note: String(note).slice(0, 70), streak: s.streak || 0,
      next: nextIt ? nextIt.t : '', nextWhen: nextIt ? (nextIt.time || nextIt.sub || '') : '',
      items: it, quits: q, prompt: prompt.slice(0, 120), bio: bio.slice(0, 140), nextMedal: nm, cps: CPS, quotes: quotes() };
  }
  // Check-offs made on the widgets while Kaizen was closed: the app hands them over when it opens and they're done
  // here exactly as if tapped (only when the row isn't already in that state).
  window.__kzWG = { apply: function (ops) {
    if (!document.getElementById('kzt2')) return -1;
    var n = 0;
    (ops || []).forEach(function (o) {
      try {
        if (o.q) { var b = document.querySelector(o.a === 'slip' ? '[data-q-slip="' + o.q + '"]' : '[data-q-clean="' + o.q + '"]'); if (b) { b.click(); n++; } return; }
        var li = document.querySelector('#kzt2 li.kzt-row[data-k="' + String(o.k).replace(/"/g, '') + '"]'), ck = li && li.querySelector('.kzt-ck');
        if (ck && (ck.getAttribute('aria-pressed') === 'true') !== !!o.on) { ck.click(); n++; }
      } catch (e) {}
    });
    setTimeout(send, 600); return n;
  } };
  function send() {
    var d; try { d = pack(); } catch (e) { return; } if (!d) return;
    var j = JSON.stringify(d); if (j === last) return; last = j;
    try { window.webkit.messageHandlers.kaizen.postMessage({ type: 'widget', json: j }); } catch (e) {}
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(send, 700); }
  function start() {
    if (!window.KZ) { setTimeout(start, 400); return; }
    soon(); (window.KZwatch || function (f) { setInterval(f, 2000); })(soon);
    document.addEventListener('click', function () { setTimeout(soon, 300); }, true);
    document.addEventListener('visibilitychange', function () { if (document.hidden) send(); else soon(); });
    addEventListener('pagehide', send);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();}catch(e){setTimeout(function(){throw e},0)}
