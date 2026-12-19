(() => {
  'use strict';

  const SUPABASE_URL = 'https://nxmrdvivltobtdfanojc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_8oxUZfPdEsNaRd8ipIh1jw_0LyUtnfu';
  window.AUTHOSCA = { SUPABASE_URL, SUPABASE_KEY };

  const PAGES = {
    terms: 'Terms and Conditions',
    certificates: 'Certificates',
    policies: 'Rules and Policies',
  };

  const sb = window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

  const body = document.body;
  const screen = document.getElementById('legal');
  const closeBtn = screen.querySelector('.lp-close');
  const behind = document.querySelectorAll('.gs, .gs-bg');

  let openedInApp = false;
  let lastLink = null;

  function show(id) {
    screen.setAttribute('aria-label', PAGES[id]);
    screen.hidden = false;
    void screen.offsetWidth;
    screen.classList.add('is-open');
    body.classList.add('lp-open');
    behind.forEach((el) => el.setAttribute('inert', ''));
    closeBtn.focus({ preventScroll: true });
  }

  function hide() {
    screen.classList.remove('is-open');
    body.classList.remove('lp-open');
    behind.forEach((el) => el.removeAttribute('inert'));
    if (lastLink) lastLink.focus({ preventScroll: true });
    lastLink = null;
  }

  function route() {
    const id = location.hash.slice(1);
    if (PAGES[id] && !body.classList.contains('signed-in')) show(id);
    else hide();
  }

  function close() {
    if (openedInApp) {
      openedInApp = false;
      history.back();
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      hide();
    }
  }

  document.querySelectorAll('.gs-legal a').forEach((a) =>
    a.addEventListener('click', () => {
      openedInApp = true;
      lastLink = a;
    })
  );
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && screen.classList.contains('is-open')) close();
  });
  window.addEventListener('hashchange', route);

  if (PAGES[location.hash.slice(1)]) {
    body.classList.add('no-anim');
    screen.classList.add('no-anim');
    route();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      body.classList.remove('no-anim');
      screen.classList.remove('no-anim');
    }));
  }

  const providerBtns = document.querySelectorAll('[data-provider]');

  const home = document.createElement('section');
  home.className = 'home';
  home.setAttribute('aria-label', 'Home');
  const who = document.createElement('span');
  who.className = 'home-who';
  const logoutBtn = document.createElement('button');
  logoutBtn.type = 'button';
  logoutBtn.className = 'btn gs-btn-dark home-out';
  logoutBtn.textContent = 'Log out';
  home.append(who, logoutBtn);
  body.appendChild(home);

  function apply(session) {
    if (session) {
      who.textContent = session.user.email || '';
      body.classList.add('signed-in');
      if (location.hash) history.replaceState(null, '', location.pathname);
      hide();
    } else {
      who.textContent = '';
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
