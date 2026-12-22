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
  let profile = null;
  let oauthAvatar = null;

  const POLL_MS = 4000;

  const root = document.documentElement;
  const MIN_SPLASH = 400;
  const MAX_SPLASH = 6000;
  const showSplash = () => root.classList.add('splash-on');
  const hideSplash = () => root.classList.remove('splash-on');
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

  const form = $('setForm');
  const saveBtn = $('setSave');
  const setMsg = $('setMsg');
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

  const sheets = { card: $('cardSheet'), profile: $('profileSheet'), edit: $('editSheet') };
  const scrim = $('scrim');
  const home = $('home');
  let openName = null;
  let opener = null;

  function showSheet(name) {
    if (name === openName) return;
    if (name === 'profile' && openName !== 'edit') restSheet();
    if (!openName) opener = document.activeElement;
    openName = name;
    Object.keys(sheets).forEach((k) => {
      const open = k === name || (k === 'profile' && name === 'edit');
      sheets[k].classList.toggle('open', open);
      sheets[k].toggleAttribute('inert', k !== name);
    });
    scrim.classList.toggle('open', !!name);
    home.toggleAttribute('inert', !!name);
    if (name) {
      const target = sheets[name].querySelector('[data-close]') || sheets[name];
      target.focus({ preventScroll: true });
    } else {
      if (opener) opener.focus({ preventScroll: true });
      schedule();
    }
  }
  const grip = $('grip');
  let drag = null;
  let dragged = false;
  let sheetY = 0;

  function moveSheet(y) {
    sheetY = y;
    sheets.profile.style.setProperty('--y', y + 'px');
  }
  function restSheet() {
    moveSheet(0);
  }
  function endDrag() {
    if (!drag) return;
    drag = null;
    sheets.profile.classList.remove('dragging');
    if (dragged && sheets.profile.offsetHeight - sheetY < window.innerHeight * 0.3) closeSheet();
  }
  grip.addEventListener('pointerdown', (e) => {
    drag = { start: e.clientY, from: sheetY };
    dragged = false;
    grip.setPointerCapture(e.pointerId);
    sheets.profile.classList.add('dragging');
  });
  grip.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.start;
    if (Math.abs(dy) > 6) dragged = true;
    if (dragged) moveSheet(Math.min(sheets.profile.offsetHeight, Math.max(0, drag.from + dy)));
  });
  grip.addEventListener('pointerup', endDrag);
  grip.addEventListener('pointercancel', endDrag);
  grip.addEventListener('click', () => {
    if (!dragged) closeSheet();
    dragged = false;
  });

  function openSheet(name) {
    if (!user) return;
    showSheet(name);
    history.pushState({ sheet: name }, '');
    if (name === 'profile') loadActivity();
  }
  function closeSheet() {
    if (!openName) return;
    if (history.state && history.state.sheet) history.back();
    else showSheet(null);
  }
  $('cardBtn').addEventListener('click', () => openSheet('card'));
  $('profileBtn').addEventListener('click', () => openSheet('profile'));
  $('editBtn').addEventListener('click', () => openSheet('edit'));
  scrim.addEventListener('click', closeSheet);
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('popstate', () => showSheet(user && history.state ? history.state.sheet || null : null));

  const stage = $('stage');
  const deck = $('deck');
  const dots = $('dots');
  const heroSlide = deck.firstElementChild;
  const heroTitle = $('heroTitle');
  const heroDesc = $('heroDesc');
  const heroLink = $('heroLink');
  const HERO = { title: heroTitle.textContent, desc: heroDesc.textContent };
  let apps = [];
  let appsSig = '';
  let index = 0;
  let autoTimer = null;
  let downX = null;

  const isHttps = (s) => typeof s === 'string' && /^https:\/\//i.test(s);
  const pretty = (s) => String(s || '').replace(/^https?:\/\//i, '').replace(/\/$/, '');

  function paintDeck() {
    const total = deck.children.length;
    [...deck.children].forEach((s, i) => {
      let off = (i - index + total) % total;
      if (off > total / 2) off -= total;
      const pos = Math.abs(off) > 2 ? 'far' : String(off);
      const old = s.dataset.pos;
      s.classList.toggle('jump', old !== 'far' && pos !== 'far' && Math.abs(Number(old) - off) > 1);
      s.dataset.pos = pos;
    });
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === index % (apps.length + 1)));
    const current = index % (apps.length + 1);
    const a = current ? apps[current - 1] : null;
    heroTitle.textContent = a ? a.name : HERO.title;
    heroDesc.textContent = a ? a.description || 'No description provided.' : HERO.desc;
    heroLink.hidden = !(a && isHttps(a.link));
    if (!heroLink.hidden) {
      heroLink.href = a.link;
      heroLink.textContent = pretty(a.link);
    }
  }

  function schedule(delay) {
    clearTimeout(autoTimer);
    if (!user || !apps.length || reduceMotion()) return;
    autoTimer = setTimeout(() => {
      if (!document.hidden && !openName && downX === null) go(index + 1);
      else schedule();
    }, delay || (index % (apps.length + 1) ? 4000 : 6000));
  }

  function go(i, delay) {
    const total = deck.children.length;
    index = ((i % total) + total) % total;
    paintDeck();
    schedule(delay);
  }

  function renderApps(list) {
    apps = list;
    index = 0;
    deck.replaceChildren(heroSlide);
    dots.replaceChildren();
    list.forEach((a, i) => {
      const s = el('div', 'slide tile' + (i % 2 ? '' : ' light'));
      s.dataset.pos = 'far';
      s.append(el('b', null, Array.from(a.name || '?')[0].toUpperCase()), el('span', null, a.name));
      deck.appendChild(s);
    });
    if (list.length) {
      const set = [...deck.children];
      while (deck.children.length < 5) set.forEach((s) => deck.appendChild(s.cloneNode(true)));
    }
    if (list.length) for (let i = 0; i <= list.length; i++) dots.appendChild(el('i'));
    paintDeck();
    schedule();
  }

  stage.addEventListener('pointerdown', (e) => { downX = e.clientX; });
  stage.addEventListener('pointercancel', () => { downX = null; });
  window.addEventListener('pointerup', (e) => {
    if (downX === null) return;
    const dx = e.clientX - downX;
    downX = null;
    if (!apps.length) return;
    const side = e.target.closest ? e.target.closest('.slide') : null;
    if (Math.abs(dx) > 35) go(index + (dx < 0 ? 1 : -1), 10000);
    else if (side && (side.dataset.pos === '1' || side.dataset.pos === '-1')) go(index + Number(side.dataset.pos), 10000);
  });

  async function loadActivity() {
    if (!user) return;
    const uid = user.id;
    const d = await call('activity');
    if (!user || user.id !== uid || d.error) return;
    const list = d.apps || [];
    const sig = JSON.stringify(list.map((a) => [a.name, a.link, a.description]));
    if (sig !== appsSig) {
      appsSig = sig;
      renderApps(list);
    }
  }

  function resetActivity() {
    appsSig = '';
    renderApps([]);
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
      const q = 3;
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
      p.setAttribute('fill', '#171b1a');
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

  function setActive(on) {
    cardActive = on;
    toggle.setAttribute('aria-checked', String(on));
    $('cardBtn').disabled = !cardId || !on;
  }

  async function flipCard() {
    if (!cardId) return;
    const next = !cardActive;
    const uid = user && user.id;
    toggle.disabled = true;
    setActive(next);
    const d = await call('set_status', { enabled: next });
    if (!user || user.id !== uid) return;
    if (d.error) setActive(!next);
    toggle.disabled = false;
  }
  toggle.addEventListener('click', flipCard);

  function startPolling() {
    stopPolling();
    timer = setInterval(() => {
      if (document.hidden || openName === 'edit') return;
      if (cardId) loadActivity();
      else loadCard();
    }, POLL_MS);
  }
  function stopPolling() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && user) loadActivity();
  });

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
        showSheet(null);
        showSplash();
        const avatarReady = render();
        window.scrollTo(0, 0);
        const uid = user.id;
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
      if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    } else {
      showSheet(null);
      user = null;
      profile = null;
      stopPolling();
      resetActivity();
      hideSplash();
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
