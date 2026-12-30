/* Scent Bird — Four Families Scroll Showcase
   - Scroll steps through every note inside a family (Rose -> Jasmine -> Iris -> Tuberose -> Orange Blossom)
   - Active note name highlights (opacity 1 vs 0.42), right image slides bottom -> top
   - Between families: feathered oval portal expansion + blur/opacity dissolve (traced.life reference) */

import { mountLangToggle, getLang, t, translateNote, translateFamily } from './i18n.js?v=1';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
mountLangToggle('.header-nav');

const FAMILY_DESC_ZH = {
  floral: '柔和、浪漫而直覺。花香調以玫瑰、茉莉、鳶尾花與橙花等花瓣為核心，穿在身上彷彿置身晨間花園。',
  fresh: '明亮、清爽且充滿活力。清新調以佛手柑、薄荷與乾淨薰衣草開場，從晨光到週末都非常自在。',
  woody: '溫潤、踏實且內斂沉靜。木質調由雪松、檀香、香根草與廣藿香構築，帶來安定結構與持久深度。',
  oriental: '溫暖、濃郁且帶細膩辛香。東方調將香草、琥珀與零陵香豆揉合粉紅胡椒，在微涼夜晚貼膚餘韻悠長。',
};

const FAMILIES_DATA = [
  {
    key: 'floral',
    label: 'Floral',
    bg: '/public/families/bg-floral-v2.jpg',
    desc: 'Soft, romantic, and immediate. Floral fragrances center on petals like rose, jasmine, iris, and orange blossom — wearing like fresh air over a blooming garden.',
    notes: [
      {
        name: 'Rose',
        img: '/public/ingredients/rose.jpg',
        desc: 'Soft, velvety petals with a gentle green freshness — romantic, familiar, and timeless on skin.',
      },
      {
        name: 'Jasmine',
        img: '/public/ingredients/jasmine.jpg',
        desc: 'Warm white blossoms that smell sunny and slightly sweet, like a blooming garden at dusk.',
      },
      {
        name: 'Iris',
        img: '/public/ingredients/iris.jpg',
        desc: 'Cool, powdery, and quietly refined — reminiscent of clean cotton, suede, and soft violet.',
      },
      {
        name: 'Tuberose',
        img: '/public/ingredients/tuberose.jpg',
        desc: 'Creamy, luminous, and lush — a bold white flower that lingers warmly into the evening.',
      },
      {
        name: 'Orange Blossom',
        img: '/public/ingredients/orange-blossom.jpg',
        desc: 'Bright honeyed petals with a crisp citrus sparkle — clean, joyful, and sunlit.',
      },
    ],
  },
  {
    key: 'fresh',
    label: 'Fresh',
    bg: '/public/families/bg-fresh.png',
    desc: 'Bright, crisp, and energizing. Fresh fragrances open with sparkling citrus, crushed mint, and clean lavender — effortless from morning light to warm weekends.',
    notes: [
      {
        name: 'Bergamot',
        img: '/public/ingredients/bergamot.jpg',
        desc: 'Bright and citrusy, like orange peel with a slight bitterness — the classic crisp opening note.',
      },
      {
        name: 'Lemon',
        img: '/public/ingredients/lemon.jpg',
        desc: 'Sharp, sparkling, and uplifting — freshly squeezed zest that instantly feels clean.',
      },
      {
        name: 'Grapefruit',
        img: '/public/ingredients/grapefruit.jpg',
        desc: 'Juicy pink citrus with a breezy, tart edge — energetic and effortless in warm weather.',
      },
      {
        name: 'Mandarin',
        img: '/public/ingredients/mandarin.jpg',
        desc: 'Soft, sweet citrus peel that glows gently without feeling sharp or sour.',
      },
      {
        name: 'Mint',
        img: '/public/ingredients/mint.jpg',
        desc: 'Cool crushed green leaves with an airy chill — crisp, invigorating, and modern.',
      },
      {
        name: 'Lavender',
        img: '/public/ingredients/lavender.jpg',
        desc: 'Calm, herbal, and freshly laundered — bridges crisp morning air with soft warmth.',
      },
    ],
  },
  {
    key: 'woody',
    label: 'Woody',
    bg: '/public/families/bg-woody.png',
    desc: 'Warm, grounded, and quietly composed. Woody fragrances are built on cedar, sandalwood, vetiver, and earthy patchouli — bringing calm structure and lasting depth.',
    notes: [
      {
        name: 'Cedar',
        img: '/public/ingredients/cedar.jpg',
        desc: 'Dry, crisp pencil-shaving wood — grounded, clean, and structured beneath fresh or floral notes.',
      },
      {
        name: 'Sandalwood',
        img: '/public/ingredients/sandalwood.jpg',
        desc: 'Smooth, creamy, and softly milky wood — calm, meditative, and skin-warming.',
      },
      {
        name: 'Vetiver',
        img: '/public/ingredients/vetiver.jpg',
        desc: 'Cool earthy roots with a hint of green grass and rain — refined and quietly natural.',
      },
      {
        name: 'Patchouli',
        img: '/public/ingredients/patchouli.avif',
        desc: 'Deep damp soil and dark leaves — gives fragrances richness, mystery, and lasting depth.',
      },
      {
        name: 'Musk',
        img: '/public/ingredients/white-musk.jpg',
        desc: 'Clean, soft, and skin-like — wraps sharper notes in a comforting, fresh-linen trail.',
      },
    ],
  },
  {
    key: 'oriental',
    label: 'Oriental',
    bg: '/public/families/bg-oriental.png',
    desc: 'Cozy, rich, and softly spiced. Oriental fragrances wrap vanilla, golden amber, and tonka bean with warm pepper — lingering closely into cooler evenings.',
    notes: [
      {
        name: 'Vanilla',
        img: '/public/ingredients/vanilla.jpg',
        desc: 'Warm, creamy, and softly sweet — like a real vanilla bean pod rather than sugary candy.',
      },
      {
        name: 'Amber',
        img: '/public/ingredients/amber.jpg',
        desc: 'Golden resinous warmth with subtle honey and spice — cozy, glowing, and long-lasting.',
      },
      {
        name: 'Tonka Bean',
        img: '/public/ingredients/tonka-bean.jpg',
        desc: 'Toasted almond, soft vanilla, and warm hay — velvety and inviting in cooler air.',
      },
      {
        name: 'Pink Pepper',
        img: '/public/ingredients/pink-pepper.jpg',
        desc: 'Bright rosy spice with a subtle fizzy tingle — adds lively contrast to sweet or woody bases.',
      },
    ],
  },
];

const stickyEl = document.getElementById('families-sticky');
const trackEl = document.getElementById('families-track');
const siteHeader = document.getElementById('site-header');
const heroEl = document.getElementById('families-hero');
const heroLayoutEl = heroEl?.querySelector('.hero-layout');
const heroTickerTrack = document.getElementById('hero-ticker-track');

// Auto-cycling center serif names — seamless upward loop (no wrap-around jump!)
const HERO_TAGS = ['Floral', 'Fresh', 'Woody', 'Oriental'];
if (heroTickerTrack) {
  const ROW_H = 72;
  const N = HERO_TAGS.length;
  // Render 3 copies so index starts comfortably in the middle copy and resets invisibly
  const loopList = [...HERO_TAGS, ...HERO_TAGS, ...HERO_TAGS];
  const tagEls = loopList.map((label) => {
    const el = document.createElement('span');
    el.className = 'hero-tag';
    el.textContent = label;
    heroTickerTrack.appendChild(el);
    return el;
  });

  // Start with Floral centered (slot 1 of 3 visible rows -> offset by currIdx - 1)
  let currIdx = N; // second copy's 'Floral'
  const setPosition = (instant = false) => {
    heroTickerTrack.style.transition = instant ? 'none' : '';
    const offset = (currIdx - 1) * ROW_H;
    heroTickerTrack.style.transform = `translate3d(0, -${offset}px, 0)`;
    tagEls.forEach((el, i) => {
      if (instant) el.style.transition = 'none';
      el.classList.toggle('is-curr', i === currIdx);
    });
    if (instant) {
      void heroTickerTrack.offsetHeight;
      heroTickerTrack.style.transition = '';
      tagEls.forEach((el) => {
        el.style.transition = '';
      });
    }
  };

  setPosition(true);

  if (!reduce) {
    setInterval(() => {
      currIdx += 1;
      setPosition(false);
      // When entering the 3rd copy, silently snap back by N rows after the slide finishes
      if (currIdx >= N * 2) {
        setTimeout(() => {
          currIdx -= N;
          setPosition(true);
        }, 860);
      }
    }, 2600);
  }
}

// Build total timeline segments: Intro hero transition (1.15 units) + 4 families
const HERO_END = 1.15;
const SEGMENTS = [];
let cursor = HERO_END;
FAMILIES_DATA.forEach((fam, fIdx) => {
  const start = cursor;
  const noteSpan = fam.notes.length;
  cursor += noteSpan;
  const end = cursor;
  SEGMENTS.push({ fIdx, start, end, noteCount: noteSpan });
  if (fIdx < FAMILIES_DATA.length - 1) {
    cursor += 0.85; // portal transition window between families
  }
});
const TOTAL_UNITS = cursor;

// Set generous scroll height for calm pacing
if (!reduce && trackEl) {
  trackEl.style.height = `${Math.round(TOTAL_UNITS * 78)}vh`;
}

// Render all 4 family layers
const layerEls = [];
const layerStates = [];

FAMILIES_DATA.forEach((fam, fIdx) => {
  const layer = document.createElement('section');
  layer.className = `family-layer${fIdx > 0 ? ' has-portal' : ''}`;
  layer.dataset.family = fam.key;
  layer.style.zIndex = String(fIdx + 1);
  if (fIdx > 0) {
    layer.style.opacity = '0';
    layer.style.setProperty('--oval-scale', '0.5');
  }

  const noteButtonsHtml = fam.notes
    .map(
      (n, nIdx) =>
        `<button type="button" class="note-btn${nIdx === 0 ? ' is-active' : ''}" data-nidx="${nIdx}">${n.name}${nIdx < fam.notes.length - 1 ? ',' : ''}</button>`
    )
    .join('');

  const slidesHtml = fam.notes
    .map(
      (n, nIdx) =>
        `<div class="note-slide${nIdx === 0 ? ' is-active' : ''}" data-nidx="${nIdx}"><img src="${n.img}" alt="${n.name}" loading="${fIdx === 0 && nIdx < 2 ? 'eager' : 'lazy'}" decoding="async" /></div>`
    )
    .join('');

  layer.innerHTML = `
    <img class="family-bg" src="${fam.bg}" alt="" />
    <div class="family-grain" aria-hidden="true"></div>
    <div class="family-scrim" aria-hidden="true"></div>
    <div class="family-content">
      <div class="family-left">
        <div class="family-top">
          <span class="family-badge">${fam.label}</span>
          <div class="notes-list" role="tablist" aria-label="${fam.label} key notes">
            ${noteButtonsHtml}
          </div>
        </div>
        <div class="note-detail">
          <p class="note-desc">${fam.desc}</p>
          <a class="note-link" href="/catalog.html?family=${encodeURIComponent(fam.key)}">
            <span>Explore ${fam.label}</span>
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
      <div class="note-media" aria-hidden="true">
        ${slidesHtml}
      </div>
    </div>
  `;

  stickyEl.appendChild(layer);
  const content = layer.querySelector('.family-content');
  const noteBtns = [...layer.querySelectorAll('.note-btn')];
  const slides = [...layer.querySelectorAll('.note-slide')];

  const state = { activeNote: 0 };

  const setActiveNote = (nIdx, scrollToIt = false) => {
    const clamped = Math.max(0, Math.min(fam.notes.length - 1, nIdx));
    if (clamped === state.activeNote && !scrollToIt) return;
    state.activeNote = clamped;

    noteBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === clamped));
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === clamped);
      slide.classList.toggle('is-past', i < clamped);
    });

    if (scrollToIt && !reduce) {
      const seg = SEGMENTS[fIdx];
      const scrollable = trackEl.offsetHeight - window.innerHeight;
      const targetUnit = seg.start + clamped + 0.35;
      const targetY =
        trackEl.getBoundingClientRect().top + window.scrollY + (targetUnit / TOTAL_UNITS) * scrollable;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  noteBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const noteName = fam.notes[Number(btn.dataset.nidx)].name;
      window.location.href = `/catalog.html?note=${encodeURIComponent(noteName)}`;
    });
  });

  const mediaEl = layer.querySelector('.note-media');
  if (mediaEl) {
    mediaEl.addEventListener('click', () => {
      const noteName = fam.notes[state.activeNote].name;
      window.location.href = `/catalog.html?note=${encodeURIComponent(noteName)}`;
    });
  }

  layerEls.push({ layer, content });
  layerStates.push({ setActiveNote });
});

// Right-edge family progress rail
const rail = document.createElement('nav');
rail.className = 'family-rail';
rail.setAttribute('aria-label', 'Jump to family');
const railDots = FAMILIES_DATA.map((fam, fIdx) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = `rail-dot${fIdx === 0 ? ' is-active' : ''}`;
  dot.setAttribute('aria-label', fam.label);
  dot.addEventListener('click', () => {
    const seg = SEGMENTS[fIdx];
    const scrollable = trackEl.offsetHeight - window.innerHeight;
    const targetY =
      trackEl.getBoundingClientRect().top + window.scrollY + (seg.start / TOTAL_UNITS) * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  });
  rail.appendChild(dot);
  return dot;
});
document.body.appendChild(rail);

/* ---------- Cursor-following pill button over note names (desktop only) ---------- */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const pill = document.createElement('div');
  pill.className = 'note-cursor-pill';
  pill.textContent = t('families.cursorPill');
  pill.setAttribute('aria-hidden', 'true');
  document.body.appendChild(pill);
  window.addEventListener('sb:langchange', () => {
    pill.textContent = t('families.cursorPill');
  });

  let cx = -100;
  let cy = -100;
  let tx = -100;
  let ty = -100;
  let activePill = false;
  let pillRaf = null;

  const tickPill = () => {
    const k = reduce ? 1 : 0.2;
    cx += (tx - cx) * k;
    cy += (ty - cy) * k;
    const scale = activePill ? 1 : 0.88;
    pill.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale})`;
    if (activePill || Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) {
      pillRaf = requestAnimationFrame(tickPill);
    } else {
      pillRaf = null;
    }
  };

  const ensurePillRaf = () => {
    if (pillRaf === null) pillRaf = requestAnimationFrame(tickPill);
  };

  stickyEl.addEventListener('pointermove', (e) => {
    tx = e.clientX;
    ty = e.clientY;
    const overNote = Boolean(e.target.closest('.note-btn, .note-media'));
    if (overNote !== activePill) {
      activePill = overNote;
      if (activePill && cx < 0) {
        cx = tx;
        cy = ty;
      }
      pill.classList.toggle('is-visible', activePill);
    }
    if (activePill) ensurePillRaf();
  });

  stickyEl.addEventListener('pointerleave', () => {
    activePill = false;
    pill.classList.remove('is-visible');
  });
}

function applyFamiliesTranslations() {
  const isZh = getLang() === 'zh';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  // Update hero ticker labels (preserve 3x loop)
  document.querySelectorAll('.hero-tag').forEach((el, i) => {
    const en = HERO_TAGS[i % HERO_TAGS.length];
    el.textContent = translateFamily(en);
  });
  // Update each family layer
  layerEls.forEach(({ layer }, fIdx) => {
    const fam = FAMILIES_DATA[fIdx];
    const badge = layer.querySelector('.family-badge');
    if (badge) badge.textContent = translateFamily(fam.label);
    const desc = layer.querySelector('.note-desc');
    if (desc) desc.textContent = isZh ? FAMILY_DESC_ZH[fam.key] : fam.desc;
    const linkSpan = layer.querySelector('.note-link span');
    if (linkSpan) {
      linkSpan.textContent = isZh
        ? `${t('families.explore')}${translateFamily(fam.label)}`
        : `${t('families.explore')} ${fam.label}`;
    }
    layer.querySelectorAll('.note-btn').forEach((btn, nIdx) => {
      const nName = fam.notes[nIdx].name;
      const comma = nIdx < fam.notes.length - 1 ? (isZh ? '、' : ',') : '';
      btn.textContent = `${translateNote(nName)}${comma}`;
    });
  });
}

applyFamiliesTranslations();
window.addEventListener('sb:langchange', applyFamiliesTranslations);

/* ---------- Traced-style Scrubbed Oval Portal + Note Scroll Driver ---------- */
if (!reduce) {
  let targetUnit = 0;
  let smoothUnit = 0;
  let rafId = null;

  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  const renderAtUnit = (u) => {
    // 0 -> HERO_END: scroll-driven feathered mask reveal scaling up to full screen
    const heroP = clamp01(u / HERO_END);
    const heroEased = heroP * heroP * (3 - 2 * heroP);
    if (heroEl && heroLayoutEl) {
      heroEl.style.setProperty('--intro-scale', (1 + heroEased * 4.8).toFixed(3));
      heroLayoutEl.style.opacity = (1 - clamp01(heroP * 1.9)).toFixed(3);
      heroLayoutEl.style.filter = `blur(${(heroP * 10).toFixed(2)}px)`;
      heroEl.style.opacity = heroP >= 0.995 ? '0' : '1';
      heroEl.style.pointerEvents = heroP < 0.65 ? 'auto' : 'none';
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-hero', heroP < 0.45);
    }

    let activeFamilyIdx = 0;

    for (let i = 0; i < FAMILIES_DATA.length; i++) {
      const seg = SEGMENTS[i];
      const { layer, content } = layerEls[i];

      if (i === 0) {
        layer.style.opacity = '1';
        // Floral content subtly de-blurs as the hero portal opens, then blurs out toward Fresh
        const enterText = clamp01((heroP - 0.35) / 0.65);
        const nextSeg = SEGMENTS[1];
        const outP = clamp01((u - seg.end) / (nextSeg.start - seg.end));
        const blur = Math.max((1 - enterText) * 10, outP * 10);
        const alpha = Math.min(0.1 + enterText * 0.9, 1 - outP * 0.92);
        content.style.filter = blur < 0.08 ? 'none' : `blur(${blur.toFixed(2)}px)`;
        content.style.opacity = alpha.toFixed(3);
      } else {
        const prevSeg = SEGMENTS[i - 1];
        const portalStart = prevSeg.end;
        const portalEnd = seg.start;
        const inP = clamp01((u - portalStart) / (portalEnd - portalStart));

        // Feathered oval blooms from center (0.45 -> 3.6) as opacity ramps 0 -> 1
        const eased = inP * inP * (3 - 2 * inP);
        layer.style.opacity = Math.min(1, eased * 1.35).toFixed(3);
        layer.style.setProperty('--oval-scale', (0.45 + eased * 3.15).toFixed(3));

        // Incoming content de-blurs smoothly near the end of portal expansion
        const enterText = clamp01((inP - 0.32) / 0.68);
        let blur = (1 - enterText) * 11;
        let alpha = 0.08 + enterText * 0.92;

        // If there is a next family, blur out as the next portal enters
        if (i < FAMILIES_DATA.length - 1) {
          const nextSeg = SEGMENTS[i + 1];
          const outP = clamp01((u - seg.end) / (nextSeg.start - seg.end));
          blur = Math.max(blur, outP * 10);
          alpha = Math.min(alpha, 1 - outP * 0.92);
        }

        content.style.filter = blur < 0.08 ? 'none' : `blur(${blur.toFixed(2)}px)`;
        content.style.opacity = alpha.toFixed(3);
      }

      // Determine active family for pointer-events & rail dots
      const midBoundary = i === 0 ? 0 : (SEGMENTS[i - 1].end + seg.start) / 2;
      if (u >= midBoundary) activeFamilyIdx = i;

      // Highlight the exact note inside this family as user scrolls through [seg.start, seg.end)
      const localNote = Math.floor(Math.max(0, Math.min(seg.noteCount - 1, u - seg.start)));
      layerStates[i].setActiveNote(localNote);
    }

    rail.style.opacity = heroP < 0.55 ? '0' : '1';
    rail.style.pointerEvents = heroP < 0.55 ? 'none' : 'auto';

    layerEls.forEach(({ layer }, i) => {
      layer.classList.toggle('is-active-layer', i === activeFamilyIdx && heroP >= 0.65);
    });
    railDots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === activeFamilyIdx);
    });
  };

  const updateTarget = () => {
    const rect = trackEl.getBoundingClientRect();
    const scrollable = trackEl.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const p = clamp01(-rect.top / scrollable);
    targetUnit = p * TOTAL_UNITS;
    if (rafId === null) rafId = requestAnimationFrame(tick);
  };

  const tick = () => {
    smoothUnit += (targetUnit - smoothUnit) * 0.14;
    if (Math.abs(targetUnit - smoothUnit) < 0.002) {
      smoothUnit = targetUnit;
      renderAtUnit(smoothUnit);
      rafId = null;
      return;
    }
    renderAtUnit(smoothUnit);
    rafId = requestAnimationFrame(tick);
  };

  renderAtUnit(0);
  window.addEventListener('scroll', updateTarget, { passive: true });
  window.addEventListener('resize', updateTarget);
}
