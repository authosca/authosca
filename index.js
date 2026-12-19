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
    if (PAGES[id]) show(id);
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
})();
