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

  const legal = { terms: '/T&C', policies: '/R&P', copyrights: '/C&L', guidelines: '/Guidelines', certificates: '/Guidelines' };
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
    { k: 'nickname', label: 'Nickname', q: 'What should we call you?', type: 'text', max: 30 },
    { k: 'legal_name', label: 'Legal name', q: 'What is your legal name?', type: 'text', max: 80 },
    { k: 'birthday', label: 'Birthday', q: 'When is your birthday?', type: 'date' },
    { k: 'pronouns', label: 'Pronouns', q: 'Which pronouns do you use?', type: 'select', opts: OPT.pronouns },
    { k: 'gender', label: 'Gender', q: 'What is your gender?', type: 'select', opts: OPT.gender },
    { k: 'sex', label: 'Sex', q: 'What is your sex?', type: 'select', opts: OPT.sex },
    { k: 'religion', label: 'Religion', q: 'What is your religion?', type: 'select', opts: OPT.religion },
    { k: 'languages', label: 'Languages', q: 'Which languages do you speak?', type: 'langs' },
    { k: 'avatar_url', label: 'Photo', q: 'Add a link to your photo', type: 'url' },
    { k: 'cover_url', label: 'Cover', q: 'Add a link to your cover', type: 'url' },
    { k: 'bio', label: 'Bio', q: 'Describe yourself in a line', type: 'bio', max: 120 },
    { k: 'home_address', label: 'Home', q: 'Where do you live?', type: 'text', max: 120 },
    { k: 'work_address', label: 'Work', q: 'Where do you work?', type: 'text', max: 120 },
  ];
  const GROUPS = [
    ['About you', ['nickname', 'legal_name', 'birthday', 'pronouns', 'gender', 'sex', 'religion', 'languages']],
    ['Profile', ['avatar_url', 'cover_url', 'bio']],
    ['Addresses', ['home_address', 'work_address']],
  ];
  const KEYS = FORM.map((f) => f.k);
  const WEIGHT = { nickname: 3, legal_name: 3, birthday: 2, avatar_url: 2 };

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

  const MAX_IMPORT_BYTES = 16 * 1024;
  const UNSAFE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
  const BLOCKED = {
    nickname: /[^\p{L}\p{M}\s.'\u2019-]/gu,
    legal_name: /[^\p{L}\p{M}\s.'\u2019-]/gu,
    home_address: /[^\p{L}\p{M}\p{N}\s,.#'\u2019\/-]/gu,
    work_address: /[^\p{L}\p{M}\p{N}\s,.#'\u2019\/-]/gu,
    bio: /[<>]/g,
    avatar_url: /[\s<>"'`\\]/g,
    cover_url: /[\s<>"'`\\]/g,
  };

  function guard(input, k) {
    if (!BLOCKED[k]) return;
    const clean = (s) => s.replace(UNSAFE, k.endsWith('_url') ? '' : ' ').replace(BLOCKED[k], '');
    const run = (e) => {
      if (e.isComposing) return;
      const next = clean(input.value);
      if (next === input.value) return;
      const at = input.selectionStart;
      const pos = at === null ? null : clean(input.value.slice(0, at)).length;
      input.value = next;
      if (pos !== null) input.setSelectionRange(pos, pos);
    };
    input.addEventListener('input', run);
    input.addEventListener('compositionend', run);
  }

  const askView = $('askView');
  const askBody = $('askBody');
  const askSave = $('askSave');
  const askMsg = $('askMsg');
  const rows = {};
  let field = null;
  let readValue = null;
  let saving = false;
  let loadFailed = false;

  const note = (node, text) => {
    node.textContent = text || '';
    node.hidden = !text;
  };
  const byKey = (k) => FORM.find((f) => f.k === k);
  const current = (k) => (k === 'languages' ? profile[k] || [] : profile[k] || '');
  const nameIn = (list, v) => (list.find((o) => o[0] === v) || [v, v])[1];

  function show(f) {
    const v = current(f.k);
    if (!v.length) return '';
    if (f.type === 'select') return nameIn(f.opts, v);
    if (f.type === 'langs') return v.map((l) => nameIn(LANGS, l)).join(', ');
    if (f.type === 'url') return 'Added';
    if (f.type === 'date') return new Date(v + 'T00:00:00Z').toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
    return v;
  }

  function buildList() {
    GROUPS.forEach(([title, keys]) => {
      const grp = el('div', 'grp');
      keys.forEach((k) => {
        const btn = el('button', 'row');
        btn.type = 'button';
        const val = el('span', 'row-val');
        btn.append(el('span', null, byKey(k).label), val);
        btn.addEventListener('click', () => {
          history.pushState({ sheet: 'edit', field: k }, '');
          showField(k);
        });
        rows[k] = { btn, val };
        grp.appendChild(btn);
      });
      grp.setAttribute('role', 'group');
      grp.setAttribute('aria-label', title);
      $('infoGroups').appendChild(grp);
    });
  }

  function paintScore() {
    const total = FORM.length;
    const filled = profile ? FORM.filter((f) => show(f)) : [];
    const sum = (list) => list.reduce((n, f) => n + (WEIGHT[f.k] || 1), 0);
    const ratio = sum(filled) / sum(FORM);
    const done = filled.length;
    const node = $('score');
    node.style.setProperty('--p', ratio * 100 + '%');
    node.setAttribute('aria-label', profile ? done + ' of ' + total + ' details added' : 'Details added');
    $('scoreText').textContent = profile ? done : '\u2013';
  }

  function paintList() {
    paintScore();
    FORM.forEach((f) => {
      const { btn, val } = rows[f.k];
      const text = profile ? show(f) : '';
      btn.disabled = !profile;
      val.textContent = profile ? text || 'Add' : '';
      val.classList.toggle('empty', !text);
    });
    $('exportBtn').disabled = !profile || saving;
    $('importBtn').disabled = !profile || saving;
    const msg = $('infoMsg');
    msg.classList.toggle('err', loadFailed);
    note(msg, profile ? '' : loadFailed ? "Couldn't load your info. Go back and try again." : 'Loading\u2026');
  }

  function showField(k) {
    const next = k && profile ? k : null;
    const last = field;
    field = next;
    $('infoList').hidden = !!field;
    askView.hidden = !field;
    $('editTitle').hidden = !!field;
    if (!field) {
      if (last) {
        $('editBody').scrollTop = 0;
        if (openName === 'edit') rows[last].btn.focus({ preventScroll: true });
        rows[last].btn.scrollIntoView({ block: 'nearest' });
      }
      return;
    }

    const f = byKey(field);
    const start = current(f.k);
    const hint = f.k === 'birthday' ? 'Apps can ask for this or your age.' : 'Apps can ask for this.';
    const hintNode = $('askHint');
    const setHint = (extra) => { hintNode.textContent = extra ? hint + ' ' + extra : hint; };
    const changed = () => { askSave.disabled = saving || JSON.stringify(readValue()) === JSON.stringify(start); };
    let focus = null;

    $('askTitle').textContent = f.q;
    $('editBody').scrollTop = 0;
    askBody.replaceChildren();
    askBody.inert = false;
    note(askMsg, '');
    setHint('');
    askSave.hidden = f.type === 'select';

    if (f.type === 'select') {
      const grp = el('div', 'grp');
      f.opts.concat([['', 'Prefer not to say']]).forEach(([v, l]) => {
        const b = el('button', 'row opt', l);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(v === start));
        b.addEventListener('click', () => saveField(f.k, v));
        grp.appendChild(b);
        if (v === start) focus = b;
      });
      readValue = () => start;
      askBody.appendChild(grp);
    } else if (f.type === 'langs') {
      const picked = new Set(start);
      const chips = el('div', 'chips');
      chips.setAttribute('role', 'group');
      chips.setAttribute('aria-label', f.label);
      const paint = () => {
        [...chips.children].forEach((c) => {
          const on = picked.has(c.dataset.code);
          c.setAttribute('aria-pressed', String(on));
          c.disabled = !on && picked.size >= MAX_LANGS;
        });
        setHint(picked.size + '/' + MAX_LANGS);
      };
      readValue = () => [...picked];
      LANGS.forEach(([code, name]) => {
        const c = el('button', 'chip', name);
        c.type = 'button';
        c.dataset.code = code;
        c.addEventListener('click', () => {
          if (!picked.delete(code) && picked.size < MAX_LANGS) picked.add(code);
          paint();
          changed();
        });
        chips.appendChild(c);
      });
      paint();
      askBody.appendChild(chips);
    } else {
      const input = el(f.type === 'bio' ? 'textarea' : 'input', 'in');
      input.setAttribute('aria-labelledby', 'askTitle');
      input.autocomplete = 'off';
      input.spellcheck = f.type === 'bio';
      if (f.type !== 'bio') input.type = f.type;
      if (f.max) input.maxLength = f.max;
      if (f.type === 'url') input.placeholder = 'https://';
      if (f.type === 'date') {
        const now = new Date();
        const max = new Date(now.getFullYear() - MIN_AGE, now.getMonth(), now.getDate());
        input.min = '1900-01-01';
        input.max = max.getFullYear() + '-' + String(max.getMonth() + 1).padStart(2, '0') + '-' + String(max.getDate()).padStart(2, '0');
      }
      if (f.type === 'url') input.maxLength = 300;
      input.value = start;
      guard(input, f.k);
      const extra = () => {
        if (f.type === 'bio') setHint(clen(input.value) + '/' + f.max);
        if (f.type === 'date') {
          try { setHint(input.value ? 'Age ' + ageOf(vBirthday(input.value)) + '.' : ''); } catch (_) { setHint(''); }
        }
      };
      readValue = () => (input.validity.badInput ? null : input.value);
      input.addEventListener('input', () => {
        note(askMsg, '');
        extra();
        changed();
      });
      extra();
      askBody.appendChild(input);
      focus = input;
    }
    changed();
    (focus || askBody.querySelector('button')).focus({ preventScroll: true });
  }

  async function saveField(k, value) {
    if (saving || !user || !profile) return;
    if (value === null) {
      note(askMsg, 'Finish the date first.');
      return;
    }
    if (JSON.stringify(value) === JSON.stringify(current(k))) {
      history.back();
      return;
    }
    let clean;
    try {
      const all = {};
      KEYS.forEach((key) => { all[key] = profile[key]; });
      all[k] = value;
      clean = sanitize(all);
    } catch (err) {
      note(askMsg, err.message);
      return;
    }
    saving = true;
    askSave.disabled = true;
    askBody.inert = true;
    note(askMsg, '');
    const uid = user.id;
    const d = await call('profile_set', { profile: clean });
    saving = false;
    askBody.inert = false;
    if (!user || user.id !== uid) return;
    if (d.error) {
      if (field === k) {
        note(askMsg, d.error);
        askSave.disabled = false;
      }
      return;
    }
    profile = d.profile;
    paintList();
    paintHeader();
    $('infoLive').textContent = byKey(k).label + ' saved.';
    if (field === k) history.back();
  }

  askView.addEventListener('submit', (e) => {
    e.preventDefault();
    if (field && !askSave.hidden && !askSave.disabled) saveField(field, readValue());
  });

  async function loadProfile() {
    if (!user) return;
    const uid = user.id;
    const d = await call('profile');
    if (!user || user.id !== uid) return;
    loadFailed = !!d.error && !profile;
    if (!d.error) profile = d.profile || {};
    paintList();
    paintHeader();
  }

  function exportProfile() {
    if (!profile) return;
    const data = {};
    KEYS.forEach((k) => { data[k] = k === 'languages' ? profile[k] || [] : profile[k] || null; });
    const json = JSON.stringify({ app: 'authosca', version: 1, profile: data }, null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = el('a');
    a.href = url;
    a.download = 'authosca-profile.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function parseImport(text) {
    let data;
    try { data = JSON.parse(text.replace(/^\ufeff/, '')); } catch (_) { throw new Error('That file is not valid JSON.'); }
    const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
    if (!isObject(data) || data.app !== 'authosca' || data.version !== 1 || !isObject(data.profile)) {
      throw new Error('That is not an Authosca export.');
    }
    const given = Object.keys(data.profile);
    if (given.some((k) => !KEYS.includes(k))) throw new Error('The file has unknown fields.');
    const all = {};
    KEYS.forEach((k) => { all[k] = given.includes(k) ? data.profile[k] : profile[k]; });
    return sanitize(all);
  }

  async function importProfile(file) {
    if (saving || !user || !profile) return;
    if (file.size > MAX_IMPORT_BYTES) return;
    const uid = user.id;
    try {
      const text = await file.text();
      if (!user || user.id !== uid || !profile) return;
      const clean = parseImport(text);
      const norm = (v) => JSON.stringify(v && v.length ? v : null);
      const changed = KEYS.filter((k) => norm(clean[k]) !== norm(profile[k]));
      if (!changed.length) return;
      const names = changed.map((k) => byKey(k).label).join(', ');
      if (!window.confirm('Import and replace these details? ' + names)) return;
      if (saving || !user || user.id !== uid) return;
      saving = true;
      paintList();
      const d = await call('profile_set', { profile: clean });
      saving = false;
      if (!user || user.id !== uid) return;
      if (d.error) {
        paintList();
        return;
      }
      profile = d.profile;
      paintList();
      paintHeader();
    } catch (err) {
      saving = false;
      if (!user || user.id !== uid) return;
      paintList();
    }
  }

  $('exportBtn').addEventListener('click', exportProfile);
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (file) importProfile(file);
  });

  const sheets = { profile: $('profileSheet'), edit: $('editSheet'), notif: $('notifSheet') };
  const scrim = $('scrim');
  const home = $('home');
  let openName = null;
  let opener = null;

  function showSheet(name) {
    if (name === openName) return;
    if (!openName) opener = document.activeElement;
    openName = name;
    $('about').hidden = true;
    if (name !== 'edit') showField(null);
    Object.keys(sheets).forEach((k) => {
      const open = k === name || (k === 'profile' && (name === 'edit' || name === 'notif'));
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
  function openSheet(name) {
    if (!user) return;
    showSheet(name);
    history.pushState({ sheet: name }, '');
    if (name === 'profile' || name === 'notif') loadActivity();
    if (!profile) {
      loadFailed = false;
      paintList();
      loadProfile();
    }
  }
  function closeSheet() {
    if (!openName) return;
    if (history.state && history.state.sheet) history.back();
    else showSheet(null);
  }
  $('profileBtn').addEventListener('click', () => openSheet('profile'));
  $('editBtn').addEventListener('click', () => openSheet('edit'));
  $('notifBtn').addEventListener('click', () => openSheet('notif'));
  scrim.addEventListener('click', closeSheet);
  $('setProfile').addEventListener('click', () => openSheet('edit'));
  $('setSwitch').addEventListener('click', () => $('logoutBtn').click());
  $('setUpgrade').addEventListener('click', (e) => { e.target.textContent = 'Coming soon'; });
  $('infoBtn').addEventListener('click', () => { $('about').hidden = false; });
  $('about').addEventListener('click', (e) => { if (e.target === $('about')) $('about').hidden = true; });
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeSheet));
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return;
    if (!$('askLayer').classList.contains('open')) closeSheet();
    else { const x = document.querySelector('.req.front .req-x'); if (x) x.click(); }
  });
  document.addEventListener('touchstart', () => {}, { passive: true });
  window.addEventListener('popstate', () => {
    const state = (user && history.state) || {};
    showSheet(state.sheet || null);
    showField(state.sheet === 'edit' ? state.field : null);
  });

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
    if (index % (apps.length + 1) === 0 && heroSlide.classList.contains('qr-on')) return;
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

  const SCOPE_NAMES = {
    name: 'name', nickname: 'nickname', email: 'email', avatar: 'photo', cover: 'cover', bio: 'bio', pronouns: 'pronouns',
    age: 'age', legal_name: 'legal name', birthday: 'birthday', sex: 'sex', gender: 'gender', religion: 'religion',
    home_address: 'home address', work_address: 'work address', languages: 'languages',
  };
  const OFFICIAL = {
    official: true,
    app_name: 'Authosca',
    icon: 'resource/brand/trans/Authosca.png',
    text: "Welcome to Authosca. When an app asks for Auth with your Authcard, you'll grant or deny access.",
  };
  const BADGE = 'M12 2l2.4 2 3.1-.2.8 3 2.6 1.7L19.8 11.4l1.1 2.9-2.6 1.7-.8 3-3.1-.2-2.4 2-2.4-2-3.1.2-.8-3-2.6-1.7 1.1-2.9-1.1-2.9 2.6-1.7.8-3 3.1.2z';
  const noteList = $('noteList');
  const askLayer = $('askLayer');
  const reqStack = $('reqStack');
  const appRoot = $('app');
  const reqNodes = new Map();
  let frontId = null;
  let frontSince = 0;
  const deadlines = new Map();
  const answering = new Set();
  const failures = new Map();
  let requests = [];
  let notices = [];
  let activityReady = false;
  let details = {};
  let feedAt = 0;
  let notesSig = null;
  let tick = null;
  let activitySeq = 0;

  const svgEl = (tag, attrs) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, attrs[k]));
    return n;
  };
  const statusOf = (r) => (r.status === 'pending' && deadlines.get(r.id) <= Date.now() ? 'expired' : r.status);
  const listScopes = (list) => (list || []).map((s) => SCOPE_NAMES[s] || s).join(', ');
  const clock = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  };

  function noteText(r) {
    if (r.official || r.notice) return r.text;
    const status = statusOf(r);
    if (status === 'pending') return 'Wants Auth with your Authcard and get your information.' + (r.scopes && r.scopes.length ? ' Requesting: ' + listScopes(r.scopes) + '.' : '');
    if (status === 'approved') return 'Authenticated with your Authcard. Shared: ' + listScopes(r.granted) + '.';
    if (status === 'denied') return 'Authentication denied. Nothing was shared.';
    return 'Auth request expired. Nothing was shared.';
  }

  function brandIcon(r) {
    const box = el('span', 'note-icon');
    box.setAttribute('aria-hidden', 'true');
    const sources = [];
    if (r.official) sources.push(r.icon || r.app_icon || OFFICIAL.icon);
    else {
      if (isHttps(r.app_icon)) sources.push(r.app_icon);
      if (isHttps(r.origin)) sources.push(r.origin.replace(/\/$/, '') + '/favicon.ico');
    }
    const next = () => {
      const src = sources.shift();
      if (!src) {
        box.textContent = Array.from(r.app_name || '?')[0].toUpperCase();
        return;
      }
      const img = new Image();
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onerror = next;
      img.src = src;
      box.replaceChildren(img);
    };
    next();
    return box;
  }

  function noteHead(r) {
    const head = el('div', 'note-head');
    const who = el('div', 'note-who');
    who.appendChild(el('h3', null, r.app_name));
    if (r.official) {
      const tag = el('span', 'note-sub', 'Official Account');
      const badge = svgEl('svg', { viewBox: '0 0 24 24', width: 14, height: 14, role: 'img', 'aria-label': 'Verified' });
      badge.append(
        svgEl('path', { d: BADGE, fill: 'currentColor' }),
        svgEl('path', { d: 'm8.5 12 2.4 2.4 4.6-4.8', fill: 'none', stroke: '#101211', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })
      );
      tag.appendChild(badge);
      who.appendChild(tag);
    } else if (isHttps(r.origin)) {
      const link = el('a', 'note-sub note-link', pretty(r.origin));
      link.href = r.origin;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      who.appendChild(link);
    } else if (!r.notice) {
      who.appendChild(el('span', 'note-sub', 'No website provided'));
    }
    head.append(brandIcon(r), who);
    return head;
  }

  const keyOf = (r) => (r.notice ? 'notice:' + r.id : r.official ? 'official' : r.id);
  const dismissKey = () => 'authosca:dismissed:' + user.id;
  const dismissed = new Set();
  function isDismissed(key) {
    try {
      return dismissed.has(user.id + key) || JSON.parse(localStorage.getItem(dismissKey()) || '[]').includes(key);
    } catch (_) {
      return dismissed.has(user.id + key);
    }
  }
  function dismiss(key) {
    dismissed.add(user.id + key);
    try {
      const saved = JSON.parse(localStorage.getItem(dismissKey()) || '[]');
      localStorage.setItem(dismissKey(), JSON.stringify([...saved, key].slice(-100)));
    } catch (_) {}
    paintNotes();
  }

  function footer(start, end) {
    const foot = el('div', 'req-foot');
    foot.append(el('p', null, start), el('p', null, end));
    return [el('hr', 'req-line'), foot];
  }
  const stamp = (time) => {
    const date = new Date(time);
    return isNaN(date) ? 'Time unavailable' : date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  };

  function fillNotice(node, r) {
    const head = noteHead(r);
    const close = el('button', 'req-x');
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss');
    const icon = svgEl('svg', { viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
    icon.appendChild(svgEl('path', { d: 'M6 6l12 12M18 6 6 18' }));
    close.appendChild(icon);
    close.addEventListener('click', () => {
      if (frontId === keyOf(r) && Date.now() - frontSince > 600) dismiss(keyOf(r));
    });
    head.appendChild(close);
    node.replaceChildren(head, el('p', 'note-text notice-text', noteText(r)), ...footer(stamp(r.official && !r.notice ? user.created_at : r.created_at), r.kind || 'Announcement'));
  }

  function noteCard(r) {
    const card = el('article', 'note');
    const from = details[r.id] || {};
    const side = r.official || r.notice ? r.kind || 'Announcement'
      : [from.ip ? 'IP ' + from.ip : 'IP unknown', (from.location || '').split(',')[0]].filter(Boolean).join(', ');
    card.append(noteHead(r), el('p', 'note-text', noteText(r)), ...footer(stamp(r.official && !r.notice ? user && user.created_at : r.created_at), side));
    return card;
  }

  const stateOf = (r) => [r.id, statusOf(r), answering.has(r.id), failures.get(r.id) || '', JSON.stringify(details[r.id] || '')].join(':');

  function fillRequest(node, r) {
    const row = el('div', 'req-row');
    const left = el('p', 'note-time', 'Expires in ' + clock(deadlines.get(r.id) - Date.now()));
    left.dataset.until = deadlines.get(r.id);
    const actions = el('div', 'req-cta');
    [['Deny', false, 'btn note-btn gs-btn-dark'], ['Grant Access', true, 'btn btn-primary note-btn']].forEach(([label, approve, cls]) => {
      const b = el('button', cls, label);
      b.type = 'button';
      b.disabled = answering.has(r.id);
      b.addEventListener('click', () => {
        if (frontId === r.id && Date.now() - frontSince > 600) decide(r.id, approve);
      });
      actions.appendChild(b);
    });
    const meta = el('div', 'req-meta');
    const made = new Date(r.created_at);
    meta.append(left, el('p', 'note-time', isNaN(made) ? 'Time unavailable' : made.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })));
    row.append(meta, actions);
    const from = details[r.id] || {};
    node.replaceChildren(noteHead(r), el('p', 'note-text', noteText(r)), row, ...footer(from.ip ? 'IP ' + from.ip : 'IP unknown', from.location || 'Location unknown'));
    if (failures.has(r.id)) {
      const msg = el('p', 'set-msg err', failures.get(r.id));
      msg.setAttribute('role', 'alert');
      node.appendChild(msg);
    }
  }

  function paintStack() {
    const pending = user ? requests.filter((r) => statusOf(r) === 'pending') : [];
    const news = user && activityReady ? [...notices, OFFICIAL].filter((r) => !isDismissed(keyOf(r))) : [];
    const waiting = [...pending, ...news];
    const ids = new Set(waiting.map(keyOf));
    reqNodes.forEach((node, id) => {
      if (ids.has(id)) return;
      reqNodes.delete(id);
      node.classList.add('out');
      node.inert = true;
      setTimeout(() => node.remove(), 420);
    });
    waiting.forEach((r, i) => {
      const key = keyOf(r);
      let node = reqNodes.get(key);
      if (!node) {
        node = el('article', 'req');
        node.tabIndex = -1;
        reqNodes.set(key, node);
        reqStack.appendChild(node);
      }
      const sig = stateOf(r);
      if (node.dataset.sig !== sig) {
        node.dataset.sig = sig;
        if (r.official || r.notice) fillNotice(node, r);
        else fillRequest(node, r);
      }
      node.classList.toggle('front', i === 0);
      node.inert = i > 0;
    });
    const open = waiting.length > 0;
    askLayer.classList.toggle('open', open);
    askLayer.toggleAttribute('inert', !open);
    appRoot.toggleAttribute('inert', open);
    const next = open ? keyOf(waiting[0]) : null;
    if (open) askLayer.setAttribute('aria-label', pending.length ? 'Auth request' : 'Notification');
    if (next !== frontId) {
      frontId = next;
      frontSince = Date.now();
      if (next) reqNodes.get(next).focus({ preventScroll: true });
    }
  }

  function paintNotes() {
    const sig = user ? 'u|' + requests.map(stateOf).join('|') + '|' + JSON.stringify(notices) : '';
    if (sig !== notesSig) {
      notesSig = sig;
      noteList.replaceChildren(...requests.map(noteCard), ...notices.map(noteCard), noteCard(OFFICIAL));
    }
    paintStack();
    const waiting = requests.some((r) => statusOf(r) === 'pending');
    if (waiting && !tick) tick = setInterval(countDown, 1000);
    if (!waiting && tick) {
      clearInterval(tick);
      tick = null;
    }
  }

  function countDown() {
    document.querySelectorAll('[data-until]').forEach((n) => {
      n.textContent = 'Expires in ' + clock(Number(n.dataset.until) - Date.now());
    });
    paintNotes();
  }

  async function decide(id, approve) {
    if (!user || answering.has(id)) return;
    const uid = user.id;
    answering.add(id);
    failures.delete(id);
    paintNotes();
    const d = await call('decide', { request_id: id, approve });
    answering.delete(id);
    if (!user || user.id !== uid) return;
    if (d.error) failures.set(id, d.error);
    else requests = requests.map((r) => (r.id === id ? { ...r, status: d.status, granted: d.granted } : r));
    paintNotes();
    loadActivity();
  }

  // Announcements and device details: fetched for new requests, otherwise once a minute
  async function loadFeed(uid) {
    if (!sb || (Date.now() - feedAt < 60000 && requests.every((r) => details[r.id]))) return;
    feedAt = Date.now();
    const { data, error } = await sb.functions.invoke('authosca-feed', { body: {} });
    if (error || !data || !user || user.id !== uid) return;
    details = data.details || {};
    notices = (data.notices || []).map((n) => ({ ...n, notice: true }));
  }

  async function loadActivity() {
    if (!user) return;
    const uid = user.id;
    const seq = ++activitySeq;
    const d = await call('activity');
    if (!user || user.id !== uid || seq !== activitySeq || d.error) return;
    requests = d.activity || [];
    await loadFeed(uid).catch(() => {});
    if (!user || user.id !== uid || seq !== activitySeq) return;
    activityReady = true;
    requests.forEach((r) => {
      if (r.status === 'pending' && !deadlines.has(r.id)) deadlines.set(r.id, Date.now() + (r.expires_in || 0) * 1000);
    });
    paintNotes();
    const list = d.apps || [];
    const sig = JSON.stringify(list.map((a) => [a.name, a.link, a.description]));
    if (sig !== appsSig) {
      appsSig = sig;
      renderApps(list);
    }
  }

  function resetActivity() {
    appsSig = '';
    activitySeq++;
    requests = [];
    notices = [];
    details = {};
    feedAt = 0;
    activityReady = false;
    notesSig = null;
    deadlines.clear();
    answering.clear();
    failures.clear();
    paintNotes();
    renderApps([]);
  }

  // The logo gives way to the QR once loading is done and the card is on
  let revealed = false;
  function syncQr() {
    const on = revealed && cardActive && !!$('cardQr').firstChild;
    heroSlide.classList.toggle('qr-on', on);
    $('cardQr').setAttribute('aria-hidden', String(!on));
    schedule();
  }

  function showQr(text) {
    const box = $('cardQr');
    box.replaceChildren();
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
      syncQr();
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
    syncQr();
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
      if (document.hidden) return;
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
    $('setNick').textContent = (profile && profile.nickname) || name;
    $('setLegal').textContent = (profile && profile.legal_name) || 'Add your legal name';
    const url = (profile && profile.avatar_url) || oauthAvatar;
    const key = name + '|' + url;
    if (key !== lastAvatar) {
      lastAvatar = key;
      paintAvatar($('avatar'), name, url);
      paintAvatar($('setAv'), name, url);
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
    loadFailed = false;
    showField(null);
    paintList();

    const name = displayName();
    $('hdName').textContent = name;
    lastAvatar = name + '|' + oauthAvatar;
    $('setNick').textContent = (profile && profile.nickname) || name;
    $('setLegal').textContent = (profile && profile.legal_name) || 'Add your legal name';
    paintAvatar($('setAv'), name, oauthAvatar);
    return paintAvatar($('avatar'), name, oauthAvatar);
  }

  function apply(session) {
    if (session) {
      const isNew = !user || user.id !== session.user.id;
      user = session.user;
      if (isNew) {
        showSheet(null);
        showSplash();
        revealed = false;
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
        ]).then(() => {
          if (!user || user.id !== uid) return;
          hideSplash();
          setTimeout(() => { if (user && user.id === uid) { revealed = true; syncQr(); } }, 1000);
        });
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
    const app = $('app');
    app.classList.add('leaving');
    try {
      if (!reduceMotion()) await wait(300);
      document.querySelector('.gs').classList.add('entering');
      if (sb) await sb.auth.signOut();
      apply(null);
    } finally {
      app.classList.remove('leaving');
      logoutBtn.disabled = false;
    }
  });

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) providerBtns.forEach((b) => { b.disabled = false; });
  });

  buildList();

  if (sb) {
    sb.auth.onAuthStateChange((_event, session) => apply(session));
    sb.auth.getSession().then(({ data }) => apply(data.session));
  } else {
    apply(null);
  }
})();
