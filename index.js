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
  const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const legal = { terms: '/terms', certificates: '/certificates', policies: '/policies' };
  if (legal[location.hash.slice(1)]) location.replace(legal[location.hash.slice(1)]);

  const providerBtns = document.querySelectorAll('[data-provider]');
  const logoutBtn = $('logoutBtn');
  const toggle = $('cardToggle');

  let user = null;
  let timer = null;
  let cardId = null;
  let cardActive = false;
  let profile = null;   // last saved profile from the server
  let oauthAvatar = null;

  const POLL_MS = 4000;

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
    return (profile && profile.nickname) || m.full_name || m.name || m.user_name || (user.email || '').split('@')[0] || 'Friend';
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
    if (error) {
      let msg = error.message;
      try {
        const j = await error.context.json();
        if (j && j.error) msg = j.error;
      } catch (_) {}
      return { error: msg };
    }
    return data || {};
  }

  // =========================================================
  // Profile rules (the server enforces the same ones)
  // =========================================================
  const OPT = {
    sex: [['male', 'Male'], ['female', 'Female'], ['intersex', 'Intersex']],
    pronouns: [['he/him', 'He / Him'], ['she/her', 'She / Her'], ['they/them', 'They / Them'], ['other', 'Other']],
    gender: [['man', 'Man'], ['woman', 'Woman'], ['non-binary', 'Non-binary'], ['transgender', 'Transgender'], ['other', 'Other']],
    religion: [['none', 'No religion'], ['christianity', 'Christianity'], ['islam', 'Islam'], ['hinduism', 'Hinduism'], ['buddhism', 'Buddhism'], ['judaism', 'Judaism'], ['sikhism', 'Sikhism'], ['folk', 'Folk / Traditional'], ['other', 'Other']],
  };
  const LANGS = [
    ['en', 'English'], ['fil', 'Filipino'], ['es', 'Spanish'], ['fr', 'French'], ['de', 'German'], ['it', 'Italian'],
    ['pt', 'Portuguese'], ['ru', 'Russian'], ['zh', 'Chinese'], ['ja', 'Japanese'], ['ko', 'Korean'], ['ar', 'Arabic'],
    ['hi', 'Hindi'], ['bn', 'Bengali'], ['id', 'Indonesian'], ['ms', 'Malay'], ['th', 'Thai'], ['vi', 'Vietnamese'],
    ['tr', 'Turkish'], ['nl', 'Dutch'], ['pl', 'Polish'], ['uk', 'Ukrainian'], ['sv', 'Swedish'], ['he', 'Hebrew'],
    ['ur', 'Urdu'], ['sw', 'Swahili'],
  ];
  const MAX_LANGS = 5;
  const MIN_AGE = 13;

  const FORM = [
    { k: 'legal_name', label: 'Legal name', type: 'text', max: 80, ac: 'name' },
    { k: 'nickname', label: 'Nickname', type: 'text', max: 30, ac: 'nickname' },
    { k: 'birthday', label: 'Birthday', type: 'date' },
    { k: 'sex', label: 'Sex', type: 'select', opts: OPT.sex, half: true },
    { k: 'pronouns', label: 'Pronouns', type: 'select', opts: OPT.pronouns, half: true },
    { k: 'gender', label: 'Gender', type: 'select', opts: OPT.gender, half: true },
    { k: 'religion', label: 'Religion', type: 'select', opts: OPT.religion, half: true },
    { k: 'home_address', label: 'Home address', type: 'text', max: 120, ac: 'street-address' },
    { k: 'work_address', label: 'Work address', type: 'text', max: 120 },
    { k: 'languages', label: 'Languages', type: 'langs' },
    { k: 'avatar_url', label: 'Photo link', type: 'url' },
    { k: 'cover_url', label: 'Cover link', type: 'url' },
    { k: 'bio', label: 'Bio', type: 'bio', max: 120 },
  ];
  const KEYS = FORM.map((f) => f.k);

  const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M} .'\u2019-]*$/u;
  const ADDR_RE = /^[\p{L}\p{M}\p{N} ,.#'\u2019\/-]+$/u;
  const LINKISH = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|me|ly|co|ph|xyz|app|dev|gg|tv)\b)/i;

  const strip = (v) => String(v).normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  const clen = (s) => Array.from(s).length;

  function ageOf(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const t = new Date();
    let a = t.getFullYear() - y;
    if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return a;
  }

  function vText(v, label, max, re) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string') throw new Error(label + ' must be text.');
    const s = strip(v);
    if (!s) return null;
    if (clen(s) > max) throw new Error(label + ' is too long (max ' + max + ').');
    if (re && !re.test(s)) throw new Error(label + ' has characters that are not allowed.');
    return s;
  }
  function vOne(v, list, label) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string' || !list.some((o) => o[0] === v)) throw new Error('Invalid ' + label + '.');
    return v;
  }
  function vUrl(v, label) {
    const s = vText(v, label, 300);
    if (!s) return null;
    let u;
    try { u = new URL(s); } catch (_) { throw new Error(label + ' must be a valid link.'); }
    if (u.protocol !== 'https:' || u.username || u.password || !u.hostname.includes('.') ||
        /^(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(u.hostname)) throw new Error(label + ' must be a public https link.');
    return u.toString();
  }
  function vBirthday(v) {
    if (v == null || v === '') return null;
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Birthday must be a date.');
    const dt = new Date(v + 'T00:00:00Z');
    if (isNaN(dt.getTime()) || dt.toISOString().slice(0, 10) !== v) throw new Error('Birthday is not a real date.');
    const a = ageOf(v);
    if (a < MIN_AGE) throw new Error('You must be at least ' + MIN_AGE + ' years old.');
    if (a > 120) throw new Error('Birthday is not valid.');
    return v;
  }
  function vLangs(v) {
    if (v == null) return [];
    if (!Array.isArray(v)) throw new Error('Languages must be a list.');
    const out = [...new Set(v)];
    if (out.length > MAX_LANGS) throw new Error('Pick up to ' + MAX_LANGS + ' languages.');
    out.forEach((l) => { if (typeof l !== 'string' || !LANGS.some((o) => o[0] === l)) throw new Error('Invalid language.'); });
    return out;
  }
  function vBio(v) {
    const s = vText(v, 'Bio', 120);
    if (!s) return null;
    if (/[<>]/.test(s)) throw new Error("Bio can't contain < or >.");
    if (LINKISH.test(s)) throw new Error("Bio can't contain links.");
    return s;
  }

  // Throws Error(message) on anything invalid. Unknown keys are rejected.
  function sanitize(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Profile must be an object.');
    Object.keys(p).forEach((k) => { if (!KEYS.includes(k)) throw new Error('Unknown field: ' + String(k).slice(0, 30)); });
    const g = (k) => (Object.prototype.hasOwnProperty.call(p, k) ? p[k] : null);
    return {
      legal_name: vText(g('legal_name'), 'Legal name', 80, NAME_RE),
      nickname: vText(g('nickname'), 'Nickname', 30, NAME_RE),
      birthday: vBirthday(g('birthday')),
      sex: vOne(g('sex'), OPT.sex, 'sex'),
      pronouns: vOne(g('pronouns'), OPT.pronouns, 'pronouns'),
      gender: vOne(g('gender'), OPT.gender, 'gender'),
      religion: vOne(g('religion'), OPT.religion, 'religion'),
      home_address: vText(g('home_address'), 'Home address', 120, ADDR_RE),
      work_address: vText(g('work_address'), 'Work address', 120, ADDR_RE),
      languages: vLangs(g('languages')),
      avatar_url: vUrl(g('avatar_url'), 'Photo link'),
      cover_url: vUrl(g('cover_url'), 'Cover link'),
      bio: vBio(g('bio')),
    };
  }

  // =========================================================
  // Settings form
  // =========================================================
  const form = $('setForm');
  const saveBtn = $('setSave');
  const setMsg = $('setMsg');
  const ioMsg = $('ioMsg');
  const inputs = {};
  const langSel = new Set();
  let dirty = false;
  let ageLabel = null;
  let bioCount = null;
  let langCount = null;

  const note = (node, text, isErr) => {
    node.textContent = text || '';
    node.classList.toggle('err', !!isErr);
    node.hidden = !text;
  };
  function markDirty(on) {
    dirty = on;
    saveBtn.disabled = !on;
  }
  function refreshAge() {
    const v = inputs.birthday.value;
    let txt = '';
    try { if (v) txt = 'Age ' + ageOf(vBirthday(v)); } catch (_) {}
    ageLabel.textContent = txt;
  }
  function refreshLangs() {
    form.querySelectorAll('.chip').forEach((c) => {
      const on = langSel.has(c.dataset.code);
      c.setAttribute('aria-pressed', String(on));
      c.disabled = !on && langSel.size >= MAX_LANGS;
    });
    langCount.textContent = langSel.size + '/' + MAX_LANGS;
  }

  function buildForm() {
    const now = new Date();
    const max = new Date(now.getFullYear() - MIN_AGE, now.getMonth(), now.getDate());
    const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

    FORM.forEach((f) => {
      const wrap = el('div', 'fld' + (f.half ? ' half' : ''));
      const hd = el('div', 'fld-hd');
      const lab = el('label', null, f.label);
      const id = 'f_' + f.k;
      lab.htmlFor = id;
      hd.appendChild(lab);
      const aside = el('b');
      hd.appendChild(aside);
      wrap.appendChild(hd);

      let input;
      if (f.type === 'select') {
        input = el('select', 'in');
        input.appendChild(new Option('Prefer not to say', ''));
        f.opts.forEach(([v, l]) => input.appendChild(new Option(l, v)));
      } else if (f.type === 'langs') {
        lab.removeAttribute('for');
        aside.textContent = '';
        langCount = aside;
        input = el('div', 'chips');
        input.setAttribute('role', 'group');
        input.setAttribute('aria-label', 'Languages');
        LANGS.forEach(([code, name]) => {
          const c = el('button', 'chip', name);
          c.type = 'button';
          c.dataset.code = code;
          c.setAttribute('aria-pressed', 'false');
          c.addEventListener('click', () => {
            if (langSel.has(code)) langSel.delete(code);
            else if (langSel.size < MAX_LANGS) langSel.add(code);
            refreshLangs();
            markDirty(true);
          });
          input.appendChild(c);
        });
      } else if (f.type === 'bio') {
        input = el('textarea', 'in');
        input.maxLength = f.max;
        input.rows = 3;
        input.placeholder = 'A short line about you (no links)';
        bioCount = aside;
      } else {
        input = el('input', 'in');
        input.type = f.type === 'date' ? 'date' : f.type === 'url' ? 'url' : 'text';
        if (f.max) input.maxLength = f.max;
        if (f.type === 'date') { input.min = '1900-01-01'; input.max = iso(max); ageLabel = aside; }
        if (f.type === 'url') { input.placeholder = 'https://'; input.inputMode = 'url'; }
        input.autocomplete = 'off';
        input.spellcheck = false;
      }
      if (f.type !== 'langs') { input.id = id; input.name = f.k; }
      inputs[f.k] = input;
      wrap.appendChild(input);
      form.appendChild(wrap);

      if (f.type !== 'langs') {
        const onChange = () => {
          input.classList.remove('bad');
          if (f.k === 'birthday') refreshAge();
          if (f.type === 'bio') bioCount.textContent = clen(input.value) + '/' + f.max;
          markDirty(true);
        };
        input.addEventListener('input', onChange);
        input.addEventListener('change', onChange);
      }
    });
    bioCount.textContent = '0/120';
    refreshLangs();
  }

  function fillForm(p) {
    KEYS.forEach((k) => {
      if (k === 'languages') {
        langSel.clear();
        (p.languages || []).forEach((l) => langSel.add(l));
        refreshLangs();
        return;
      }
      inputs[k].value = p[k] == null ? '' : p[k];
      inputs[k].classList.remove('bad');
    });
    bioCount.textContent = clen(inputs.bio.value) + '/120';
    refreshAge();
  }

  function readForm() {
    const p = {};
    KEYS.forEach((k) => { p[k] = k === 'languages' ? [...langSel] : inputs[k].value; });
    return p;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!dirty || !user) return;
    note(setMsg, '');
    let clean;
    try {
      clean = sanitize(readForm());
    } catch (err) {
      note(setMsg, err.message, true);
      return;
    }
    saveBtn.disabled = true;
    const uid = user.id;
    const d = await call('profile_set', { profile: clean });
    if (!user || user.id !== uid) return;
    if (d.error) {
      note(setMsg, d.error, true);
      saveBtn.disabled = false;
      return;
    }
    profile = d.profile;
    fillForm(profile);
    markDirty(false);
    note(setMsg, 'Saved.');
    paintHeader();
  });

  async function loadProfile() {
    if (!user) return;
    const uid = user.id;
    const d = await call('profile');
    if (!user || user.id !== uid || d.error) return;
    profile = d.profile;
    if (!dirty) fillForm(profile);
    paintHeader();
  }

  // ---- download / upload (JSON) ----
  const FORMAT = 'authosca-profile';
  const MAX_FILE = 16 * 1024;

  $('dlBtn').addEventListener('click', () => {
    note(ioMsg, '');
    let p;
    try { p = sanitize(readForm()); } catch (err) { note(ioMsg, 'Fix this first: ' + err.message, true); return; }
    // The card ID is a secret and is never exported
    const out = { format: FORMAT, version: 1, exported_at: new Date().toISOString(), profile: p };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'authosca-info.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    note(ioMsg, 'Downloaded authosca-info.json');
  });

  const ulFile = $('ulFile');
  $('ulBtn').addEventListener('click', () => ulFile.click());
  ulFile.addEventListener('change', async () => {
    const f = ulFile.files && ulFile.files[0];
    ulFile.value = '';
    if (!f) return;
    note(ioMsg, '');
    try {
      if (!/\.json$/i.test(f.name) && f.type !== 'application/json') throw new Error('Choose a .json file.');
      if (f.size > MAX_FILE) throw new Error('That file is too large.');
      let data;
      try { data = JSON.parse(await f.text()); } catch (_) { throw new Error('That file is not valid JSON.'); }
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Unexpected file format.');
      const top = Object.keys(data);
      if (top.some((k) => !['format', 'version', 'exported_at', 'profile'].includes(k))) throw new Error('Unexpected file format.');
      if (data.format !== FORMAT || data.version !== 1) throw new Error('This is not an Authosca info file.');
      const clean = sanitize(data.profile);
      fillForm(clean);
      markDirty(true);
      note(ioMsg, 'Imported. Review it, then tap Save changes.');
    } catch (err) {
      note(ioMsg, err.message, true);
    }
  });

  // =========================================================
  // Settings popup
  // =========================================================
  const pop = $('settings');
  const gear = $('settingsBtn');
  const home = [$('home'), $('dock')];
  let popOpen = false;

  function placePop() {
    const r = $('hdBar').getBoundingClientRect();
    $('app').style.setProperty('--pop-top', Math.round(r.bottom + 14) + 'px');
  }
  function openPop() {
    if (!user || popOpen) return;
    popOpen = true;
    placePop();
    pop.removeAttribute('inert');
    pop.setAttribute('aria-hidden', 'false');
    home.forEach((n) => n.setAttribute('inert', ''));
    gear.setAttribute('aria-expanded', 'true');
    gear.setAttribute('aria-label', 'Close settings');
    pop.classList.add('open');
    startApps();
  }
  function closePop() {
    if (!popOpen) return;
    popOpen = false;
    pop.classList.remove('open');
    pop.setAttribute('aria-hidden', 'true');
    pop.setAttribute('inert', '');
    home.forEach((n) => n.removeAttribute('inert'));
    gear.setAttribute('aria-expanded', 'false');
    gear.setAttribute('aria-label', 'Open settings');
    stopApps();
  }
  gear.addEventListener('click', () => (popOpen ? closePop() : openPop()));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
  window.addEventListener('resize', () => { if (popOpen) placePop(); fitApps(); });

  // =========================================================
  // Apps carousel (infinite loop)
  // =========================================================
  const appsBox = $('apps');
  const track = $('appsTrack');
  const dots = $('appsDots');
  let apps = [];
  let appsSig = '';
  let appCount = 0;
  let autoTimer = null;
  let settleTimer = null;
  let userTouch = false;

  const isHttps = (s) => typeof s === 'string' && /^https:\/\//i.test(s);
  const pretty = (s) => String(s || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');

  function slide(a) {
    const s = el('div', 'app-slide');
    s.appendChild(el('div', 'app-name', a.name));
    s.appendChild(el('p', 'app-desc', a.description || 'No description provided.'));
    if (isHttps(a.link)) {
      const l = el('a', 'app-link', pretty(a.link));
      l.href = a.link;
      l.target = '_blank';
      l.rel = 'noopener noreferrer';
      s.appendChild(l);
    } else {
      s.appendChild(el('span', 'app-link plain', pretty(a.link) || 'No link'));
    }
    return s;
  }

  function slideW() { return track.clientWidth || 1; }
  function jump(i) {
    track.style.scrollSnapType = 'none';
    track.scrollLeft = i * slideW();
    void track.offsetWidth;
    track.style.scrollSnapType = '';
  }
  function currentIndex() {
    const n = appCount;
    if (n < 2) return 0;
    const i = Math.round(track.scrollLeft / slideW());
    return ((i - 1) % n + n) % n;
  }
  function paintDots() {
    const cur = currentIndex();
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === cur));
  }
  function fitApps() { if (appCount > 1) jump(Math.round(track.scrollLeft / slideW()) || 1); }

  function renderApps(list) {
    apps = list;
    appCount = list.length;
    track.replaceChildren();
    dots.replaceChildren();
    appsBox.classList.toggle('none', appCount === 0);
    if (!appCount) return;
    if (appCount === 1) {
      track.appendChild(slide(list[0]));
      return;
    }
    // [last] [1..n] [first]: scrolling past either end jumps to the real slide, so it loops forever
    track.appendChild(slide(list[appCount - 1]));
    list.forEach((a) => track.appendChild(slide(a)));
    track.appendChild(slide(list[0]));
    list.forEach(() => dots.appendChild(el('i')));
    requestAnimationFrame(() => { jump(1); paintDots(); });
  }

  track.addEventListener('scroll', () => {
    if (appCount < 2) return;
    paintDots();
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      const i = Math.round(track.scrollLeft / slideW());
      if (i <= 0) jump(appCount);
      else if (i >= appCount + 1) jump(1);
    }, 90);
  }, { passive: true });

  ['touchstart', 'pointerdown', 'wheel'].forEach((ev) => track.addEventListener(ev, () => { userTouch = true; }, { passive: true }));
  ['touchend', 'pointerup', 'touchcancel'].forEach((ev) => track.addEventListener(ev, () => { setTimeout(() => { userTouch = false; }, 3000); }, { passive: true }));

  function startApps() {
    stopApps();
    if (appCount > 1 && !reduceMotion()) {
      autoTimer = setInterval(() => {
        if (userTouch || document.hidden || !popOpen) return;
        track.scrollTo({ left: track.scrollLeft + slideW(), behavior: 'smooth' });
      }, 5000);
    }
    if (appCount > 1) requestAnimationFrame(() => { fitApps(); paintDots(); });
  }
  function stopApps() {
    if (autoTimer) clearInterval(autoTimer);
    autoTimer = null;
  }

  // =========================================================
  // Activity
  // =========================================================
  const actList = $('actList');
  const actEmpty = $('actEmpty');
  const actCount = $('actCount');
  let actSig = '';

  function ago(iso) {
    const t = Date.parse(iso);
    if (isNaN(t)) return '';
    const s = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (s < 45) return 'Just now';
    const m = Math.round(s / 60);
    if (m < 60) return m + 'm ago';
    const h = Math.round(m / 60);
    if (h < 24) return h + 'h ago';
    const d = Math.round(h / 24);
    if (d < 7) return d + 'd ago';
    return new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function renderActivity(list) {
    const sig = JSON.stringify(list.map((r) => [r.id, r.status])) + '|' + Math.floor(Date.now() / 60000);
    if (sig === actSig) return;
    actSig = sig;
    const frag = document.createDocumentFragment();
    list.forEach((r) => {
      const blocked = r.status !== 'approved';
      const li = el('li', 'act-item' + (blocked ? ' blocked' : ''));
      const ic = el('div', 'act-ic', Array.from(r.app_name || '?')[0].toUpperCase());
      ic.setAttribute('aria-hidden', 'true');
      const txt = el('div', 'act-txt');
      txt.appendChild(el('div', 'act-app', r.app_name));
      txt.appendChild(el('div', 'act-sub', [pretty(r.origin) || r.ip || 'Unknown location', ago(r.created_at)].filter(Boolean).join(' \u00b7 ')));
      li.append(ic, txt, el('span', 'act-tag', blocked ? 'Blocked' : 'Signed in'));
      frag.appendChild(li);
    });
    actList.replaceChildren(frag);
    actEmpty.hidden = list.length > 0;
    actCount.hidden = list.length === 0;
    actCount.textContent = String(list.length);
  }

  async function loadActivity() {
    if (!user) return;
    const uid = user.id;
    const d = await call('activity');
    if (!user || user.id !== uid || d.error) return;
    renderActivity(d.activity || []);
    const list = d.apps || [];
    const sig = JSON.stringify(list.map((a) => [a.name, a.link, a.description]));
    if (sig !== appsSig) {
      appsSig = sig;
      renderApps(list);
      if (popOpen) startApps();
    }
  }

  function resetActivity() {
    actSig = '';
    appsSig = '';
    actList.replaceChildren();
    actEmpty.hidden = false;
    actCount.hidden = true;
    renderApps([]);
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
    toggle.disabled = false;
    await Promise.all([loadActivity(), loadProfile()]);
  }

  // Reflect the card state on the power button, the card and the header
  function setActive(on) {
    cardActive = on;
    toggle.setAttribute('aria-checked', String(on));
    toggle.setAttribute('aria-label', on ? 'Card enabled, tap to disable' : 'Card disabled, tap to enable');
    $('cardState').textContent = on ? 'Enabled' : 'Disabled';
    $('hdStatus').textContent = on ? 'Card enabled' : 'Card disabled';
    document.querySelector('.card').classList.toggle('off', !on);
  }

  async function flipCard() {
    if (!cardId) return;
    const next = !cardActive;
    const uid = user && user.id;
    toggle.disabled = true;
    setActive(next);
    const d = await call('set_status', { enabled: next });
    if (!user || user.id !== uid) return;
    if (d.error) setActive(!next); // roll back if the server refused
    toggle.disabled = false;
  }
  toggle.addEventListener('click', flipCard);

  function startPolling() {
    stopPolling();
    timer = setInterval(() => { if (!document.hidden && !popOpen) loadActivity(); }, POLL_MS);
  }
  function stopPolling() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && user) loadActivity();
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

  let lastAvatar = null;
  function paintHeader() {
    if (!user) return;
    const name = displayName();
    $('hdName').textContent = name;
    $('cardName').textContent = name;
    const url = (profile && profile.avatar_url) || oauthAvatar;
    const key = name + '|' + url;
    if (key !== lastAvatar) {
      lastAvatar = key;
      paintAvatar($('avatar'), name, url);
    }
  }

  function render() {
    const meta = user.user_metadata || {};
    oauthAvatar = meta.avatar_url || meta.picture || null;
    profile = null;
    lastAvatar = null;

    $('greet').textContent = greeting();
    cardId = null;
    toggle.disabled = true;
    showQr(null);
    setActive(false);
    resetActivity();
    fillForm({});
    markDirty(false);
    note(setMsg, '');
    note(ioMsg, '');

    const name = displayName();
    $('hdName').textContent = name;
    $('cardName').textContent = name;
    lastAvatar = name + '|' + oauthAvatar;
    return paintAvatar($('avatar'), name, oauthAvatar);
  }

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
        closePop();
        showSplash();
        const avatarReady = render();
        window.scrollTo(0, 0);
        const uid = user.id;
        // Hold the splash until the card, activity, avatar and fonts are in (or MAX_SPLASH passes)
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
      closePop();
      user = null;
      profile = null;
      stopPolling();
      resetActivity();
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

  buildForm();

  if (sb) {
    sb.auth.onAuthStateChange((_event, session) => apply(session));
    sb.auth.getSession().then(({ data }) => apply(data.session));
  } else {
    apply(null);
  }
})();
