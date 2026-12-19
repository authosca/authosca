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

  let user = null;
  let timer = null;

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

  async function loadCard(rotate) {
    if (!user) return;
    const uid = user.id;
    const d = await call(rotate ? 'rotate' : 'card');
    if (!user || user.id !== uid) return;
    if (d.error) {
      $('cardId').textContent = 'Offline';
      return;
    }
    $('cardId').textContent = d.status === 'active' ? d.card_id : 'Disabled';
    if (d.secret) {
      $('secretVal').textContent = d.secret;
      $('secretBox').hidden = false;
      drawQr(`${d.card_id}:${d.secret}`);
    }
    loadRequests();
  }

  function drawQr(text) {
    if (!window.qrcode) return;
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const margin = 4;
    const scale = 8;
    const size = (n + margin * 2) * scale;
    const c = $('qrCanvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, size, size);
    g.fillStyle = '#000';
    for (let r = 0; r < n; r++) {
      for (let k = 0; k < n; k++) {
        if (qr.isDark(r, k)) g.fillRect((k + margin) * scale, (r + margin) * scale, scale, scale);
      }
    }
    $('qrBox').hidden = false;
  }

  function clearQr() {
    $('qrBox').hidden = true;
    const c = $('qrCanvas');
    c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }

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
    $('cardId').textContent = '—';
    clearQr();

    const av = $('avatar');
    const meta = user.user_metadata || {};
    const url = meta.avatar_url || meta.picture;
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

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
        render();
        window.scrollTo(0, 0);
        loadCard(false);
        startPolling();
      }
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } else {
      user = null;
      stopPolling();
      $('secretBox').hidden = true;
      $('secretVal').textContent = '';
      clearQr();
      renderRequests([]);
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

  $('copySecret').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('secretVal').textContent); } catch (_) {}
  });
  $('hideSecret').addEventListener('click', () => {
    $('secretBox').hidden = true;
    $('secretVal').textContent = '';
  });
  $('rotateBtn').addEventListener('click', () => {
    if (confirm('Create a new secret? The old one stops working immediately.')) loadCard(true);
  });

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
