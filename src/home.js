const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------
   1. Sticky Header Scroll State
   --------------------------------------------------------- */
const header = document.getElementById('site-header');
const updateHeader = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 40);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* ---------------------------------------------------------
   2. Blur In Letters (SplitText-style character reveal)
      from { opacity:0, filter:blur(10px), y:.25em, scale:1.15 }
      to   { opacity:1, filter:blur(0px),  y:0,     scale:1 }
   --------------------------------------------------------- */
function splitIntoBlurChars(el, staggerMs = 70, accelerate = false) {
  const lines = el.innerHTML
    .split(/<br\s*\/?>/i)
    .map((line) => line.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const fullText = lines.join(' ');
  el.setAttribute('aria-label', fullText);
  el.textContent = '';

  const chars = [];
  const totalUnits = fullText.length;
  const halfUnit = Math.floor(totalUnits / 2);
  let idx = 0;
  let elapsed = 0;

  lines.forEach((line, lIdx) => {
    const words = line.split(' ');
    words.forEach((word, wIdx) => {
      const wordSpan = document.createElement('span');
      wordSpan.className = 'blur-word';
      wordSpan.setAttribute('aria-hidden', 'true');

      for (const ch of word) {
        const span = document.createElement('span');
        span.className = 'blur-char';
        span.textContent = ch;
        if (accelerate) {
          const isSecondHalf = idx >= halfUnit;
          const step = isSecondHalf ? Math.max(10, Math.round(staggerMs * 0.34)) : staggerMs;
          const dur = isSecondHalf ? 220 : 420;
          span.style.setProperty('--char-delay', `${elapsed}ms`);
          span.style.setProperty('--char-dur', `${dur}ms`);
          elapsed += step;
        } else {
          span.style.setProperty('--char-delay', `${idx * staggerMs}ms`);
        }
        wordSpan.appendChild(span);
        chars.push(span);
        idx++;
      }

      el.appendChild(wordSpan);
      if (wIdx < words.length - 1) {
        el.appendChild(document.createTextNode(' '));
        if (accelerate) {
          elapsed += idx >= halfUnit ? Math.max(10, Math.round(staggerMs * 0.34)) : staggerMs;
        }
        idx++;
      }
    });

    if (lIdx < lines.length - 1) {
      el.appendChild(document.createElement('br'));
      idx++;
    }
  });

  return chars;
}

function setupBlurText() {
  const nodes = [...document.querySelectorAll('[data-blur-text]')];
  if (reduce) return;

  nodes.forEach((el) => {
    const mode = el.dataset.blurText;
    const staggerMs = Number(el.dataset.stagger) || 70;
    const accelerate = mode === 'once';
    const chars = splitIntoBlurChars(el, staggerMs, accelerate);
    const totalInMs = chars.length * staggerMs + 420;

    const playIn = () => {
      chars.forEach((c) => {
        c.classList.remove('is-out');
        c.classList.add('is-in');
      });
    };

    const playOut = () => {
      chars.forEach((c) => {
        c.classList.remove('is-in');
        c.classList.add('is-out');
      });
    };

    const resetInstant = () => {
      chars.forEach((c) => {
        c.style.transition = 'none';
        c.classList.remove('is-in', 'is-out');
      });
      void el.offsetWidth;
      chars.forEach((c) => {
        c.style.transition = '';
      });
    };

    if (mode === 'once') {
      requestAnimationFrame(() => {
        requestAnimationFrame(playIn);
      });
    } else if (mode === 'loop') {
      const runCycle = () => {
        resetInstant();
        requestAnimationFrame(() => {
          requestAnimationFrame(playIn);
        });
        setTimeout(() => {
          playOut();
        }, totalInMs + 2600);
      };
      runCycle();
      setInterval(runCycle, totalInMs + 2600 + chars.length * staggerMs + 700);
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              playIn();
              io.unobserve(el);
            }
          });
        },
        { threshold: 0.25 }
      );
      io.observe(el);
    }
  });
}

setupBlurText();

/* ---------------------------------------------------------
   2a. Ambi-style 3D Scroll Ingredient Fly-Through
       Progressive depth-of-field: right & bottom cards stay sharper,
       left-edge cards carry a soft Gaussian blur (12px-20px) bleeding off-screen.
   --------------------------------------------------------- */
const ingTunnel = document.getElementById('ingredient-tunnel');
const ingCards = [...document.querySelectorAll('.ing-card')];

function updateIngredientsOnScroll() {
  if (!ingTunnel || !ingCards.length) return;
  if (reduce) {
    ingCards.forEach((c) => {
      c.style.opacity = '0';
      c.classList.remove('is-interactive');
    });
    return;
  }

  const rect = ingTunnel.getBoundingClientRect();
  const scrollable = ingTunnel.offsetHeight - window.innerHeight;
  if (scrollable <= 0) return;

  const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
  const span = 0.52; // keeps the final 6 cards visibly framing the screen as the next section scrolls up

  ingCards.forEach((card) => {
    // At progress = 1.0, cards with data-start 0.52..0.74 sit around local 0.30..0.72 (opacity ~0.85-1.0)
    const start = (Number(card.dataset.start) || 0) * 1.15 - 0.16;
    const baseX = Number(card.dataset.x) || 0;
    const baseY = Number(card.dataset.y) || 0;
    const rot = Number(card.dataset.r) || 0;

    const local = (progress - start) / span; // 0 -> 1 inside its fly-through window
    if (local <= 0 || local >= 1) {
      card.style.opacity = '0';
      card.classList.remove('is-interactive');
      return;
    }

    // Smooth opacity bell curve — no end-of-section fade-out so 6 cards stay visible on handoff
    const ease = Math.sin(local * Math.PI);
    const opacity = Math.min(1, ease * 1.3);

    // Push outward from behind toward the viewport edges (slight 3D perspective tilt)
    const spread = 0.78 + local * 0.74;
    const x = baseX * spread;
    const y = baseY * spread;
    const scale = 0.62 + local * 0.72;

    // Balanced depth-of-field blur:
    //   Right / bottom cards stay crisp (0-2.5px)
    //   Left-edge cards get a softer, balanced blur (3.5px-7px)
    const depthBlur = (1 - Math.min(1, ease * 1.6)) * 5;
    let directionalBlur = 0;
    if (x < -16) {
      const leftAmount = Math.min(1, (-x - 16) / 28);
      directionalBlur = 3.5 + leftAmount * 3.5; // 3.5px -> 7px
    } else if (x < 0 && y < 0) {
      directionalBlur = 1.5;
    } else {
      directionalBlur = 0;
    }
    const blur = Math.max(depthBlur, directionalBlur);

    // Subtle 3D perspective tilt like Ambi's floating frames
    const tiltY = x < 0 ? 12 : -12;
    const tiltX = y < 0 ? -6 : 6;

    card.style.opacity = opacity.toFixed(3);
    card.style.filter = `blur(${blur.toFixed(1)}px)`;
    card.style.transform = `translate3d(${x.toFixed(1)}vw, ${y.toFixed(1)}vh, 0) scale(${scale.toFixed(3)}) rotateY(${tiltY}deg) rotateX(${tiltX}deg) rotate(${rot}deg)`;
    card.classList.toggle('is-interactive', opacity > 0.35);
  });
}

updateIngredientsOnScroll();
window.addEventListener('scroll', updateIngredientsOnScroll, { passive: true });
window.addEventListener('resize', updateIngredientsOnScroll);

/* ---------------------------------------------------------
   2b. Soft Slide-Up Reveal (Editorial Band 2)
   --------------------------------------------------------- */
const riseEls = [...document.querySelectorAll('[data-rise-text]')];
if (reduce) {
  riseEls.forEach((el) => el.classList.add('is-in'));
} else {
  const rio = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          rio.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  riseEls.forEach((el) => rio.observe(el));
}

/* ---------------------------------------------------------
   3. Sticky Four Families Showcase (Floral -> Fresh -> Woody -> Oriental)
      True scroll-scrubbed movement: new image follows scroll 1:1 bottom -> top
   --------------------------------------------------------- */
const track = document.getElementById('families-track');
const FAMILY_KEYS = ['floral', 'fresh', 'woody', 'oriental'];
const familyDiscoverLink = document.getElementById('family-discover-link');
const familyButtons = [...document.querySelectorAll('#family-list button')];
const descPanels = [...document.querySelectorAll('.family-desc-panel')];
const slides = [...document.querySelectorAll('.family-slide')];
let activeFamily = -1;

if (slides[0]) slides[0].classList.add('base');

function setFamilyText(index) {
  const clamped = Math.max(0, Math.min(3, index));
  if (clamped === activeFamily) return;
  activeFamily = clamped;

  familyButtons.forEach((btn, i) => btn.classList.toggle('is-active', i === clamped));
  descPanels.forEach((panel, i) => panel.classList.toggle('is-active', i === clamped));
  if (familyDiscoverLink) {
    familyDiscoverLink.href = `/catalog.html?family=${FAMILY_KEYS[clamped]}`;
  }
}

function updateFamilyOnScroll() {
  if (!track) return;
  const rect = track.getBoundingClientRect();
  const scrollable = track.offsetHeight - (window.innerHeight - 72);
  if (scrollable <= 0) return;

  // Continuous progress: 0..3 across 3 transitions (Floral->Fresh->Woody->Oriental)
  const raw = Math.max(0, Math.min(1, (-rect.top + 72) / scrollable));
  const scaled = raw * 3;

  slides.forEach((slide, i) => {
    if (i === 0) {
      slide.style.transform = 'translate3d(0, 0%, 0)';
      return;
    }
    const local = Math.max(0, Math.min(1, scaled - (i - 1)));
    const pct = (1 - local) * 100;
    slide.style.transform = `translate3d(0, ${pct.toFixed(2)}%, 0)`;
  });

  setFamilyText(Math.round(scaled));
}

familyButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.idx);
    const scrollable = track.offsetHeight - (window.innerHeight - 72);
    const targetTop =
      track.getBoundingClientRect().top + window.scrollY - 72 + (idx / 3) * scrollable;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });
});

setFamilyText(0);
updateFamilyOnScroll();
window.addEventListener('scroll', updateFamilyOnScroll, { passive: true });
window.addEventListener('resize', updateFamilyOnScroll);

/* ---------------------------------------------------------
   4. Footer SCENT BIRD Wordmark — Move in from bottom
      Observe the MASK container (not the shifted img) so IO always fires!
   --------------------------------------------------------- */
const footerWordmark = document.getElementById('footer-wordmark');
const footerMask = footerWordmark?.parentElement;
if (footerWordmark && footerMask) {
  if (reduce) {
    footerWordmark.classList.add('is-in');
  } else {
    const fio = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          footerWordmark.classList.toggle('is-in', entry.isIntersecting);
        });
      },
      { threshold: 0.05 }
    );
    fio.observe(footerMask);
  }
}
