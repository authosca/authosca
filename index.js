(() => {
  'use strict';

  const SUPABASE_URL = 'https://nxmrdvivltobtdfanojc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_8oxUZfPdEsNaRd8ipIh1jw_0LyUtnfu';
  window.AUTHOSCA = { SUPABASE_URL, SUPABASE_KEY };

  const sb = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

  const body = document.body;
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  const legal = { terms: '/terms', certificates: '/certificates', policies: '/policies' };
  if (legal[location.hash.slice(1)]) location.replace(legal[location.hash.slice(1)]);

  const providerBtns = document.querySelectorAll('[data-provider]');
  const logoutBtn = $('logoutBtn');

  const toggles = [$('cardToggle'), $('setToggle')];
  let user = null;
  let timer = null;
  let ticker = null;
  let cardId = null;
  let cardActive = false;

  const REQ_TTL = 60 * 1000; // a request can be answered for 1 minute at most
  const POLL_MS = 3000;

  // ---- splash ----
  const root = document.documentElement;
  const splash = $('splash');
  const MIN_SPLASH = 400;   // avoid a flash when everything is instant
  const MAX_SPLASH = 6000;  // never get stuck
  const showSplash = () => { splash.style.transition = ''; root.classList.add('splash-on'); };
  const hideSplash = () => root.classList.remove('splash-on');            // fades out
  const hideSplashNow = () => { splash.style.transition = 'none'; root.classList.remove('splash-on'); }; // auth page: no fade
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const displayName = () => {
    const m = user.user_metadata || {};
    return m.full_name || m.name || m.user_name || (user.email || '').split('@')[0] || 'Friend';
  };
  const initials = (name) => {
    const w = name.split(/\s+/).filter(Boolean);
    return ((w[0] ? Array.from(w[0])[0] : '?') + (w[1] ? Array.from(w[1])[0] : '')).toUpperCase();
  };
  const greeting = () => {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening';
  };
  const fmtDate = (v) => {
    const t = Date.parse(v);
    return t ? new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '\u2014';
  };
  const fmtTime = (t) => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const providerLabel = (p) => ({ google: 'Google', github: 'GitHub' }[p] || (p ? p[0].toUpperCase() + p.slice(1) : '\u2014'));

  async function call(action, extra) {
    if (!sb) return { error: 'offline' };
    const { data, error } = await sb.functions.invoke('authosca', { body: { action, ...extra } });
    if (error) return { error: error.message };
    return data || {};
  }

  // =========================================================
  // Side navigation: Settings (left) and Notifications (right)
  // =========================================================
  const scrim = $('scrim');
  const drawers = { settings: $('settings'), notifications: $('notifs') };
  const openers = { settings: $('profileBtn'), notifications: $('bell') };
  const behind = [document.querySelector('.app-hd'), document.querySelector('.wrap')];
  let openKey = null;

  function openDrawer(key) {
    if (!user || openKey === key) return;
    if (openKey) closeDrawer(true);
    openKey = key;
    const d = drawers[key];
    d.removeAttribute('inert');
    d.setAttribute('aria-hidden', 'false');
    d.classList.remove('dragging');
    d.style.transform = '';
    behind.forEach((n) => n && n.setAttribute('inert', ''));
    openers[key].setAttribute('aria-expanded', 'true');
    body.classList.add('drawer-open');
    d.classList.add('open');
    if (key === 'notifications') loadRequests();
    const x = d.querySelector('[data-close]');
    if (x) x.focus({ preventScroll: true });
  }

  function closeDrawer(skipFocus) {
    if (!openKey) return;
    const key = openKey;
    const d = drawers[key];
    openKey = null;
    d.classList.remove('open', 'dragging');
    d.style.transform = '';
    d.setAttribute('aria-hidden', 'true');
    d.setAttribute('inert', '');
    behind.forEach((n) => n && n.removeAttribute('inert'));
    openers[key].setAttribute('aria-expanded', 'false');
    body.classList.remove('drawer-open');
    scrim.style.opacity = '';
    scrim.style.transition = '';
    if (!skipFocus) openers[key].focus({ preventScroll: true });
  }

  openers.settings.addEventListener('click', () => openDrawer('settings'));
  openers.notifications.addEventListener('click', () => openDrawer('notifications'));
  scrim.addEventListener('click', () => closeDrawer());
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeDrawer()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  // Swipe a drawer back toward its edge to close it
  function enableSwipe(d, dir) { // dir: -1 = left drawer (swipe left), 1 = right drawer (swipe right)
    let sx = 0, sy = 0, w = 0, pull = 0, tracking = false, locked = false;
    const finish = () => {
      if (!tracking) return;
      tracking = false;
      if (!locked) return;
      locked = false;
      d.classList.remove('dragging');
      scrim.style.transition = '';
      if (pull > w * 0.3) closeDrawer();
      else { d.style.transform = ''; scrim.style.opacity = ''; }
    };
    d.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      w = d.offsetWidth || 1;
      pull = 0;
      tracking = true;
      locked = false;
    }, { passive: true });
    d.addEventListener('touchmove', (e) => {
      if (!tracking) return;
      const mx = e.touches[0].clientX - sx;
      const my = e.touches[0].clientY - sy;
      if (!locked) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        if (Math.abs(my) > Math.abs(mx) || mx * dir <= 0) { tracking = false; return; }
        locked = true;
        d.classList.add('dragging');
        scrim.style.transition = 'none';
      }
      pull = Math.min(w, Math.max(0, mx * dir));
      d.style.transform = 'translateX(' + dir * pull + 'px)';
      scrim.style.opacity = String(1 - pull / w);
    }, { passive: true });
    d.addEventListener('touchend', finish);
    d.addEventListener('touchcancel', finish);
  }
  enableSwipe(drawers.settings, -1);
  enableSwipe(drawers.notifications, 1);

  // =========================================================
  // Notifications: requests with a countdown + recent activity
  // =========================================================
  const reqList = $('reqList');
  const reqEls = new Map(); // request id -> { li, app, deadline, time, bar }
  let activity = [];

  const deadlineOf = (r) => {
    const created = Date.parse(r.created_at);
    let d = (isNaN(created) ? Date.now() : created) + REQ_TTL;
    const exp = Date.parse(r.expires_at);
    if (!isNaN(exp)) d = Math.min(d, exp);
    return d;
  };
  const clock = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  function refreshNotifState() {
    const n = reqEls.size;
    $('bell').classList.toggle('has', n > 0);
    $('reqEmpty').hidden = n > 0;
    const c = $('reqCount');
    c.hidden = n === 0;
    c.textContent = String(n);
  }

  function renderActivity() {
    const ul = $('actList');
    ul.replaceChildren();
    $('actEmpty').hidden = activity.length > 0;
    activity.forEach((a) => {
      const li = el('li', 'act');
      li.appendChild(el('span', 'act-dot ' + a.status));
      li.appendChild(el('span', 'act-text', a.app + ' \u00b7 ' + a.label));
      li.appendChild(el('span', 'act-time', fmtTime(a.at)));
      ul.appendChild(li);
    });
  }

  function addActivity(app, status, detail) {
    const label = { approved: 'Approved', denied: 'Denied', expired: 'Expired' }[status] + (detail ? ' (' + detail + ')' : '');
    activity.unshift({ app, status, label, at: Date.now() });
    activity = activity.slice(0, 8);
    renderActivity();
  }

  function dropRequest(id) {
    const o = reqEls.get(id);
    if (!o) return;
    o.li.remove();
    reqEls.delete(id);
  }

  function buildRequest(r) {
    const li = el('li', 'req');
    const top = el('div', 'req-top');
    top.appendChild(el('div', 'req-app', r.app_name));
    const time = el('div', 'req-time');
    top.appendChild(time);
    li.appendChild(top);
    li.appendChild(el('div', 'req-meta', 'From ' + ([r.origin, r.ip].filter(Boolean).join(' \u00b7 ') || 'unknown location')));

    const boxes = [];
    const scopes = el('div', 'req-scopes');
    (r.scopes || []).forEach((s) => {
      const label = el('label', 'scope');
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = true;
      cb.value = s;
      boxes.push(cb);
      label.append(cb, document.createTextNode(s));
      scopes.appendChild(label);
    });
    li.appendChild(scopes);

    const note = el('p', 'req-note');
    note.hidden = true;
    const row = el('div', 'panel-actions');
    const yes = el('button', 'btn btn-dark sm', 'Yes');
    const no = el('button', 'btn btn-dark sm', 'No');
    yes.type = 'button';
    no.type = 'button';
    row.append(yes, no);
    li.append(row, note);

    const bar = el('div', 'req-bar');
    bar.appendChild(document.createElement('i'));
    li.appendChild(bar);

    const answer = async (approve) => {
      yes.disabled = true;
      no.disabled = true;
      note.hidden = true;
      const granted = approve ? boxes.filter((b) => b.checked).map((b) => b.value) : [];
      const d = await call('respond', { request_id: r.id, approve, scopes: granted });
      if (!user) return;
      if (d.error) {
        // Expired or answered elsewhere? The next fetch will drop it; otherwise let the user retry.
        await loadRequests();
        const o = reqEls.get(r.id);
        if (o) {
          yes.disabled = false;
          no.disabled = false;
          note.textContent = 'Could not send your answer. Try again.';
          note.hidden = false;
        }
        return;
      }
      addActivity(r.app_name, approve ? 'approved' : 'denied', approve ? (d.granted || granted).join(', ') || 'nothing shared' : '');
      dropRequest(r.id);
      refreshNotifState();
      loadRequests();
    };
    yes.addEventListener('click', () => answer(true));
    no.addEventListener('click', () => answer(false));

    return { li, app: r.app_name, deadline: deadlineOf(r), time, bar };
  }

  function paintCountdown(o, now) {
    const rem = o.deadline - now;
    o.time.textContent = clock(rem) + ' left';
    const low = rem <= 10000;
    o.time.classList.toggle('low', low);
    o.bar.classList.toggle('low', low);
    o.bar.firstChild.style.width = Math.max(0, Math.min(100, (rem / REQ_TTL) * 100)) + '%';
  }

  function renderRequests(list) {
    const now = Date.now();
    const live = list.filter((r) => deadlineOf(r) > now);
    const ids = new Set(live.map((r) => r.id));

    // Gone from the server: answered elsewhere or expired
    [...reqEls.keys()].forEach((id) => {
      if (ids.has(id)) return;
      const o = reqEls.get(id);
      if (o.deadline <= now) addActivity(o.app, 'expired');
      dropRequest(id);
    });

    // Newest first: prepend new ones from oldest to newest, leaving existing items untouched
    [...live].reverse().forEach((r) => {
      if (reqEls.has(r.id)) return;
      const o = buildRequest(r);
      paintCountdown(o, now);
      reqEls.set(r.id, o);
      reqList.prepend(o.li);
    });
    refreshNotifState();
  }

  function tick() {
    const now = Date.now();
    reqEls.forEach((o, id) => {
      if (o.deadline <= now) {
        addActivity(o.app, 'expired');
        dropRequest(id);
      } else {
        paintCountdown(o, now);
      }
    });
    refreshNotifState();
  }

  async function loadRequests() {
    if (!user) return;
    const uid = user.id;
    const d = await call('pending');
    if (!user || user.id !== uid || d.error) return;
    renderRequests(d.requests || []);
  }

  function resetNotifications() {
    reqEls.clear();
    reqList.replaceChildren();
    activity = [];
    renderActivity();
    refreshNotifState();
  }

  // =========================================================
  // Authcard
  // =========================================================
  function showQr(text) {
    const box = $('cardQr');
    box.replaceChildren();
    box.hidden = true;
    if (!text || typeof window.qrcode !== 'function') return;
    try {
      const qr = window.qrcode(0, 'L');
      qr.addData(text, 'Alphanumeric');
      qr.make();
      const n = qr.getModuleCount();
      const q = 3; // quiet zone, in modules
      let d = '';
      for (let r = 0; r < n; r++)
        for (let c = 0; c < n; c++)
          if (qr.isDark(r, c)) d += 'M' + (c + q) + ' ' + (r + q) + 'h1v1h-1z';
      const NS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + (n + q * 2) + ' ' + (n + q * 2));
      svg.setAttribute('shape-rendering', 'crispEdges');
      svg.setAttribute('aria-hidden', 'true');
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', '#121514');
      svg.appendChild(p);
      box.appendChild(svg);
      box.hidden = false;
    } catch (_) {}
  }

  async function loadCard() {
    if (!user) return;
    const uid = user.id;
    const d = await call('card');
    if (!user || user.id !== uid) return;
    if (d.error) {
      showQr(null);
      return;
    }
    cardId = d.card_id;
    showQr(d.card_id);
    setActive(d.status === 'enabled');
    toggles.forEach((t) => { t.disabled = false; });
    $('setCardId').textContent = '\u2022\u2022\u2022\u2022 ' + String(cardId).slice(-4);
    $('setIssued').textContent = fmtDate(d.created_at);
    $('copyCard').disabled = false;
    await loadRequests();
  }

  // Reflect the card state on both switches (card pill + settings)
  function setActive(on) {
    cardActive = on;
    toggles.forEach((t) => {
      t.setAttribute('aria-checked', String(on));
      t.setAttribute('aria-label', on ? 'Card enabled, tap to disable' : 'Card disabled, tap to enable');
    });
  }

  async function flipCard() {
    if (!cardId) return;
    const next = !cardActive;
    const uid = user && user.id;
    toggles.forEach((t) => { t.disabled = true; });
    setActive(next);
    const d = await call('set_status', { enabled: next });
    if (!user || user.id !== uid) return;
    if (d.error) setActive(!next); // roll back if the server refused
    toggles.forEach((t) => { t.disabled = false; });
  }
  toggles.forEach((t) => t.addEventListener('click', flipCard));

  $('copyCard').addEventListener('click', async (e) => {
    if (!cardId) return;
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(cardId);
      b.textContent = 'Copied';
    } catch (_) {
      b.textContent = 'Copy failed';
    }
    setTimeout(() => { b.textContent = 'Copy'; }, 1500);
  });

  function startPolling() {
    stopPolling();
    timer = setInterval(() => { if (!document.hidden) loadRequests(); }, POLL_MS);
    ticker = setInterval(tick, 1000);
  }
  function stopPolling() {
    if (timer) clearInterval(timer);
    if (ticker) clearInterval(ticker);
    timer = null;
    ticker = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && user) { tick(); loadRequests(); }
  });

  // =========================================================
  // Render + auth
  // =========================================================
  function paintAvatar(av, name, url) {
    const fallback = () => { av.replaceChildren(); av.textContent = initials(name); };
    av.replaceChildren();
    if (typeof url === 'string' && /^https:\/\//i.test(url)) {
      return new Promise((resolve) => {
        const img = new Image();
        img.alt = '';
        img.referrerPolicy = 'no-referrer';
        img.onload = resolve;
        img.onerror = () => { fallback(); resolve(); };
        img.src = url;
        av.appendChild(img);
      });
    }
    fallback();
    return Promise.resolve();
  }

  function render() {
    const name = displayName();
    const meta = user.user_metadata || {};
    const url = meta.avatar_url || meta.picture;

    $('greet').textContent = greeting();
    $('hdName').textContent = name;
    $('cardName').textContent = name;
    $('setName').textContent = name;
    $('setEmail').textContent = user.email || '';
    $('setProvider').textContent = providerLabel(user.app_metadata && user.app_metadata.provider);
    $('setSince').textContent = fmtDate(user.created_at);
    $('setCardId').textContent = '\u2014';
    $('setIssued').textContent = '\u2014';
    $('copyCard').disabled = true;
    cardId = null;
    toggles.forEach((t) => { t.disabled = true; });
    showQr(null);
    setActive(false);
    resetNotifications();

    paintAvatar($('setAvatar'), name, url);
    return paintAvatar($('avatar'), name, url);
  }

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
        closeDrawer(true);
        showSplash();
        const avatarReady = render();
        window.scrollTo(0, 0);
        const uid = user.id;
        // Hold the splash until the card, requests, avatar and fonts are in (or MAX_SPLASH passes)
        Promise.race([
          Promise.all([
            loadCard().catch(() => {}),
            avatarReady,
            document.fonts && document.fonts.ready ? document.fonts.ready.catch(() => {}) : null,
            wait(MIN_SPLASH),
          ]),
          wait(MAX_SPLASH),
        ]).then(() => { if (user && user.id === uid) hideSplash(); });
        startPolling();
      }
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } else {
      closeDrawer(true);
      user = null;
      stopPolling();
      resetNotifications();
      hideSplashNow();
      body.classList.remove('signed-in');
      providerBtns.forEach((b) => { b.disabled = false; });
    }
    body.classList.remove('booting');
  }

  providerBtns.forEach((b) =>
    b.addEventListener('click', async () => {
      if (!sb) return;
      providerBtns.forEach((x) => { x.disabled = true; });
      const { error } = await sb.auth.signInWithOAuth({
        provider: b.dataset.provider,
        options: { redirectTo: location.origin + location.pathname },
      });
      if (error) providerBtns.forEach((x) => { x.disabled = false; });
    })
  );

  logoutBtn.addEventListener('click', async () => {
    logoutBtn.disabled = true;
    if (sb) await sb.auth.signOut();
    logoutBtn.disabled = false;
    apply(null);
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) providerBtns.forEach((b) => { b.disabled = false; });
  });

  if (sb) {
    sb.auth.onAuthStateChange((_event, session) => apply(session));
    sb.auth.getSession().then(({ data }) => apply(data.session));
  } else {
    apply(null);
  }
})();
