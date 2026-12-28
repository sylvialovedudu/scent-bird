const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);

const stage = $('stage');
const shelf = $('shelf');
const detail = $('detail');
const searchShell = $('search-shell');
const searchInput = $('search-input');
const searchDropdown = $('search-dropdown');
const searchBackdrop = $('search-backdrop');
const selectedTagsEl = $('selected-tags');
const ddCategories = $('dd-categories');
const ddFamilies = $('dd-families');
const ddNotes = $('dd-notes');
const emptyStateEl = $('empty-state');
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
let onCenter = false;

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
  swapCaption($('capS'), `${p.brand} · ${p.scent_family}`, dir);
  swapCaption($('capY'), `${p.year}  /  ${p.concentration}  /  ${p.price_range_usd}`, dir);
  syncArrows();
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
    if (c) addChip(c.label, () => toggleSet(selectedCategories, key));
  }
  for (const key of selectedFamilies) {
    const f = FAMILIES.find((x) => x.key === key);
    if (f) addChip(f.label, () => toggleSet(selectedFamilies, key));
  }
  for (const label of selectedNotes) {
    addChip(label, () => toggleSet(selectedNotes, label));
  }

  const hasAny = selectedCategories.size || selectedFamilies.size || selectedNotes.size;
  searchInput.placeholder = hasAny ? '' : 'What are you looking for';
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

function openDropdown() {
  if (dropdownOpen || isOpen) return;
  dropdownOpen = true;
  searchShell.classList.add('is-open');
  searchDropdown.hidden = false;
  searchBackdrop.hidden = false;
  searchInput.setAttribute('aria-expanded', 'true');
}

function closeDropdown() {
  if (!dropdownOpen) return;
  dropdownOpen = false;
  searchShell.classList.remove('is-open');
  searchDropdown.hidden = true;
  searchBackdrop.hidden = true;
  searchInput.setAttribute('aria-expanded', 'false');
}

/* ---------- Shelf ---------- */
function buildShelf() {
  items = allPerfumes.filter(matchesFilters);

  stage.innerHTML = '';
  nodes = [];
  active = -1;
  s = 0;
  T = 0;
  hover = -1;

  if (!items.length) {
    emptyStateEl.hidden = false;
    $('capT').innerHTML = '';
    $('capS').innerHTML = '';
    $('capY').innerHTML = '';
    syncArrows();
    return;
  }
  emptyStateEl.hidden = true;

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
  $('dS').textContent = `${p.brand} · ${p.category === 'male' ? 'Men' : p.category === 'female' ? 'Women' : 'Unisex'}`;
  $('dT').textContent = p.name;
  $('dM').textContent = `${p.year}  /  ${formatConcentration(p.concentration)}  /  ${p.scent_family}  /  ${p.price_range_usd}`;
  $('dP').textContent = p.vibe;
  $('dPerfumer').textContent = p.perfumer ? `Perfumer: ${p.perfumer}` : '';
  $('watch').href = p.source_url;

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
    <div>
      <p class="pyr-col-label">Top Notes <span class="pyr-time">0–15 min</span></p>
      <p class="pyr-col-val">${p.top_notes.join(', ') || '—'}</p>
    </div>
    <div>
      <p class="pyr-col-label">Heart Notes <span class="pyr-time">1–3 hrs</span></p>
      <p class="pyr-col-val">${p.heart_notes.join(', ') || '—'}</p>
    </div>
    <div>
      <p class="pyr-col-label">Base Notes <span class="pyr-time">4+ hrs</span></p>
      <p class="pyr-col-val">${p.base_notes.join(', ') || '—'}</p>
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

/* ---------- Events ---------- */
searchInput.addEventListener('focus', openDropdown);
$('search-bar').addEventListener('click', () => {
  openDropdown();
  searchInput.focus();
});
searchInput.addEventListener('input', (e) => {
  queryText = e.target.value;
  buildShelf();
});
searchBackdrop.addEventListener('click', closeDropdown);
emptyClear.addEventListener('click', clearAllFilters);

$('prev').addEventListener('click', () => go(Math.round(T) - 1));
$('next').addEventListener('click', () => go(Math.round(T) + 1));
$('close').addEventListener('click', closeDetail);

shelf.addEventListener('pointerdown', (e) => {
  if (isOpen || dropdownOpen) return;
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
    if (isOpen || dropdownOpen) return;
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
  if (e.key === 'Escape' && dropdownOpen) {
    closeDropdown();
    searchInput.blur();
    return;
  }
  if (e.key === 'Escape' && isOpen) {
    closeDetail();
    return;
  }
  if (isOpen || dropdownOpen) return;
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

async function init() {
  const res = await fetch('/src/data/perfumes.json?v=7', { cache: 'no-store' });
  allPerfumes = await res.json();
  measure();
  buildDropdown();
  renderSelectedTags();
  buildShelf();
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
