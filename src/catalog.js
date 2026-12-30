import {
  mountLangToggle,
  getLang,
  t,
  translateNote,
  translateFamily,
  translateCategory,
  formatConcentrationI18n,
  translateVibe,
} from './i18n.js?v=2';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
mountLangToggle('.header-nav');

const stage = $('stage');
const shelf = $('shelf');
const detail = $('detail');
const searchShell = $('search-shell');
const searchInput = $('search-input');
const searchClear = $('search-clear');
const searchDropdown = $('search-dropdown');
const searchBackdrop = $('search-backdrop');
const selectedTagsEl = $('selected-tags');
const ddCategories = $('dd-categories');
const ddFamilies = $('dd-families');
const ddNotes = $('dd-notes');
const emptyStateEl = $('empty-state');
const emptyMsgEl = $('empty-msg');
const emptyAltsEl = $('empty-alts');
const emptyAltsRowEl = $('empty-alts-row');
const emptyClear = $('empty-clear');

const CATEGORIES = [
  { key: 'male', label: 'Men' },
  { key: 'female', label: 'Women' },
  { key: 'unisex', label: 'Unisex' },
];

const FAMILIES = [
  {
    key: 'floral',
    label: 'Floral',
    tokens: ['floral', 'rose', 'tuberose', 'white floral'],
  },
  {
    key: 'fresh',
    label: 'Fresh',
    tokens: ['fresh', 'citrus', 'aquatic', 'marine', 'green', 'aromatic', 'clean', 'soapy', 'solar'],
  },
  {
    key: 'woody',
    label: 'Woody',
    tokens: ['woody', 'leather', 'chypre', 'vetiver', 'sandalwood'],
  },
  {
    key: 'oriental',
    label: 'Oriental',
    tokens: ['amber', 'oriental', 'spicy', 'vanilla', 'gourmand', 'tobacco', 'fougère', 'fougere'],
  },
];

const KEY_NOTES = [
  { label: 'Bergamot', img: '/public/ingredients/bergamot.jpg' },
  { label: 'Vanilla', img: '/public/ingredients/vanilla.jpg' },
  { label: 'Sandalwood', img: '/public/ingredients/sandalwood.jpg' },
  { label: 'Patchouli', img: '/public/ingredients/patchouli.avif' },
  { label: 'Vetiver', img: '/public/ingredients/vetiver.jpg' },
  { label: 'Musk', img: '/public/ingredients/white-musk.jpg' },
  { label: 'Cedar', img: '/public/ingredients/cedar.jpg' },
  { label: 'Amber', img: '/public/ingredients/amber.jpg' },
  { label: 'Jasmine', img: '/public/ingredients/jasmine.jpg' },
  { label: 'Rose', img: '/public/ingredients/rose.jpg' },
  { label: 'Tonka Bean', img: '/public/ingredients/tonka-bean.jpg' },
  { label: 'Pink Pepper', img: '/public/ingredients/pink-pepper.jpg' },
  { label: 'Orange Blossom', img: '/public/ingredients/orange-blossom.jpg' },
  { label: 'Iris', img: '/public/ingredients/iris.jpg' },
  { label: 'Mandarin', img: '/public/ingredients/mandarin.jpg' },
  { label: 'Lemon', img: '/public/ingredients/lemon.jpg' },
  { label: 'Lavender', img: '/public/ingredients/lavender.jpg' },
  { label: 'Grapefruit', img: '/public/ingredients/grapefruit.jpg' },
  { label: 'Tuberose', img: '/public/ingredients/tuberose.jpg' },
  { label: 'Mint', img: '/public/ingredients/mint.jpg' },
];

const NOTE_ALTERNATIVES = [
  { keys: ['hinoki', 'cypress', 'pine', 'fir', 'spruce', 'forest', 'woody', 'wood', 'bamboo', 'eucalyptus', 'juniper'], alts: ['Cedar', 'Sandalwood', 'Vetiver', 'Cypress'] },
  { keys: ['smoke', 'smoky', 'ash', 'bonfire', 'charcoal', 'birch', 'incense', 'frankincense'], alts: ['Amber', 'Cedar', 'Patchouli', 'Vetiver'] },
  { keys: ['matcha', 'green tea', 'oolong', 'tea', 'herbal', 'green', 'leaf', 'grass'], alts: ['Mint', 'Vetiver', 'Bergamot', 'Lavender'] },
  { keys: ['cherry', 'berry', 'strawberry', 'raspberry', 'peach', 'plum', 'fruity', 'sweet'], alts: ['Vanilla', 'Tonka Bean', 'Rose', 'Mandarin'] },
  { keys: ['cocoa', 'chocolate', 'caramel', 'honey', 'praline', 'coffee', 'espresso', 'gourmand'], alts: ['Vanilla', 'Tonka Bean', 'Amber', 'Sandalwood'] },
  { keys: ['coconut', 'solar', 'tropical', 'sunscreen', 'beach', 'sea', 'ocean', 'marine', 'salt', 'aquatic'], alts: ['Bergamot', 'Orange Blossom', 'Musk', 'Lemon'] },
  { keys: ['lily', 'magnolia', 'gardenia', 'peony', 'freesia', 'violet', 'floral', 'flower', 'petal'], alts: ['Jasmine', 'Rose', 'Tuberose', 'Iris'] },
  { keys: ['yuzu', 'blood orange', 'lime', 'citron', 'pomelo', 'citrus', 'fresh', 'clean', 'soap'], alts: ['Bergamot', 'Grapefruit', 'Lemon', 'Mandarin'] },
  { keys: ['suede', 'leather', 'animalic', 'spicy', 'pepper', 'cinnamon', 'cardamom', 'saffron', 'oud', 'agarwood'], alts: ['Amber', 'Pink Pepper', 'Cedar', 'Patchouli'] },
];

const DEFAULT_ALTERNATIVES = ['Bergamot', 'Cedar', 'Vanilla', 'Musk'];

function getAlternativeNotes(rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return DEFAULT_ALTERNATIVES;
  for (const group of NOTE_ALTERNATIVES) {
    if (group.keys.some((k) => q.includes(k) || k.includes(q))) {
      return group.alts;
    }
  }
  return DEFAULT_ALTERNATIVES;
}

function getActiveNoteTerms() {
  const terms = [...selectedNotes];
  const q = queryText.trim();
  if (q && !terms.some((t) => t.toLowerCase() === q.toLowerCase())) {
    terms.push(q);
  }
  return terms;
}

function getMatchedNoteCue(p) {
  const terms = getActiveNoteTerms();
  if (!terms.length) return '';
  const isZh = getLang() === 'zh';
  const hits = [];
  for (const term of terms) {
    const tLow = term.toLowerCase();
    const layers = [];
    if (p.base_notes.some((n) => n.toLowerCase().includes(tLow))) layers.push(t('cat.baseNotes'));
    if (p.heart_notes.some((n) => n.toLowerCase().includes(tLow))) layers.push(t('cat.heartNotes'));
    if (p.top_notes.some((n) => n.toLowerCase().includes(tLow))) layers.push(t('cat.topNotes'));
    if (layers.length) {
      const enLabel = term.charAt(0).toUpperCase() + term.slice(1);
      const label = isZh ? translateNote(enLabel) : enLabel;
      hits.push(`${label} · ${layers.join(' / ')}`);
    }
  }
  return hits.join('   •   ');
}

function noteProminenceScore(p) {
  const terms = getActiveNoteTerms();
  if (!terms.length) return 0;
  let score = 0;
  for (const term of terms) {
    const t = term.toLowerCase();
    if (p.base_notes.some((n) => n.toLowerCase().includes(t))) score += 3;
    if (p.heart_notes.some((n) => n.toLowerCase().includes(t))) score += 2;
    if (p.top_notes.some((n) => n.toLowerCase().includes(t))) score += 1;
  }
  return score;
}

function applyAlternativeNote(note) {
  queryText = '';
  searchInput.value = '';
  selectedNotes.add(note);
  // If combining with existing category/family filters still yields 0 matches, relax them
  if (!allPerfumes.some(matchesFilters)) {
    selectedCategories.clear();
    selectedFamilies.clear();
    selectedNotes.clear();
    selectedNotes.add(note);
  }
  renderSelectedTags();
  syncDropdownPills();
  buildShelf();
}

function renderEmptyState() {
  const q = queryText.trim();
  emptyMsgEl.textContent = t('cat.emptyMsg');
  const alts = getAlternativeNotes(q).slice(0, 3);
  emptyAltsRowEl.innerHTML = '';
  alts.forEach((note) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-pill';
    chip.textContent = translateNote(note);
    chip.addEventListener('click', () => applyAlternativeNote(note));
    emptyAltsRowEl.appendChild(chip);
  });
  emptyAltsEl.hidden = false;
  emptyStateEl.hidden = false;
}

let allPerfumes = [];
let items = [];
let nodes = [];

const params = new URLSearchParams(window.location.search);
const initialFamily = (params.get('family') || '').toLowerCase();
let selectedCategories = new Set();
let selectedFamilies = new Set(
  FAMILIES.some((f) => f.key === initialFamily) ? [initialFamily] : []
);
let selectedNotes = new Set(params.get('note') ? [params.get('note')] : []);
let queryText = '';
let activeSlug = params.get('perfume') || '';
let dropdownOpen = false;

let H = 320;
let bw = 200;
let slotW = 190;
let W = window.innerWidth;

let s = 0;
let T = 0;
let hover = -1;
let active = -1;
let isOpen = false;
let isCompareOpen = false;
let compareMode = false;
let compareSlugs = [];
let onCenter = false;

const compareModeBtn = $('compare-mode-btn');
const capCompareWrap = $('capCompareWrap');
const capCompareCheck = $('capCompareCheck');
const dCompareBtn = $('dCompareBtn');
const compareTray = $('compare-tray');
const cmpTrayItems = $('cmp-tray-items');
const cmpOpenBtn = $('cmp-open-btn');
const cmpClearBtn = $('cmp-clear-btn');
const compareModal = $('compare-modal');
const cmpClose = $('cmp-close');
const cmpGrid = $('cmp-grid');

let mx = W / 2;
let my = window.innerHeight / 2;
let tiltX = 0;
let tiltY = 0;

let dragging = false;
let dragMoved = false;
let dx0 = 0;
let T0 = 0;
let wheelTimer = null;

function measure() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;height:var(--H)';
  document.body.appendChild(probe);
  H = probe.getBoundingClientRect().height;
  probe.remove();

  W = window.innerWidth;
  bw = Math.round(H * 0.72);
  slotW = Math.round(H * (W < 640 ? 0.56 : 0.62));
  stage.style.setProperty('--bw', `${bw}px`);
}

function rel(v, center) {
  return v - center;
}

function clampTarget(v) {
  return Math.max(0, Math.min(Math.max(0, items.length - 1), v));
}

function rubberBand(v) {
  const max = Math.max(0, items.length - 1);
  if (v < 0) return v * 0.28;
  if (v > max) return max + (v - max) * 0.28;
  return v;
}

function spreadX(r) {
  const clamp = Math.max(-1, Math.min(1, r));
  const bump = (clamp + Math.sin(Math.PI * clamp) / Math.PI) / 2;
  const extra = Math.abs(r) >= 1 ? Math.sign(r) * 0.5 : bump;
  return r * slotW + extra * (H * 0.34);
}

function smoothstep(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

function go(target) {
  T = clampTarget(target);
}

function swapCaption(el, html, dir) {
  const olds = [...el.children];
  const nu = document.createElement('span');
  nu.innerHTML = html;
  el.appendChild(nu);

  if (!olds.length || reduce) {
    olds.forEach((o) => o.remove());
    return;
  }
  const timing = { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
  nu.animate(
    [{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0)' }],
    timing
  );
  olds.forEach((old) => {
    if (old.dataset.out) return;
    old.dataset.out = '1';
    const from = getComputedStyle(old).transform;
    old.getAnimations().forEach((a) => a.cancel());
    old.animate(
      [
        { transform: from === 'none' ? 'translateY(0)' : from },
        { transform: `translateY(${-dir * 105}%)` },
      ],
      timing
    ).onfinish = () => old.remove();
  });
}

function syncArrows() {
  const max = Math.max(0, items.length - 1);
  $('prev').classList.toggle('is-disabled', !items.length || active <= 0);
  $('next').classList.toggle('is-disabled', !items.length || active >= max);
}

function setActive(i, dir) {
  if (i === active || !items[i]) return;
  active = i;
  const p = items[i];
  swapCaption($('capT'), p.name, dir);
  swapCaption($('capS'), `${p.brand} · ${translateFamily(p.scent_family)}`, dir);
  swapCaption($('capN'), getMatchedNoteCue(p), dir);
  syncArrows();
  syncShelfCompareCheckbox();
}

/* ---------- Filtering ---------- */
function matchesFilters(p) {
  if (selectedCategories.size && !selectedCategories.has(p.category)) return false;

  if (selectedFamilies.size) {
    const sf = (p.scent_family || '').toLowerCase();
    const matched = [...selectedFamilies].some((fkey) => {
      const fam = FAMILIES.find((f) => f.key === fkey);
      return fam && fam.tokens.some((tok) => sf.includes(tok));
    });
    if (!matched) return false;
  }

  if (selectedNotes.size) {
    const hay = [...p.top_notes, ...p.heart_notes, ...p.base_notes].map((n) => n.toLowerCase());
    for (const selected of selectedNotes) {
      if (!hay.some((n) => n.includes(selected.toLowerCase()))) return false;
    }
  }

  if (queryText.trim()) {
    const q = queryText.trim().toLowerCase();
    const hay = [
      p.name,
      p.brand,
      p.scent_family,
      p.concentration,
      ...p.top_notes,
      ...p.heart_notes,
      ...p.base_notes,
    ]
      .join(' ')
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }

  return true;
}

function renderSelectedTags() {
  selectedTagsEl.innerHTML = '';

  const addChip = (label, onRemove) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'sel-chip';
    chip.innerHTML = `<span>${label}</span><span class="sel-chip-x" aria-hidden="true">×</span>`;
    chip.addEventListener('click', (e) => {
      e.stopPropagation();
      onRemove();
    });
    selectedTagsEl.appendChild(chip);
  };

  for (const key of selectedCategories) {
    const c = CATEGORIES.find((x) => x.key === key);
    if (c) addChip(translateCategory(c.key), () => toggleSet(selectedCategories, key));
  }
  for (const key of selectedFamilies) {
    const f = FAMILIES.find((x) => x.key === key);
    if (f) addChip(translateFamily(f.label), () => toggleSet(selectedFamilies, key));
  }
  for (const label of selectedNotes) {
    addChip(translateNote(label), () => toggleSet(selectedNotes, label));
  }

  const hasTags = selectedCategories.size || selectedFamilies.size || selectedNotes.size;
  searchInput.placeholder = hasTags ? '' : t('cat.placeholder');
  syncSearchClear();
}

function syncSearchClear() {
  if (!searchClear) return;
  const hasAny =
    selectedCategories.size > 0 ||
    selectedFamilies.size > 0 ||
    selectedNotes.size > 0 ||
    queryText.trim().length > 0;
  searchClear.hidden = !hasAny;
}

function syncDropdownPills() {
  ddCategories.querySelectorAll('.filter-pill').forEach((el) => {
    el.classList.toggle('is-selected', selectedCategories.has(el.dataset.val));
  });
  ddFamilies.querySelectorAll('.filter-pill').forEach((el) => {
    el.classList.toggle('is-selected', selectedFamilies.has(el.dataset.val));
  });
  ddNotes.querySelectorAll('.note-card').forEach((el) => {
    el.classList.toggle('is-selected', selectedNotes.has(el.dataset.val));
  });
}

function toggleSet(setObj, val) {
  if (setObj.has(val)) setObj.delete(val);
  else setObj.add(val);
  renderSelectedTags();
  syncDropdownPills();
  buildShelf();
}

function clearAllFilters() {
  selectedCategories.clear();
  selectedFamilies.clear();
  selectedNotes.clear();
  queryText = '';
  searchInput.value = '';
  renderSelectedTags();
  syncDropdownPills();
  buildShelf();
}

function buildDropdown() {
  CATEGORIES.forEach((c) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-pill';
    btn.dataset.val = c.key;
    btn.textContent = c.label;
    btn.addEventListener('click', () => toggleSet(selectedCategories, c.key));
    ddCategories.appendChild(btn);
  });

  FAMILIES.forEach((f) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'filter-pill';
    btn.dataset.val = f.key;
    btn.textContent = f.label;
    btn.addEventListener('click', () => toggleSet(selectedFamilies, f.key));
    ddFamilies.appendChild(btn);
  });

  ddNotes.classList.add('dd-notes-grid');
  KEY_NOTES.forEach((n) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'note-card';
    btn.dataset.val = n.label;
    btn.innerHTML = `<span class="note-card-img"><img src="${n.img}" alt="${n.label}" loading="lazy" /></span><span class="note-card-name">${n.label}</span>`;
    btn.addEventListener('click', () => toggleSet(selectedNotes, n.label));
    ddNotes.appendChild(btn);
  });

  syncDropdownPills();
}

let dropdownCloseTimer = null;

function openDropdown() {
  if (dropdownOpen || isOpen) return;
  clearTimeout(dropdownCloseTimer);
  dropdownOpen = true;
  searchShell.classList.add('is-open');
  searchDropdown.hidden = false;
  searchBackdrop.hidden = false;
  searchInput.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (!dropdownOpen) return;
      searchDropdown.classList.add('is-open');
      searchBackdrop.classList.add('is-open');
    });
  });
}

function closeDropdown() {
  if (!dropdownOpen) return;
  dropdownOpen = false;
  searchShell.classList.remove('is-open');
  searchDropdown.classList.remove('is-open');
  searchBackdrop.classList.remove('is-open');
  searchInput.setAttribute('aria-expanded', 'false');
  clearTimeout(dropdownCloseTimer);
  dropdownCloseTimer = setTimeout(() => {
    if (!dropdownOpen) {
      searchDropdown.hidden = true;
      searchBackdrop.hidden = true;
    }
  }, reduce ? 160 : 170);
}

/* ---------- Shelf ---------- */
function buildShelf() {
  items = allPerfumes.filter(matchesFilters);
  if (getActiveNoteTerms().length) {
    items.sort((a, b) => noteProminenceScore(b) - noteProminenceScore(a));
  }

  stage.innerHTML = '';
  nodes = [];
  active = -1;
  s = 0;
  T = 0;
  hover = -1;

  if (!items.length) {
    renderEmptyState();
    $('capT').innerHTML = '';
    $('capS').innerHTML = '';
    $('capN').innerHTML = '';
    capCompareWrap.hidden = true;
    syncArrows();
    return;
  }
  emptyStateEl.hidden = true;
  emptyAltsEl.hidden = true;

  items.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bottle';
    btn.setAttribute('aria-label', `${p.brand} ${p.name}`);

    const img = document.createElement('img');
    img.src = p.cutout || p.image || '';
    img.alt = `${p.brand} ${p.name}`;
    img.loading = idx < 8 || idx > items.length - 6 ? 'eager' : 'lazy';
    img.decoding = 'async';
    btn.appendChild(img);

    btn.addEventListener('pointerenter', () => {
      hover = idx;
    });
    btn.addEventListener('pointerleave', () => {
      if (hover === idx) hover = -1;
    });
    btn.addEventListener('click', () => {
      if (dragMoved || isOpen || dropdownOpen) return;
      const r = rel(idx, s);
      if (Math.abs(r) < 0.45) {
        openDetail();
      } else {
        go(Math.round(T + r));
      }
    });

    stage.appendChild(btn);
    nodes.push({ el: btn, idx, lift: 0 });
  });

  if (items.length) {
    setActive(0, 1);
  }
}

/* ---------- Detail Sheet ---------- */
function activeBox() {
  const n = nodes.reduce((best, curNode) =>
    Math.abs(rel(curNode.idx, s)) < Math.abs(rel(best.idx, s)) ? curNode : best
  );
  return n.el.getBoundingClientRect();
}

function clipFrom(r) {
  return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 0px)`;
}

const CONCENTRATION_LONGEVITY = {
  EDT: '3–5 hrs',
  EDP: '6–8 hrs',
  Parfum: '8–12 hrs',
  Elixir: '10+ hrs',
  Cologne: '2–4 hrs',
  'Cologne Intense': '5–7 hrs',
};

function formatConcentration(c) {
  const hrs = CONCENTRATION_LONGEVITY[c];
  return hrs ? `${c} (~${hrs})` : c;
}

function openDetail() {
  if (isOpen || !items[active]) return;
  closeDropdown();
  isOpen = true;
  T = Math.round(T);

  const p = items[active];
  $('dS').textContent = `${p.brand} · ${translateCategory(p.category)}`;
  $('dT').textContent = p.name;
  $('dM').textContent = `${p.year}  /  ${formatConcentrationI18n(p.concentration)}  /  ${translateFamily(p.scent_family)}`;
  $('dP').textContent = translateVibe(p);
  $('dPerfumer').textContent = p.perfumer ? `${t('cat.perfumer')}: ${p.perfumer}` : '';
  $('watch').href = p.source_url;
  syncDetailCompareBtn();

  const poster = $('dPoster');
  const gallery = $('dGallery');
  const images = [p.cutout || p.image, ...(Array.isArray(p.gallery) ? p.gallery : [])].filter(Boolean);
  gallery.innerHTML = '';
  images.forEach((src, i) => {
    const slide = document.createElement('div');
    slide.className = `poster-slide ${i === 0 ? 'is-bottle' : 'is-photo'}`;
    const imgEl = document.createElement('img');
    imgEl.src = src;
    imgEl.alt = `${p.brand} ${p.name}`;
    imgEl.loading = i === 0 ? 'eager' : 'lazy';
    imgEl.decoding = 'async';
    slide.appendChild(imgEl);
    gallery.appendChild(slide);
  });
  poster.scrollTop = 0;

  $('dNotes').innerHTML = `
    <div class="pyr-col">
      <p class="pyr-col-label">${t('cat.topNotes')}</p>
      <p class="pyr-col-val">${p.top_notes.map(translateNote).join('、'.slice(0, getLang() === 'zh' ? 1 : 0) || ', ') || '—'}</p>
      <p class="pyr-time">${t('cat.tTop')}</p>
    </div>
    <div class="pyr-col">
      <p class="pyr-col-label">${t('cat.heartNotes')}</p>
      <p class="pyr-col-val">${p.heart_notes.map(translateNote).join(getLang() === 'zh' ? '、' : ', ') || '—'}</p>
      <p class="pyr-time">${t('cat.tHeart')}</p>
    </div>
    <div class="pyr-col">
      <p class="pyr-col-label">${t('cat.baseNotes')}</p>
      <p class="pyr-col-val">${p.base_notes.map(translateNote).join(getLang() === 'zh' ? '、' : ', ') || '—'}</p>
      <p class="pyr-time">${t('cat.tBase')}</p>
    </div>
  `;

  const rect = activeBox();
  detail.classList.add('show');
  detail.style.transformOrigin = `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`;

  detail.animate(
    [
      { clipPath: clipFrom(rect), opacity: 0.4 },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 },
    ],
    { duration: reduce ? 1 : 780, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' }
  );

  detail.querySelectorAll('.ln > span').forEach((el, i) => {
    el.animate(
      [{ transform: 'translateY(110%)' }, { transform: 'translateY(0)' }],
      {
        duration: reduce ? 1 : 720,
        delay: reduce ? 0 : 280 + i * 55,
        easing: 'cubic-bezier(.2,.8,.2,1)',
        fill: 'both',
      }
    );
  });

  if (!reduce) {
    gallery.animate(
      [
        { opacity: 0, transform: 'scale(0.96)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 760, delay: 220, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
    );
  }
}

function closeDetail() {
  if (!isOpen) return;
  const rect = activeBox();
  const anim = detail.animate(
    [
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 },
      { clipPath: clipFrom(rect), opacity: 0 },
    ],
    { duration: reduce ? 1 : 620, easing: 'cubic-bezier(.76,0,.18,1)', fill: 'both' }
  );
  anim.onfinish = () => {
    detail.classList.remove('show');
    detail.getAnimations().forEach((a) => a.cancel());
    detail.querySelectorAll('.ln > span').forEach((el) =>
      el.getAnimations().forEach((a) => a.cancel())
    );
    $('dGallery').getAnimations().forEach((a) => a.cancel());
  };
  isOpen = false;
}

/* ---------- Side-by-Side Comparison ---------- */
function syncDetailCompareBtn() {
  if (!dCompareBtn || !items[active]) return;
  const slug = items[active].slug;
  const added = compareSlugs.includes(slug);
  dCompareBtn.classList.toggle('is-added', added);
  dCompareBtn.textContent = added ? t('cat.added') : t('cat.compare');
}

function syncShelfCompareCheckbox() {
  const show = compareMode && !!items[active];
  capCompareWrap.hidden = !show;
  if (show) {
    const slug = items[active].slug;
    const checked = compareSlugs.includes(slug);
    capCompareCheck.checked = checked;
    capCompareCheck.disabled = !checked && compareSlugs.length >= 3;
  }
}

function toggleCompareMode() {
  compareMode = !compareMode;
  compareModeBtn.classList.toggle('is-on', compareMode);
  compareModeBtn.setAttribute('aria-pressed', String(compareMode));
  syncShelfCompareCheckbox();
}

function toggleCompare(slug) {
  if (!slug) return;
  const idx = compareSlugs.indexOf(slug);
  if (idx >= 0) {
    compareSlugs.splice(idx, 1);
  } else {
    if (compareSlugs.length >= 3) return;
    compareSlugs.push(slug);
  }
  syncDetailCompareBtn();
  syncShelfCompareCheckbox();
  renderCompareTray();
  if (isCompareOpen) {
    if (compareSlugs.length < 2) closeCompare();
    else renderCompareGrid();
  }
}

function renderCompareTray() {
  cmpTrayItems.innerHTML = '';
  const selected = compareSlugs
    .map((slug) => allPerfumes.find((p) => p.slug === slug))
    .filter(Boolean);

  selected.forEach((p) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cmp-chip';
    chip.setAttribute('aria-label', `Remove ${p.name}`);
    chip.innerHTML = `<img src="${p.cutout || p.image || ''}" alt="" /><span>${p.name}</span><span class="cmp-chip-x" aria-hidden="true">×</span>`;
    chip.addEventListener('click', () => toggleCompare(p.slug));
    cmpTrayItems.appendChild(chip);
  });

  cmpOpenBtn.disabled = selected.length < 2;
  cmpOpenBtn.textContent = selected.length >= 2 ? `${t('cat.compare')} (${selected.length})` : t('cat.compare');
  compareTray.classList.toggle('is-visible', selected.length > 0 && !isCompareOpen);
}

function getSharedNoteKeys(list) {
  const counts = new Map();
  list.forEach((p) => {
    const uniq = new Set(
      [...p.top_notes, ...p.heart_notes, ...p.base_notes].map((n) => n.trim().toLowerCase())
    );
    uniq.forEach((k) => counts.set(k, (counts.get(k) || 0) + 1));
  });
  return new Set([...counts.entries()].filter(([, c]) => c >= 2).map(([k]) => k));
}

function renderCompareNotes(notes, shared) {
  if (!notes || !notes.length) return '<span class="cmp-meta">—</span>';
  return notes
    .map((n) => {
      const isShared = shared.has(n.trim().toLowerCase());
      return `<span class="cmp-note${isShared ? ' is-shared' : ''}">${translateNote(n)}</span>`;
    })
    .join('');
}

function renderCompareGrid() {
  const list = compareSlugs
    .map((slug) => allPerfumes.find((p) => p.slug === slug))
    .filter(Boolean);
  const shared = getSharedNoteKeys(list);
  cmpGrid.style.setProperty('--cmp-cols', String(Math.max(2, list.length)));
  cmpGrid.innerHTML = list
    .map(
      (p) => `
      <div class="cmp-col">
        <button type="button" class="cmp-remove" data-slug="${p.slug}" aria-label="Remove ${p.name}">×</button>
        <div class="cmp-bottle">
          <img src="${p.cutout || p.image || ''}" alt="${p.brand} ${p.name}" />
        </div>
        <div class="cmp-title-block">
          <span class="cmp-brand lbl">${p.brand}</span>
          <h3 class="cmp-name">${p.name}</h3>
          <span class="cmp-meta">${formatConcentrationI18n(p.concentration)} · ${translateFamily(p.scent_family)}</span>
        </div>
        <div class="cmp-section">
          <div class="cmp-sec-head">
            <span class="cmp-sec-label">${t('cat.topNotes')}</span>
            <span class="cmp-sec-time">${t('cat.tTop')}</span>
          </div>
          <div class="cmp-notes">${renderCompareNotes(p.top_notes, shared)}</div>
        </div>
        <div class="cmp-section">
          <div class="cmp-sec-head">
            <span class="cmp-sec-label">${t('cat.heartNotes')}</span>
            <span class="cmp-sec-time">${t('cat.tHeart')}</span>
          </div>
          <div class="cmp-notes">${renderCompareNotes(p.heart_notes, shared)}</div>
        </div>
        <div class="cmp-section">
          <div class="cmp-sec-head">
            <span class="cmp-sec-label">${t('cat.baseNotes')}</span>
            <span class="cmp-sec-time">${t('cat.tBase')}</span>
          </div>
          <div class="cmp-notes">${renderCompareNotes(p.base_notes, shared)}</div>
        </div>
      </div>`
    )
    .join('');

  cmpGrid.querySelectorAll('.cmp-remove').forEach((btn) => {
    btn.addEventListener('click', () => toggleCompare(btn.dataset.slug));
  });
}

function openCompare() {
  if (compareSlugs.length < 2) return;
  closeDropdown();
  isCompareOpen = true;
  renderCompareGrid();
  compareTray.classList.remove('is-visible');
  compareModal.hidden = false;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => compareModal.classList.add('is-open'));
  });
}

function closeCompare() {
  if (!isCompareOpen) return;
  isCompareOpen = false;
  compareModal.classList.remove('is-open');
  setTimeout(() => {
    if (!isCompareOpen) compareModal.hidden = true;
  }, reduce ? 0 : 260);
  renderCompareTray();
}

/* ---------- Events ---------- */
searchInput.addEventListener('focus', openDropdown);
$('search-bar').addEventListener('click', () => {
  openDropdown();
  searchInput.focus();
});
searchInput.addEventListener('input', (e) => {
  queryText = e.target.value;
  syncSearchClear();
  buildShelf();
});
searchClear.addEventListener('click', (e) => {
  e.stopPropagation();
  clearAllFilters();
  searchInput.focus();
});
searchBackdrop.addEventListener('click', closeDropdown);
emptyClear.addEventListener('click', clearAllFilters);

$('prev').addEventListener('click', () => go(Math.round(T) - 1));
$('next').addEventListener('click', () => go(Math.round(T) + 1));
$('close').addEventListener('click', closeDetail);
compareModeBtn.addEventListener('click', toggleCompareMode);
capCompareCheck.addEventListener('change', () => {
  if (items[active]) toggleCompare(items[active].slug);
});
dCompareBtn.addEventListener('click', () => {
  if (items[active]) toggleCompare(items[active].slug);
});
cmpOpenBtn.addEventListener('click', openCompare);
cmpClearBtn.addEventListener('click', () => {
  compareSlugs = [];
  syncDetailCompareBtn();
  syncShelfCompareCheckbox();
  renderCompareTray();
});
cmpClose.addEventListener('click', closeCompare);

shelf.addEventListener('pointerdown', (e) => {
  if (isOpen || dropdownOpen || isCompareOpen) return;
  dragging = true;
  dragMoved = false;
  dx0 = e.clientX;
  T0 = T;
});

window.addEventListener('pointerup', () => {
  if (!dragging) return;
  dragging = false;
  T = clampTarget(Math.round(T));
  setTimeout(() => {
    dragMoved = false;
  }, 0);
});

window.addEventListener(
  'wheel',
  (e) => {
    if (isOpen || dropdownOpen || isCompareOpen) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    T = clampTarget(T + (delta / slotW) * 0.48);
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      T = clampTarget(Math.round(T));
    }, 150);
  },
  { passive: true }
);

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isCompareOpen) {
    closeCompare();
    return;
  }
  if (e.key === 'Escape' && dropdownOpen) {
    closeDropdown();
    searchInput.blur();
    return;
  }
  if (e.key === 'Escape' && isOpen) {
    closeDetail();
    return;
  }
  if (isOpen || dropdownOpen || isCompareOpen) return;
  if (e.key === 'ArrowRight') go(Math.round(T) + 1);
  if (e.key === 'ArrowLeft') go(Math.round(T) - 1);
  if (e.key === 'Enter' && document.activeElement === document.body) openDetail();
});

window.addEventListener('pointermove', (e) => {
  mx = e.clientX;
  my = e.clientY;
  if (dragging) {
    const dx = e.clientX - dx0;
    if (Math.abs(dx) > 5) dragMoved = true;
    if (dragMoved) T = rubberBand(T0 - dx / slotW);
  }
});

window.addEventListener('resize', measure);

/* ---------- Main Animation Loop ---------- */
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (items.length) {
    const n = items.length;
    const k = reduce ? 1 : 1 - Math.exp(-dt * (dragging ? 18 : 6));
    s += (T - s) * k;
    if (Math.abs(T - s) < 1e-4) s = T;

    const ai = Math.max(0, Math.min(n - 1, Math.round(s)));
    if (ai !== active) setActive(ai, Math.sign(T - s) || 1);

    const ka = 1 - Math.exp(-dt * 7);
    const r = window.innerHeight / 2;
    const centerHalf = bw * 0.55;
    onCenter =
      !isOpen &&
      !dropdownOpen &&
      Math.abs(mx - W / 2) < centerHalf &&
      Math.abs(my - r) < H * 0.55 &&
      Math.abs(T - s) < 0.35;

    tiltY +=
      ((onCenter ? ((mx - W / 2) / centerHalf) * 8 : ((mx - W / 2) / W) * 4) -
        tiltY) *
      ka;
    tiltX += ((onCenter ? -((my - r) / (H / 2)) * 5 : 0) - tiltX) * ka;

    for (const node of nodes) {
      const relR = rel(node.idx, s);
      const ar = Math.abs(relR);
      const x = spreadX(relR);

      if (Math.abs(x) > W / 2 + bw * 1.6) {
        node.el.style.visibility = 'hidden';
        continue;
      }
      node.el.style.visibility = '';

      const focus = smoothstep(Math.max(0, 1 - ar));
      const isHovered = node.idx === hover && ar > 0.45 && !isOpen && !dropdownOpen ? 1 : 0;
      node.lift += (isHovered - node.lift) * (reduce ? 1 : 1 - Math.exp(-dt * 12));

      const scale = 0.62 + focus * 0.46 + node.lift * 0.06;
      const z = focus * H * 0.22 - Math.min(ar, 5) * 28;
      const y = -focus * H * 0.02 - node.lift * 16;
      const rotY = tiltY * focus;
      const rotX = tiltX * focus;
      const opacity = Math.max(0.22, 1 - Math.max(0, ar - 0.6) * 0.2);

      node.el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
      node.el.style.opacity = opacity.toFixed(3);
      node.el.style.zIndex = Math.round(100 - ar * 5);
    }
  }

  requestAnimationFrame(frame);
}

function applyCatalogTranslations() {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  ddCategories.querySelectorAll('.filter-pill').forEach((el) => {
    el.textContent = translateCategory(el.dataset.val);
  });
  ddFamilies.querySelectorAll('.filter-pill').forEach((el) => {
    const fam = FAMILIES.find((f) => f.key === el.dataset.val);
    if (fam) el.textContent = translateFamily(fam.label);
  });
  ddNotes.querySelectorAll('.note-card').forEach((el) => {
    const nameEl = el.querySelector('.note-card-name');
    if (nameEl) nameEl.textContent = translateNote(el.dataset.val);
  });
  renderSelectedTags();
  if (!items.length) renderEmptyState();
  if (items[active]) {
    const p = items[active];
    $('capS').innerHTML = `<span>${p.brand} · ${translateFamily(p.scent_family)}</span>`;
    $('capN').innerHTML = `<span>${getMatchedNoteCue(p)}</span>`;
  }
  syncDetailCompareBtn();
  renderCompareTray();
  if (isCompareOpen) renderCompareGrid();
  if (isOpen && items[active]) {
    const p = items[active];
    $('dS').textContent = `${p.brand} · ${translateCategory(p.category)}`;
    $('dM').textContent = `${p.year}  /  ${formatConcentrationI18n(p.concentration)}  /  ${translateFamily(p.scent_family)}`;
    $('dP').textContent = translateVibe(p);
    $('dPerfumer').textContent = p.perfumer ? `${t('cat.perfumer')}: ${p.perfumer}` : '';
    const sep = getLang() === 'zh' ? '、' : ', ';
    $('dNotes').innerHTML = `
      <div class="pyr-col">
        <p class="pyr-col-label">${t('cat.topNotes')}</p>
        <p class="pyr-col-val">${p.top_notes.map(translateNote).join(sep) || '—'}</p>
        <p class="pyr-time">${t('cat.tTop')}</p>
      </div>
      <div class="pyr-col">
        <p class="pyr-col-label">${t('cat.heartNotes')}</p>
        <p class="pyr-col-val">${p.heart_notes.map(translateNote).join(sep) || '—'}</p>
        <p class="pyr-time">${t('cat.tHeart')}</p>
      </div>
      <div class="pyr-col">
        <p class="pyr-col-label">${t('cat.baseNotes')}</p>
        <p class="pyr-col-val">${p.base_notes.map(translateNote).join(sep) || '—'}</p>
        <p class="pyr-time">${t('cat.tBase')}</p>
      </div>
    `;
  }
}

window.addEventListener('sb:langchange', applyCatalogTranslations);

async function init() {
  const res = await fetch('/src/data/perfumes.json?v=7', { cache: 'no-store' });
  allPerfumes = await res.json();
  measure();
  buildDropdown();
  applyCatalogTranslations();
  buildShelf();
  applyCatalogTranslations();
  if (activeSlug) {
    const targetIdx = items.findIndex((p) => p.slug === activeSlug);
    if (targetIdx >= 0) {
      s = targetIdx;
      T = targetIdx;
      setActive(targetIdx, 1);
      setTimeout(() => openDetail(), 120);
    }
  }
  requestAnimationFrame(frame);
}

init();
