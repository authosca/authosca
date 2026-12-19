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

  const legal = { terms: '/terms', certificates: '/certificates', policies: '/policies' };
  if (legal[location.hash.slice(1)]) location.replace(legal[location.hash.slice(1)]);

  const providerBtns = document.querySelectorAll('[data-provider]');
  const logoutBtn = $('logoutBtn');

  let user = null;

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

  function render() {
    const name = displayName();
    const created = user.created_at ? new Date(user.created_at) : new Date();
    const hex = user.id.replace(/-/g, '').slice(0, 8).toUpperCase();

    $('greet').textContent = greeting();
    $('hdName').textContent = name;
    $('cardName').textContent = name;
    $('cardId').textContent = `AC-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
    $('cardSince').textContent = created.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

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
      if (isNew) { render(); window.scrollTo(0, 0); }
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } else {
      user = null;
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
