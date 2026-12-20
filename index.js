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

  const toggle = $('cardToggle');
  let user = null;
  let timer = null;
  let cardId = null;
  let cardActive = false;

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

  async function call(action, extra) {
    if (!sb) return { error: 'offline' };
    const { data, error } = await sb.functions.invoke('authosca', { body: { action, ...extra } });
    if (error) return { error: error.message };
    return data || {};
  }

  function renderRequests(list) {
    const ul = $('reqList');
    ul.replaceChildren();
    $('reqs').hidden = list.length === 0;
    $('bell').classList.toggle('has', list.length > 0);

    list.forEach((r) => {
      const li = el('li', 'req');
      li.appendChild(el('div', 'req-app', r.app_name));
      li.appendChild(el('div', 'req-meta', 'From ' + ([r.origin, r.ip].filter(Boolean).join(' · ') || 'unknown location')));

      const boxes = [];
      const scopes = el('div', 'req-scopes');
      r.scopes.forEach((s) => {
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

      const row = el('div', 'panel-actions');
      const yes = el('button', 'btn btn-dark sm', 'Yes');
      const no = el('button', 'btn btn-dark sm', 'No');
      yes.type = 'button';
      no.type = 'button';
      const answer = async (approve) => {
        yes.disabled = true;
        no.disabled = true;
        await call('respond', { request_id: r.id, approve, scopes: boxes.filter((b) => b.checked).map((b) => b.value) });
        loadRequests();
      };
      yes.addEventListener('click', () => answer(true));
      no.addEventListener('click', () => answer(false));
      row.append(yes, no);
      li.appendChild(row);
      ul.appendChild(li);
    });
  }

  async function loadRequests() {
    if (!user) return;
    const uid = user.id;
    const d = await call('pending');
    if (!user || user.id !== uid || d.error) return;
    renderRequests(d.requests || []);
  }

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
    toggle.disabled = false;
    await loadRequests();
  }

  // Reflect the card state: pill position + QR (a deactivated card shows no QR)
  function setActive(on) {
    cardActive = on;
    toggle.setAttribute('aria-checked', String(on));
    toggle.setAttribute('aria-label', on ? 'Card enabled, tap to disable' : 'Card disabled, tap to enable');
  }

  toggle.addEventListener('click', async () => {
    if (!cardId) return;
    const next = !cardActive;
    const uid = user && user.id;
    toggle.disabled = true;
    setActive(next);
    const d = await call('set_status', { enabled: next });
    if (!user || user.id !== uid) return;
    if (d.error) setActive(!next); // roll back if the server refused
    toggle.disabled = false;
  });

  function startPolling() {
    stopPolling();
    timer = setInterval(() => { if (!document.hidden) loadRequests(); }, 5000);
  }
  function stopPolling() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function render() {
    const name = displayName();

    $('greet').textContent = greeting();
    $('hdName').textContent = name;
    $('cardName').textContent = name;
    cardId = null;
    toggle.disabled = true;
    showQr(null);
    setActive(false);

    const av = $('avatar');
    const meta = user.user_metadata || {};
    const url = meta.avatar_url || meta.picture;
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

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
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
      user = null;
      stopPolling();
      renderRequests([]);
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

  $('bell').addEventListener('click', loadRequests);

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
