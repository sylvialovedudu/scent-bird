import { ARCHETYPES, QUIZ_QUESTIONS, computeResult } from './data/quizData.js?v=4';
import { ARCHETYPES_ZH, QUIZ_QUESTIONS_ZH } from './data/quizDataZh.js?v=1';
import { ParticleStage } from './components/ParticleStage.js';
import { mountLangToggle, getLang, t } from './i18n.js?v=2';

const canvas = document.getElementById('particle-canvas');
const progressLabel = document.getElementById('progress-label');
const progressFill = document.getElementById('progress-fill');
const navActionBtn = document.getElementById('nav-action-btn');
const questionBlock = document.getElementById('question-block');
const stepEyebrow = document.getElementById('step-eyebrow');
const questionTitle = document.getElementById('question-title');
const optionsGrid = document.getElementById('options-grid');
const resultStage = document.getElementById('result-stage');

const stage = new ParticleStage(canvas);
mountLangToggle('#topbar-right');

let perfumesBySlug = new Map();
let currentStep = 0;
let answers = new Array(QUIZ_QUESTIONS.length).fill(null);
let categoryFilter = 'all';
let isTransitioning = false;
let currentMode = 'quiz';
let activeResultId = null;
let showAllMatches = false;
let showAllTypes = false;

async function loadPerfumes() {
  const res = await fetch('/src/data/perfumes.json?v=7', { cache: 'no-store' });
  const list = await res.json();
  perfumesBySlug = new Map(list.map((p) => [p.slug, p]));
}

function preloadQuizImages() {
  QUIZ_QUESTIONS.forEach((q) => {
    stage.loadImage(q.image.src).catch(() => {});
  });
}

function renderQuestion(index, { immediate = false } = {}) {
  const q = QUIZ_QUESTIONS[index];
  currentStep = index;
  currentMode = 'quiz';

  document.body.classList.remove('mode-result');
  document.body.classList.add('mode-quiz');
  resultStage.hidden = true;

  // Header state
  progressLabel.textContent = `${q.number} / 0${QUIZ_QUESTIONS.length}`;
  progressFill.style.width = `${((index + 1) / QUIZ_QUESTIONS.length) * 100}%`;
  navActionBtn.textContent = 'Back';
  navActionBtn.disabled = index === 0;

  // Question text
  stepEyebrow.textContent = `Question ${q.number}`;
  questionTitle.textContent = q.question;

  // Option pills
  optionsGrid.innerHTML = '';
  optionsGrid.classList.toggle('cols-3', q.options.length === 3);

  const isZh = getLang() === 'zh';
  const qZh = QUIZ_QUESTIONS_ZH[index];
  const zhOrdinals = ['第一題', '第二題', '第三題', '第四題', '第五題', '第六題', '第七題'];
  stepEyebrow.textContent = isZh ? zhOrdinals[index] || `第 ${index + 1} 題` : `${t('quiz.question')} ${q.number}`;
  questionTitle.textContent = isZh && qZh ? qZh.question : q.question;
  navActionBtn.textContent = t('quiz.back');

  q.options.forEach((opt, optIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'option-pill';
    btn.style.setProperty('--pill-i', String(optIdx));
    if (answers[index] === optIdx) {
      btn.classList.add('is-selected');
    }

    const label = document.createElement('span');
    label.className = 'option-label';
    label.textContent = isZh && qZh ? qZh.options[optIdx] : opt.label;
    btn.appendChild(label);

    btn.addEventListener('click', () => handleSelectOption(optIdx, btn));
    optionsGrid.appendChild(btn);
  });

  // Particle image — always placed directly with no scatter/bounce
  stage.setImage(q.image, { immediate: true });
}

function transitionToStep(targetIndex, direction = 'fwd', preDelay = 110) {
  if (isTransitioning) return;
  isTransitioning = true;

  const leaveClass = direction === 'fwd' ? 'is-leaving-fwd' : 'is-leaving-back';
  const enterClass = direction === 'fwd' ? 'is-entering-fwd' : 'is-entering-back';

  // Exit sequence: answers (0ms) -> question (80ms) -> bg parallax depth (150ms)
  setTimeout(() => {
    questionBlock.classList.add(leaveClass);
  }, preDelay);

  setTimeout(() => {
    canvas.classList.add(leaveClass);
  }, preDelay + 150);

  // Brief dark-space breathing beat so you feel the travel distance before the next screen arrives
  setTimeout(() => {
    questionBlock.classList.remove(leaveClass);
    canvas.classList.remove(leaveClass);

    if (targetIndex < QUIZ_QUESTIONS.length) {
      questionBlock.classList.add(enterClass);
      canvas.classList.add(enterClass);
      renderQuestion(targetIndex, { immediate: true });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          canvas.classList.remove(enterClass);
          questionBlock.classList.remove(enterClass);
          isTransitioning = false;
        });
      });
    } else {
      const { winner } = computeResult(categoryFilter, answers);
      activeResultId = winner.id;
      showAllMatches = false;
      showAllTypes = false;
      renderResult(winner.id);
      isTransitioning = false;
    }
  }, preDelay + 860);
}

function handleSelectOption(optIdx, btnEl) {
  if (isTransitioning) return;

  const q = QUIZ_QUESTIONS[currentStep];
  answers[currentStep] = optIdx;
  if (q.type === 'category') {
    categoryFilter = q.options[optIdx].categoryFilter;
  }

  // Highlight selected pill
  optionsGrid.querySelectorAll('.option-pill').forEach((el) => {
    el.classList.remove('is-selected');
  });
  btnEl.classList.add('is-selected');

  transitionToStep(currentStep + 1, 'fwd', 110);
}

function renderFloatingBottle(p, slotIndex) {
  const imgSrc = p.cutout || p.image || '';
  return `
    <a
      class="float-bottle slot-${slotIndex}"
      href="/catalog.html?perfume=${encodeURIComponent(p.slug)}"
      aria-label="${p.brand} ${p.name}"
    >
      <img src="${imgSrc}" alt="${p.brand} ${p.name}" />
      <span class="float-caption">
        <span class="float-name">${p.name}</span>
        <span class="float-brand">${p.brand}</span>
      </span>
    </a>
  `;
}

function renderResult(archetypeId) {
  currentMode = 'result';
  activeResultId = archetypeId;
  const archetype = ARCHETYPES[archetypeId];
  const isZh = getLang() === 'zh';
  const archZh = isZh ? ARCHETYPES_ZH[archetypeId] : null;
  const topPerfumes = archetype.topPicks
    .map((s) => perfumesBySlug.get(s))
    .filter(Boolean);

  document.body.classList.remove('mode-quiz');
  document.body.classList.add('mode-result');
  navActionBtn.textContent = t('quiz.retake');
  navActionBtn.disabled = false;
  resultStage.hidden = false;

  const catLabel = archZh ? archZh.categoryLabel : archetype.categoryLabel;
  const archName = archZh ? archZh.name : archetype.name;
  const archTagline = archZh ? archZh.tagline : archetype.tagline;
  const archDesc = archZh ? archZh.description : archetype.description;
  const archNotes = archZh ? archZh.notes : archetype.notes;

  resultStage.innerHTML = `
    <div class="result-canvas">
      <div class="result-center">
        <p class="result-kicker">${catLabel} ${t('quiz.kickerSuffix')}</p>
        <h1 class="result-title">${archName}</h1>
        <p class="result-tagline">${archTagline}</p>
        <p class="result-desc">${archDesc}</p>
        <div class="note-pills">
          ${archNotes.map((n) => `<span class="note-pill">${n}</span>`).join('')}
        </div>
        <a class="result-cta" href="/index.html">${t('quiz.viewMore')}</a>
      </div>

      <div class="float-bottles-row">
        ${topPerfumes.map((p, i) => renderFloatingBottle(p, i)).join('')}
      </div>
    </div>
  `;

  window.scrollTo({ top: 0, behavior: 'auto' });
}

function resetQuiz() {
  answers = new Array(QUIZ_QUESTIONS.length).fill(null);
  categoryFilter = 'all';
  showAllMatches = false;
  showAllTypes = false;
  renderQuestion(0);
}

// Topbar navigation
navActionBtn.addEventListener('click', () => {
  if (isTransitioning) return;
  if (currentMode === 'result') {
    resetQuiz();
    return;
  }
  if (currentStep > 0) {
    transitionToStep(currentStep - 1, 'back', 0);
  }
});

// Boot
async function init() {
  await loadPerfumes();
  canvas.classList.add('is-entering-fwd');
  questionBlock.classList.add('is-entering-fwd');
  renderQuestion(0, { immediate: true });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      canvas.classList.remove('is-entering-fwd');
      questionBlock.classList.remove('is-entering-fwd');
    });
  });
  preloadQuizImages();
}

window.addEventListener('sb:langchange', () => {
  if (currentMode === 'result' && activeResultId) {
    renderResult(activeResultId);
  } else {
    renderQuestion(currentStep, { immediate: true });
  }
});

init();
