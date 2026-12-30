(() => {
  'use strict';
  const KEY = 'authosca:prefs';
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: light)');
  const prefs = { theme: 'dark', accent: 'mono', vibration: 'on', motion: 'on', font: 'default', size: 'medium' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY))); } catch (_) {}
  const GROUPS = [
    ['theme', 'Theme', ['light', 'dark', 'auto', 'system']],
    ['accent', 'Accent', ['mono', 'blue', 'indigo', 'violet', 'pink', 'red', 'orange', 'amber', 'green', 'teal']],
    ['vibration', 'Vibration', ['on', 'off']],
    ['motion', 'Motion', ['on', 'off']],
    ['font', 'Font', ['default', 'inter', 'serif', 'system', 'mono']],
    ['size', 'Text size', ['small', 'medium', 'large', 'xl']],
  ];
  const lightNow = () => {
    if (prefs.theme === 'system') return system.matches;
    if (prefs.theme !== 'auto') return prefs.theme === 'light';
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18;
  };
  const buzz = () => { if (prefs.vibration === 'on' && navigator.vibrate) navigator.vibrate(10); };
  function apply() {
    const theme = lightNow() ? 'light' : 'dark';
    root.dataset.theme = theme;
    GROUPS.slice(1).forEach(([key]) => { root.dataset[key] = prefs[key]; });
    document.querySelector('meta[name="theme-color"]').content = theme === 'light' ? '#f3f2f0' : '#101211';
    document.querySelector('meta[name="color-scheme"]').content = theme;
    document.querySelectorAll('[data-pref]').forEach((b) => b.setAttribute('aria-pressed', String(prefs[b.dataset.pref] === b.dataset.value)));
  }
  function choose(key, value) {
    if (prefs[key] === value) return;
    prefs[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (_) {}
    apply();
    if (key === 'vibration') buzz();
    const sb = window.AUTHOSCA && window.AUTHOSCA.sb;
    if (sb) sb.rpc('log_preference', { item: key === 'size' ? 'text size' : key }).then(() => {}, () => {});
  }
  function build() {
    const sheet = document.getElementById('personalizeSheet');
    if (!sheet) return;
    const body = document.createElement('div');
    body.className = 'sheet-body pz';
    GROUPS.forEach(([key, title, values]) => {
      const head = document.createElement('h4');
      head.textContent = title;
      const set = document.createElement('div');
      set.className = 'pz-set';
      set.setAttribute('role', 'group');
      set.setAttribute('aria-label', title);
      values.forEach((value) => {
        const b = document.createElement('button');
        const name = value === 'xl' ? 'Extra large' : value[0].toUpperCase() + value.slice(1);
        b.type = 'button';
        b.dataset.pref = key;
        b.dataset.value = value;
        if (key === 'accent') {
          b.className = 'pz-dot';
          b.dataset.accent = value;
          b.setAttribute('aria-label', name);
        } else {
          b.className = 'chip';
          b.textContent = name;
        }
        if (key === 'vibration' && !navigator.vibrate) b.disabled = true;
        b.addEventListener('click', () => choose(key, value));
        set.append(b);
      });
      body.append(head, set);
    });
    sheet.append(body);
    apply();
  }
  apply();
  document.addEventListener('DOMContentLoaded', build);
  document.addEventListener('click', (e) => { if (e.target.closest('button, a, summary')) buzz(); });
  document.addEventListener('visibilitychange', apply);
  system.addEventListener('change', apply);
  setInterval(() => { if (prefs.theme === 'auto') apply(); }, 30000);
})();
