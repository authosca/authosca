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
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Add ?demo to the URL (while signed in) to preview the page with sample apps and notifications.
  const DEMO = new URLSearchParams(location.search).has('demo');

  const legal = { terms: '/terms', certificates: '/certificates', policies: '/policies' };
  if (legal[location.hash.slice(1)]) location.replace(legal[location.hash.slice(1)]);

  const providerBtns = document.querySelectorAll('[data-provider]');
  const logoutBtn = $('logoutBtn');

  /* ---------- helpers ---------- */
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  // Profile data is kept on this device for now. Swap these two functions for a
  // Supabase table (e.g. `profiles`) when the backend is ready.
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : fallback;
      } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
    },
  };

  const PROVIDERS = { google: 'Google', github: 'GitHub' };
  const SEX_OPTIONS = ['Female', 'Male', 'Non-binary', 'Prefer not to say'];
  const SETTING_DEFS = [
    { key: 'alerts', title: 'Sign-in alerts', desc: 'Get notified whenever your Authcard is used.' },
    { key: 'approve', title: 'Approve new apps', desc: 'Ask for confirmation before an app is linked.' },
    { key: 'news', title: 'Product updates', desc: 'Occasional news and tips from Authosca.' },
  ];
  const SETTING_DEFAULTS = { alerts: true, approve: true, news: false };

  const fmtDate = (d, o) => d.toLocaleDateString(undefined, o || { year: 'numeric', month: 'long', day: 'numeric' });
  const pad = (n) => String(n).padStart(2, '0');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };

  function ago(d) {
    const s = (Date.now() - d.getTime()) / 1000;
    if (s < 60) return 'Just now';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    const days = Math.floor(h / 24);
    if (days < 7) return days + 'd ago';
    return fmtDate(d, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function ageOf(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    const dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    const now = new Date();
    let a = now.getFullYear() - y;
    if (now.getMonth() < mo - 1 || (now.getMonth() === mo - 1 && now.getDate() < d)) a--;
    return a >= 0 && a <= 130 ? a : null;
  }

  /* ---------- state ---------- */
  let user = null;
  let profile = {};
  let settings = { ...SETTING_DEFAULTS };
  let readIds = [];
  let apps = [];
  let notifs = [];
  let editing = false;
  let copyTimer = 0;

  const meta = () => user.user_metadata || {};
  const providerName = () => {
    const p = (user.app_metadata && user.app_metadata.provider) || '';
    return PROVIDERS[p] || (p ? p[0].toUpperCase() + p.slice(1) : 'Email');
  };
  const displayName = () =>
    (profile.name || '').trim() ||
    meta().full_name || meta().name || meta().user_name ||
    (user.email || '').split('@')[0] || 'Friend';
  const initials = (name) => {
    const w = name.split(/\s+/).filter(Boolean);
    return ((w[0] ? Array.from(w[0])[0] : '?') + (w[1] ? Array.from(w[1])[0] : '')).toUpperCase();
  };
  const cardId = () => {
    const s = user.id.replace(/-/g, '').slice(0, 8).toUpperCase();
    return `AC-${s.slice(0, 4)}-${s.slice(4, 8)}`;
  };
  const createdAt = () => (user.created_at ? new Date(user.created_at) : new Date());
  const greeting = () => {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'Good morning' : h >= 12 && h < 18 ? 'Good afternoon' : 'Good evening';
  };

  /* ---------- load / render ---------- */
  function load() {
    const uid = user.id;
    profile = store.get('authosca:profile:' + uid, {});
    settings = { ...SETTING_DEFAULTS, ...store.get('authosca:settings:' + uid, {}) };
    readIds = store.get('authosca:read:' + uid, []);
    editing = false;

    apps = DEMO
      ? [
          { id: 'd1', name: 'Lumen Notes', meta: 'Linked Dec 12 · Last used 2h ago' },
          { id: 'd2', name: 'Paperplane', meta: 'Linked Nov 30 · Last used yesterday' },
          { id: 'd3', name: 'Northwind', meta: 'Linked Nov 2 · Last used 5d ago' },
        ]
      : [];

    notifs = [{
      id: 'welcome',
      title: 'Welcome to Authosca',
      body: 'Your Authcard is ready. Link an app to start signing in faster.',
      at: createdAt(),
    }];
    if (DEMO) {
      const now = Date.now();
      notifs.push(
        { id: 'd-n1', title: 'Lumen Notes signed in', body: 'Your Authcard was used to sign in.', at: new Date(now - 2 * 3600e3) },
        { id: 'd-n2', title: 'New app linked', body: 'Paperplane was added to your Authcard.', at: new Date(now - 26 * 3600e3) }
      );
    }
    notifs.sort((a, b) => b.at - a.at);

    setSide('front', true);
    renderAll();
  }

  function renderAll() {
    renderHeader();
    renderCard();
    renderInfo();
    renderApps();
    renderNotifs();
    renderSettings();
  }

  function renderHeader() {
    const name = displayName();
    $('hdName').textContent = name;
    $('greet').textContent = greeting();

    const av = $('avatar');
    const url = meta().avatar_url || meta().picture;
    const fallback = () => { av.replaceChildren(); av.textContent = initials(name); };
    av.replaceChildren();
    if (typeof url === 'string' && /^https:\/\//i.test(url)) {
      const img = new Image();
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onerror = fallback;
      img.src = url;
      av.appendChild(img);
    } else {
      fallback();
    }
  }

  function renderCard() {
    $('cardName').textContent = displayName();
    $('cardId').textContent = cardId();
    $('backId').textContent = cardId();
    $('cardSince').textContent = fmtDate(createdAt(), { month: 'short', year: 'numeric' });
    $('backIssued').textContent = fmtDate(createdAt(), { month: 'short', day: 'numeric', year: 'numeric' });
    $('backProv').textContent = providerName();
  }

  /* Card flip + toggle pill */
  function setSide(side, instant) {
    const back = side === 'back';
    const card = $('card');
    if (instant) card.style.transition = 'none';
    card.classList.toggle('is-back', back);
    if (instant) { void card.offsetWidth; card.style.transition = ''; }
    $('pill').dataset.side = side;
    $('pill').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.side === side)));
    $('faceFront').inert = back;
    $('faceBack').inert = !back;
  }

  /* Personal information */
  function infoRow(label, value) {
    const r = el('div', 'row');
    const v = el('div', 'row-v');
    if (value) v.textContent = value;
    else { v.textContent = 'Not set'; v.classList.add('is-empty'); }
    r.append(el('div', 'row-k', label), v);
    return r;
  }

  function fieldRow(label, id, control) {
    const r = el('div', 'row');
    const l = el('label', 'row-k', label);
    l.htmlFor = id;
    r.append(l, control);
    return r;
  }

  function textInput(id, name, value, attrs) {
    const i = el('input', 'field');
    i.type = 'text';
    i.id = id;
    i.name = name;
    i.value = value || '';
    Object.entries(attrs || {}).forEach(([k, v]) => i.setAttribute(k, v));
    return i;
  }

  function birthdayText() {
    if (!profile.birthday) return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(profile.birthday);
    if (!m) return '';
    const text = fmtDate(new Date(+m[1], +m[2] - 1, +m[3]));
    const a = ageOf(profile.birthday);
    return a == null ? text : `${text} · ${a} ${a === 1 ? 'yr' : 'yrs'}`;
  }

  function renderInfo() {
    const f = $('infoForm');
    f.replaceChildren();
    f.classList.toggle('is-editing', editing);
    $('editBtn').hidden = editing;

    if (!editing) {
      f.append(
        infoRow('Name', displayName()),
        infoRow('Description', profile.bio),
        infoRow('Birthday', birthdayText()),
        infoRow('Sex', profile.sex),
        infoRow('Location', profile.location),
        infoRow('Email', user.email)
      );
      return;
    }

    const bio = el('textarea', 'field');
    bio.id = 'f-bio';
    bio.name = 'bio';
    bio.maxLength = 160;
    bio.rows = 3;
    bio.placeholder = 'A short line about you (160 characters max)';
    bio.value = profile.bio || '';

    const bday = el('input', 'field');
    bday.type = 'date';
    bday.id = 'f-bday';
    bday.name = 'birthday';
    bday.min = '1900-01-01';
    bday.max = todayISO();
    bday.value = profile.birthday || '';

    const sex = el('select', 'field');
    sex.id = 'f-sex';
    sex.name = 'sex';
    const none = el('option', null, 'Not set');
    none.value = '';
    sex.append(none);
    SEX_OPTIONS.forEach((o) => { const op = el('option', null, o); op.value = o; sex.append(op); });
    sex.value = SEX_OPTIONS.includes(profile.sex) ? profile.sex : '';

    const err = el('p', 'form-err');
    err.setAttribute('role', 'alert');
    err.hidden = true;

    const cancel = el('button', 'btn btn-dark btn-sm', 'Cancel');
    cancel.type = 'button';
    cancel.addEventListener('click', () => { editing = false; renderInfo(); $('editBtn').focus(); });
    const save = el('button', 'btn btn-primary btn-sm', 'Save');
    save.type = 'submit';
    const actions = el('div', 'edit-actions');
    actions.append(cancel, save);

    f.append(
      fieldRow('Name', 'f-name', textInput('f-name', 'name', displayName(), { maxlength: '60', autocomplete: 'name' })),
      fieldRow('Description', 'f-bio', bio),
      fieldRow('Birthday', 'f-bday', bday),
      fieldRow('Sex', 'f-sex', sex),
      fieldRow('Location', 'f-loc', textInput('f-loc', 'location', profile.location, { maxlength: '60', autocomplete: 'off' })),
      infoRow('Email', user.email),
      err,
      actions
    );
  }

  function saveInfo(form) {
    const fd = new FormData(form);
    const val = (k) => (fd.get(k) || '').toString().trim();
    const err = form.querySelector('.form-err');
    const fail = (msg, id) => { err.textContent = msg; err.hidden = false; $(id).focus(); };

    const name = val('name');
    const birthday = val('birthday');
    if (!name) return fail('Please enter your name.', 'f-name');
    if (birthday && ageOf(birthday) == null) return fail('Please enter a valid birthday.', 'f-bday');

    profile = { name, bio: val('bio'), birthday, sex: val('sex'), location: val('location') };
    store.set('authosca:profile:' + user.id, profile);
    editing = false;
    renderHeader();
    renderCard();
    renderInfo();
    $('editBtn').focus();
  }

  /* Applications */
  function renderApps() {
    const list = $('appsList');
    list.replaceChildren();
    $('appsCount').textContent = apps.length;

    if (!apps.length) {
      const e = el('div', 'empty');
      e.append(el('strong', null, 'No apps linked yet'), 'Apps you sign in to with your Authcard will show up here.');
      list.append(e);
      return;
    }
    apps.forEach((a) => {
      const row = el('div', 'list-row');
      const txt = el('div', 'list-txt');
      txt.append(el('div', 'list-ttl', a.name), el('div', 'list-sub', a.meta));
      const unlink = el('button', 'text-link link-btn', 'Unlink');
      unlink.type = 'button';
      unlink.setAttribute('aria-label', 'Unlink ' + a.name);
      unlink.addEventListener('click', () => { apps = apps.filter((x) => x.id !== a.id); renderApps(); });
      row.append(el('div', 'app-ic', a.name[0].toUpperCase()), txt, unlink);
      list.append(row);
    });
  }

  /* Notifications */
  const isUnread = (n) => !readIds.includes(n.id);

  function updateUnread() {
    const count = notifs.filter(isUnread).length;
    const badge = $('bellBadge');
    badge.hidden = count === 0;
    badge.textContent = count > 9 ? '9+' : String(count);
    $('bell').setAttribute('aria-label', count ? `Notifications, ${count} unread` : 'Notifications');
    $('markAll').hidden = count === 0;
  }

  function markRead(ids) {
    readIds = Array.from(new Set(readIds.concat(ids)));
    store.set('authosca:read:' + user.id, readIds);
  }

  function renderNotifs() {
    const list = $('notifList');
    list.replaceChildren();

    if (!notifs.length) {
      const e = el('div', 'empty');
      e.append(el('strong', null, "You're all caught up"), 'New activity on your Authcard will appear here.');
      list.append(e);
    }
    notifs.forEach((n) => {
      const item = el('button', 'n-item' + (isUnread(n) ? ' is-unread' : ''));
      item.type = 'button';
      item.dataset.id = n.id;
      const txt = el('div');
      const ttl = el('div', 'n-ttl');
      if (isUnread(n)) ttl.append(el('span', 'sr', 'Unread: '));
      ttl.append(n.title);
      txt.append(ttl, el('div', 'n-body', n.body), el('div', 'n-time', ago(n.at)));
      item.append(el('span', 'n-dot'), txt);
      item.addEventListener('click', () => {
        if (!isUnread(n)) return;
        markRead([n.id]);
        item.classList.remove('is-unread');
        const s = ttl.querySelector('.sr');
        if (s) s.remove();
        updateUnread();
      });
      list.append(item);
    });
    updateUnread();
  }

  /* Settings */
  function renderSettings() {
    const list = $('setList');
    list.replaceChildren();

    SETTING_DEFS.forEach((d) => {
      const row = el('div', 'set-row');
      const txt = el('div', 'list-txt');
      const ttl = el('div', 'list-ttl', d.title);
      ttl.id = 'set-' + d.key;
      txt.append(ttl, el('div', 'list-sub', d.desc));
      const sw = el('button', 'switch');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      sw.setAttribute('aria-labelledby', ttl.id);
      sw.setAttribute('aria-checked', String(!!settings[d.key]));
      sw.addEventListener('click', () => {
        settings[d.key] = !settings[d.key];
        sw.setAttribute('aria-checked', String(settings[d.key]));
        store.set('authosca:settings:' + user.id, settings);
      });
      row.append(txt, sw);
      list.append(row);
    });

    const prov = el('div', 'set-row');
    prov.append(el('div', 'list-ttl', 'Signed in with'), el('div', 'set-val', providerName()));
    list.append(prov);
  }

  /* ---------- one-time wiring ---------- */
  $('pill').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => setSide(b.dataset.side)));

  $('copyBtn').addEventListener('click', async () => {
    const btn = $('copyBtn');
    let label = 'Copied';
    try { await navigator.clipboard.writeText(cardId()); } catch { label = 'Unavailable'; }
    btn.textContent = label;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { btn.textContent = 'Copy'; }, 1600);
  });

  $('editBtn').addEventListener('click', () => {
    editing = true;
    renderInfo();
    $('f-name').focus();
  });
  $('infoForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (editing) saveInfo(e.currentTarget);
  });

  const jump = (id) => {
    const s = $(id);
    s.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    s.focus({ preventScroll: true });
  };
  $('bell').addEventListener('click', () => jump('sec-notif'));
  $('gear').addEventListener('click', () => jump('sec-settings'));

  $('markAll').addEventListener('click', () => {
    markRead(notifs.map((n) => n.id));
    $('notifList').querySelectorAll('.n-item.is-unread').forEach((i) => {
      i.classList.remove('is-unread');
      const s = i.querySelector('.sr');
      if (s) s.remove();
    });
    updateUnread();
  });

  /* ---------- auth ---------- */
  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) { load(); window.scrollTo(0, 0); }
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } else {
      user = null;
      editing = false;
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
    window.scrollTo(0, 0);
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
