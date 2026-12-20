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

  const toggles = [$('cardToggle')];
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
  // Sign-in requests: a 3D deck under the card; the front one is answered, then it
  // fades down and the next one moves forward
  // =========================================================
  const reqList = $('reqList');
  const deck = $('deck');
  const deckEmpty = $('deckEmpty');
  const reqEls = new Map();   // pending only: id -> { li, deadline, link }
  const settled = new Set();  // answered / expired ids; a stale poll must not bring them back

  const deadlineOf = (r) => {
    const created = Date.parse(r.created_at);
    let d = (isNaN(created) ? Date.now() : created) + REQ_TTL;
    const exp = Date.parse(r.expires_at);
    if (!isNaN(exp)) d = Math.min(d, exp);
    return d;
  };
  const linkOf = (r) => String(r.origin || '').replace(/^https?:\/\//i, '').replace(/\/$/, '') || r.ip || 'Unknown location';
  const SVG = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  const ICON_OK = SVG('M5 12.5l4.5 4.5L19 7.5');
  const ICON_NO = SVG('M6 6l12 12M18 6L6 18');

  // Billboard ticker: a link that doesn't fit scrolls across in a loop
  function fitLink(o) {
    const link = o.link;
    const inner = link.firstChild;
    const t = inner.firstChild;
    inner.querySelectorAll('.dup').forEach((n) => n.remove());
    link.classList.remove('marquee');
    inner.style.removeProperty('--shift');
    if (!link.clientWidth || t.offsetWidth <= link.clientWidth) return;
    link.classList.add('marquee');
    const dup = el('span', 'dup', t.textContent);
    dup.setAttribute('aria-hidden', 'true');
    inner.appendChild(dup);
    const w = t.offsetWidth; // includes the gap added by .marquee
    inner.style.setProperty('--shift', -w + 'px');
    inner.style.setProperty('--dur', Math.max(6, w / 38).toFixed(1) + 's');
  }
  const fitLinks = () => reqEls.forEach(fitLink);
  window.addEventListener('resize', fitLinks);

  // Front card = the one that expires first. Cards behind sit lower, smaller and fainter.
  const ordered = () => [...reqEls.values()].sort((a, b) => a.deadline - b.deadline);
  const OPACITY = [1, 1, 1, 0];
  const DIM = [1, 0.66, 0.44, 0.3];
  const pose = (i) => {
    const k = Math.min(i, 3);
    return 'translate3d(0, ' + k * 16 + 'px, ' + -k * 45 + 'px)';
  };

  function layout() {
    const list = ordered();
    list.forEach((o, i) => {
      const li = o.li;
      li.style.transform = pose(i);
      li.style.opacity = String(OPACITY[Math.min(i, 3)]);
      li.style.filter = 'brightness(' + DIM[Math.min(i, 3)] + ')';
      li.style.zIndex = String(10 - i);
      li.toggleAttribute('inert', i > 0);
    });
    const front = list[0];
    deckEmpty.classList.toggle('show', !front);
    deck.style.height = (front ? front.li.offsetHeight + Math.min(list.length - 1, 2) * 18 : deckEmpty.offsetHeight) + 'px';
  }
  const refreshNotifState = layout;

  // Front card just fades out in place; the one behind moves forward at the same time
  function leave(id) {
    const o = reqEls.get(id);
    if (!o) return;
    reqEls.delete(id);
    settled.add(id);
    const li = o.li;
    li.setAttribute('inert', '');
    li.style.zIndex = '30';
    li.style.opacity = '0';
    layout();
    setTimeout(() => li.remove(), 600);
  }

  function buildRequest(r) {
    const li = el('li', 'req');

    const ic = el('div', 'req-ic', Array.from(r.app_name || '?')[0].toUpperCase());
    ic.setAttribute('aria-hidden', 'true');

    const txt = el('div', 'req-txt');
    txt.appendChild(el('div', 'req-app', r.app_name));
    const link = el('div', 'req-link');
    const inner = el('span', 'req-link-in');
    inner.appendChild(el('span', null, linkOf(r)));
    link.appendChild(inner);
    if (r.origin || r.ip) link.title = [r.origin, r.ip].filter(Boolean).join(' \u00b7 ');
    txt.appendChild(link);

    const actions = el('div', 'req-actions');
    const no = el('button', 'req-btn req-no');
    const yes = el('button', 'req-btn req-yes');
    no.innerHTML = ICON_NO;
    yes.innerHTML = ICON_OK;
    no.type = 'button';
    yes.type = 'button';
    no.setAttribute('aria-label', 'Deny ' + r.app_name);
    yes.setAttribute('aria-label', 'Approve ' + r.app_name);
    actions.append(no, yes);

    const note = el('p', 'req-note');
    note.hidden = true;
    li.append(ic, txt, actions, note);

    // The app decides what is shared: an approval grants exactly what it asked for.
    const answer = async (approve) => {
      yes.disabled = true;
      no.disabled = true;
      note.hidden = true;
      const d = await call('respond', { request_id: r.id, approve, scopes: approve ? (r.scopes || []) : [] });
      if (!user) return;
      if (d.error) {
        // Expired or answered elsewhere? The next fetch drops it; otherwise let the user retry.
        await loadRequests();
        if (reqEls.has(r.id)) {
          yes.disabled = false;
          no.disabled = false;
          note.textContent = 'Could not send your answer. Try again.';
          note.hidden = false;
        }
        return;
      }
      leave(r.id);
      loadRequests();
    };
    yes.addEventListener('click', () => answer(true));
    no.addEventListener('click', () => answer(false));

    return { li, deadline: deadlineOf(r), link };
  }

  function renderRequests(list) {
    const now = Date.now();
    const live = list.filter((r) => !settled.has(r.id) && deadlineOf(r) > now);
    const ids = new Set(live.map((r) => r.id));

    // Gone from the server: expired, or answered elsewhere
    [...reqEls.keys()].forEach((id) => { if (!ids.has(id)) leave(id); });

    // Newest first: prepend new ones from oldest to newest, leaving existing items untouched
    [...live].reverse().forEach((r) => {
      if (reqEls.has(r.id)) return;
      const o = buildRequest(r);
      // start behind the deck, invisible, then glide into place
      o.li.style.opacity = '0';
      o.li.style.transform = pose(reqEls.size) + ' translateY(24px)';
      reqEls.set(r.id, o);
      reqList.append(o.li);
      fitLink(o);
    });
    void reqList.offsetHeight;
    layout();
  }

  function tick() {
    const now = Date.now();
    [...reqEls.entries()].forEach(([id, o]) => {
      if (o.deadline <= now) leave(id);
    });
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
    settled.clear();
    reqList.replaceChildren();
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
    await loadRequests();
  }

  // Reflect the card state on the pill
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
