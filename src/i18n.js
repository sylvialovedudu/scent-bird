/* Scent Bird — Shared EN / 繁體中文 i18n dictionary & language toggle */

const STORAGE_KEY = 'sb-lang';

export const NOTE_ZH = {
  // 20 Key Notes
  Bergamot: '佛手柑',
  Vanilla: '香草',
  Sandalwood: '檀香',
  Patchouli: '廣藿香',
  Vetiver: '香根草',
  Musk: '麝香',
  'White Musk': '白麝香',
  Cedar: '雪松',
  'Virginia Cedar': '維吉尼亞雪松',
  Cedarwood: '雪松木',
  Amber: '琥珀',
  Jasmine: '茉莉',
  Rose: '玫瑰',
  'Damask Rose': '大馬士革玫瑰',
  'Tonka Bean': '零陵香豆',
  'Pink Pepper': '粉紅胡椒',
  'Orange Blossom': '橙花',
  Iris: '鳶尾花',
  Mandarin: '柑橘',
  'Blood Mandarin': '血橘',
  'Sicilian Mandarin': '西西里柑橘',
  Lemon: '檸檬',
  Lavender: '薰衣草',
  Grapefruit: '葡萄柚',
  'Grapefruit Blossom': '葡萄柚花',
  Tuberose: '晚香玉',
  Mint: '薄荷',

  // Common dataset notes
  'Calabrian Bergamot': '卡拉布里亞佛手柑',
  'Sichuan Pepper': '四川花椒',
  Pepper: '胡椒',
  'Black Pepper': '黑胡椒',
  Geranium: '天竺葵',
  Ambroxan: '龍涎香醚',
  Labdanum: '勞丹脂',
  'Nutmeg Flower': '肉豆蔻花',
  Nutmeg: '肉豆蔻',
  'Violet Leaf': '紫羅蘭葉',
  Violet: '紫羅蘭',
  Leather: '皮革',
  Basil: '羅勒',
  Rosemary: '迷迭香',
  Petitgrain: '苦橙葉',
  Hedione: '赫迪翁',
  Coriander: '芫荽',
  Oakmoss: '橡木苔',
  Orange: '甜橙',
  'Sea Notes': '海洋調',
  'Sea Salt': '海鹽',
  Aldehydes: '醛香',
  Neroli: '橙花油',
  'Brazilian Rosewood': '巴西花梨木',
  Mahogany: '桃花心木',
  Cinnamon: '肉桂',
  Carnation: '康乃馨',
  Tobacco: '菸草',
  Cardamom: '小豆蔻',
  Ginger: '生薑',
  Opoponax: '紅沒藥',
  'Clary Sage': '快樂鼠尾草',
  Lime: '萊姆',
  Thyme: '百里香',
  Castoreum: '海狸香',
  Ambrette: '黃葵',
  Pear: '洋梨',
  Pineapple: '鳳梨',
  Apple: '蘋果',
  'Black Currant': '黑醋栗',
  Birch: '樺木',
  'Moroccan Jasmine': '摩洛哥茉莉',
  Incense: '焚香',
  Oud: '烏木',
  Agarwood: '沉香',
  Cypress: '絲柏',
  Pine: '松木',
  Peony: '牡丹',
  Magnolia: '木蘭',
  Freesia: '小蒼蘭',
  'Lily-of-the-Valley': '鈴蘭',
  Gardenia: '梔子花',
  Ylang: '依蘭',
  'Ylang-Ylang': '依蘭',
  Coffee: '咖啡',
  Almond: '杏仁',
  Praline: '果仁糖',
  Cacao: '可可',
  Caramel: '焦糖',
  Honey: '蜂蜜',
  Fig: '無花果',
  'Fig Leaf': '無花果葉',
  Tea: '茶香',
  'Black Tea': '紅茶',
  'Green Tea': '綠茶',
  Coconut: '椰子',
  Saffron: '番紅花',
  Rum: '蘭姆酒',
  Sage: '鼠尾草',
  Juniper: '杜松子',
  Myrrh: '沒藥',
  Benzoin: '安息香',
  Cashmere: '羊絨木',
  Suede: '麂皮',
};

export const FAMILY_ZH = {
  Floral: '花香調',
  Fresh: '清新調',
  Woody: '木質調',
  Oriental: '東方調',
  'Citrus Aromatic': '柑橘芳香調',
  'Woody Aromatic': '木質芳香調',
  'Woody Spicy': '木質辛香調',
  'Woody Floral Musk': '木質花香麝香調',
  'Woody Chypre': '木質柑苔調',
  'Amber Spicy': '琥珀辛香調',
  'Amber Vanilla': '琥珀香草調',
  'Amber Floral': '琥珀花香調',
  'Amber Woody': '琥珀木質調',
  'Floral Fruity': '花果香調',
  'Floral Aldehyde': '花香醛香調',
  'Floral Woody Musk': '花香木質麝香調',
  'Floral Green': '花香綠意調',
  'Aromatic Fougere': '芳香馥奇調',
  'Aromatic Green': '芳香綠意調',
  'Aromatic Aquatic': '芳香水生調',
  'Chypre Floral': '柑苔花香調',
  'Chypre Fruity': '柑苔果香調',
  Leather: '皮革調',
};

export const CONCENTRATION_ZH = {
  EDT: '淡香水 (EDT)',
  EDP: '淡香精 (EDP)',
  Parfum: '香精 (Parfum)',
  Elixir: '粹香 (Elixir)',
  Cologne: '古龍水 (Cologne)',
  'Cologne Intense': '濃郁古龍水 (Cologne Intense)',
};

export const UI = {
  en: {
    'nav.families': 'Families',
    'nav.library': 'Library',
    'nav.quiz': 'Scent Test',
    'home.heroTitle': 'Scents That Tell Your Story',
    'home.heroSub1': 'Discover fragrances that resonate with who you are',
    'home.heroSub2': 'and who you’re becoming.',
    'home.heroCta': 'Take the Scent Test',
    'home.statement1': 'The world is full of good smell',
    'home.statement2': 'is it all fit to you?',
    'home.statementFoot': 'The right fragrance is rarely the loudest one in the room.',
    'home.edit1':
      'We want to help you find the scent. Perfume is personal. It is not about what is trending or what celebrities wear. It is about that feeling when you catch a whiff of something and think — this is me.',
    'home.edit2':
      'Every bottle begins as soil, petal, peel, and resin. The ingredients are the story before the story.',
    'home.familiesHeading': 'Four Families.',
    'home.famFloral': 'Floral',
    'home.famFresh': 'Fresh',
    'home.famWoody': 'Woody',
    'home.famOriental': 'Oriental',
    'home.discoverNow': 'Discover Now',
    'home.famFloralTitle': 'The language of petals',
    'home.famFloralDesc':
      'Rose, jasmine, peony, tuberose. Floral fragrances are romantic and immediate — the scent of being seen, softly.',
    'home.famFreshTitle': 'Morning air, bottled',
    'home.famFreshDesc':
      'Bergamot, sea salt, crushed green leaves, cool citrus. Fresh scents are crisp and effortless — wearing them feels like opening a window.',
    'home.famWoodyTitle': 'Quiet strength & warmth',
    'home.famWoodyDesc':
      'Cedarwood, sandalwood, vetiver, smoky leather. Woody fragrances are grounded and reflective — made for stillness and late hours.',
    'home.famOrientalTitle': 'Spiced, deep, unforgettable',
    'home.famOrientalDesc':
      'Amber, vanilla, cardamom, dark resins. Oriental scents linger close to the skin and stay in the memory long after you leave.',
    'home.ctaCopy':
      'Ready to find your scent? Take our scent quiz or explore our collection to discover perfumes that feel like they were made for you.',
    'home.ctaCatalog': 'Explore Library',
    'home.footerCopy': '2026 Scent Bird',
    'families.heroLeft1': 'Activate',
    'families.heroLeft1Rest': ' your scent',
    'families.heroLeft2': 'Build',
    'families.heroLeft2Rest': ' with visual',
    'families.heroRight1': 'Find your signature through',
    'families.heroRight2': '20 key notes',
    'families.cursorPill': 'View scents',
    'families.explore': 'Explore',
    'cat.placeholder': 'What are you looking for',
    'cat.category': 'Category',
    'cat.family': 'Family',
    'cat.keyNotes': 'Key Notes',
    'cat.emptyMsg': 'No matches found, try another key note',
    'cat.clearAll': 'Clear all',
    'cat.compare': 'Compare',
    'cat.compareTitle': 'Compare',
    'cat.added': 'Added',
    'cat.clear': 'Clear',
    'cat.topNotes': 'Top Notes',
    'cat.heartNotes': 'Heart Notes',
    'cat.baseNotes': 'Base Notes',
    'cat.tTop': '0–15 min',
    'cat.tHeart': '1–3 hrs',
    'cat.tBase': '4+ hrs',
    'cat.viewBrand': 'View on Brand Site ↗',
    'cat.perfumer': 'Perfumer',
    'cat.men': 'Men',
    'cat.women': 'Women',
    'cat.unisex': 'Unisex',
    'quiz.back': 'Back',
    'quiz.retake': 'Retake Quiz',
    'quiz.question': 'Question',
    'quiz.kickerSuffix': 'Collection · Your Scent Type',
    'quiz.viewMore': 'View more in Scent Bird',
  },
  zh: {
    'nav.families': '香調家族',
    'nav.library': '香水圖鑑',
    'nav.quiz': '氣味測驗',
    'home.heroTitle': '訴說你故事的香氣',
    'home.heroSub1': '探索與現在的你',
    'home.heroSub2': '以及未來的你相契合的氣味。',
    'home.heroCta': '開始氣味測驗',
    'home.statement1': '世界充滿好聞的香氣',
    'home.statement2': '但每一種都適合你嗎？',
    'home.statementFoot': '真正適合你的香水，往往不是空間裡最張揚的那一瓶。',
    'home.edit1':
      '我們想陪你找到屬於自己的香氣。香水是很私人的事，無關流行或名人代言；而是在某個瞬間聞到那抹氣味時，心裡想著：「這就是我。」',
    'home.edit2':
      '每一瓶香水的起點，都是泥土、花瓣、果皮與樹脂。香材本身，就是故事開始前的序章。',
    'home.familiesHeading': '四大香調。',
    'home.famFloral': '花香調',
    'home.famFresh': '清新調',
    'home.famWoody': '木質調',
    'home.famOriental': '東方調',
    'home.discoverNow': '立即探索',
    'home.famFloralTitle': '花瓣的語言',
    'home.famFloralDesc':
      '玫瑰、茉莉、牡丹與晚香玉。花香調浪漫而直覺，像柔和地被世界看見的瞬間。',
    'home.famFreshTitle': '封存晨間空氣',
    'home.famFreshDesc':
      '佛手柑、海鹽、綠葉與清涼柑橘。清新調乾淨俐落，穿在身上就像推開一扇窗。',
    'home.famWoodyTitle': '沉靜的力量與溫度',
    'home.famWoodyDesc':
      '雪松、檀香、香根草與柔和皮革。木質調踏實內斂，適合靜謐與微涼的夜晚。',
    'home.famOrientalTitle': '辛香、深邃、難以忘懷',
    'home.famOrientalDesc':
      '琥珀、香草、小豆蔻與溫潤樹脂。東方調貼近肌膚久久不散，在轉身後仍留在記憶裡。',
    'home.ctaCopy':
      '準備好遇見你的命定香氣了嗎？透過氣味測驗，或走進香水圖鑑，尋找彷彿為你而調的作品。',
    'home.ctaCatalog': '瀏覽香水圖鑑',
    'home.footerCopy': '2026 Scent Bird',
    'families.heroLeft1': '喚醒',
    'families.heroLeft1Rest': '你的感官',
    'families.heroLeft2': '以視覺',
    'families.heroLeft2Rest': '認識香氣',
    'families.heroRight1': '從這裡找到專屬印記',
    'families.heroRight2': '20 種關鍵香材',
    'families.cursorPill': '瀏覽香水',
    'families.explore': '探索',
    'cat.placeholder': '你想找什麼香氣？',
    'cat.category': '分類',
    'cat.family': '香調家族',
    'cat.keyNotes': '關鍵香材',
    'cat.emptyMsg': '找不到相符香水，試試其他香材',
    'cat.clearAll': '全部清除',
    'cat.compare': '比較',
    'cat.compareTitle': '比較香水',
    'cat.added': '已加入',
    'cat.clear': '清除',
    'cat.topNotes': '前調',
    'cat.heartNotes': '中調',
    'cat.baseNotes': '後調',
    'cat.tTop': '0–15 分鐘',
    'cat.tHeart': '1–3 小時',
    'cat.tBase': '4 小時以上',
    'cat.viewBrand': '前往品牌官網 ↗',
    'cat.perfumer': '調香師',
    'cat.men': '男香',
    'cat.women': '女香',
    'cat.unisex': '中性',
    'quiz.back': '返回',
    'quiz.retake': '重新測驗',
    'quiz.question': '問題',
    'quiz.kickerSuffix': '系列 · 你的香氣人格',
    'quiz.viewMore': '前往 Scent Bird 探索更多',
  },
};

export function getLang() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'zh' ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

export function setLang(lang) {
  const next = lang === 'zh' ? 'zh' : 'en';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  document.documentElement.lang = next === 'zh' ? 'zh-Hant' : 'en';
  document.documentElement.dataset.lang = next;
  syncToggleButtons();
  window.dispatchEvent(new CustomEvent('sb:langchange', { detail: { lang: next } }));
  return next;
}

export function toggleLang() {
  return setLang(getLang() === 'zh' ? 'en' : 'zh');
}

export function t(key) {
  const lang = getLang();
  return UI[lang]?.[key] ?? UI.en[key] ?? key;
}

export function translateNote(note) {
  if (getLang() !== 'zh' || !note) return note;
  if (NOTE_ZH[note]) return NOTE_ZH[note];
  for (const [en, zh] of Object.entries(NOTE_ZH)) {
    if (note.toLowerCase() === en.toLowerCase()) return zh;
  }
  return note;
}

export function translateFamily(fam) {
  if (getLang() !== 'zh' || !fam) return fam;
  if (FAMILY_ZH[fam]) return FAMILY_ZH[fam];
  const base = fam.split('(')[0].trim();
  if (FAMILY_ZH[base]) return FAMILY_ZH[base];
  return fam;
}

export function translateCategory(cat) {
  if (cat === 'male') return t('cat.men');
  if (cat === 'female') return t('cat.women');
  return t('cat.unisex');
}

const CONCENTRATION_HOURS = {
  EDT: '3–5',
  EDP: '6–8',
  Parfum: '8–12',
  Elixir: '10+',
  Cologne: '2–4',
  'Cologne Intense': '5–7',
};

export function formatConcentrationI18n(c) {
  const hrs = CONCENTRATION_HOURS[c];
  if (getLang() === 'zh') {
    const label = CONCENTRATION_ZH[c] || c;
    return hrs ? `${label}（約 ${hrs} 小時）` : label;
  }
  return hrs ? `${c} (~${hrs} hrs)` : c;
}

const VIBE_ZH_OVERRIDES = {
  'dior-dior-homme-intense': '粉感鳶尾花包裹在溫潤雪松與柔和薰衣草中——俐落、滑順，專為微涼夜晚而生。',
  'dior-sauvage': '佛手柑與胡椒帶來俐落辛辣開場，隨後轉為龍涎香醚與木質的乾淨餘韻。',
  'dior-fahrenheit': '溫暖皮革、清脆紫羅蘭葉與明亮木質交織——鮮明、獨特且極具經典氣場。',
  'dior-eau-sauvage': '明亮檸檬與爽朗草本疊加空氣感茉莉與香根草，自 1966 年以來的陽光經典。',
  'dior-homme-cologne': '閃亮佛手柑與柔軟白麝香——潔淨極簡，彷彿剛熨燙好的白襯衫。',
  'chanel-bleu-de-chanel': '葡萄柚與柑橘開場，銜接雪松與檀香的沉穩木質——百搭而克制優雅。',
  'chanel-allure-homme-sport': '爽朗柑橘、海風氣息與乾淨雪松——充滿活力且毫不挑場合。',
  'chanel-n5': '經典乙醛與茉莉、玫瑰交織，柔和卻極具辨識度的雋永花香。',
  'tom-ford-tobacco-vanille': '溫熱菸草葉與濃郁香草、可可交融，彷彿冬夜壁爐旁的醇厚甜暖。',
  'creed-aventus': '多汁鳳梨與煙燻樺木、橡木苔對比鮮明，明亮果香中帶有沉穩自信。',
  'le-labo-santal-33': '乾燥雪松與奶香檀木疊加皮革辛香，低調卻讓人一聞難忘。',
  'byredo-gypsy-water': '杜松子、松針與香草交織出輕盈木質暖意，如同森林裡的自由微風。',
};

export function translateVibe(p) {
  if (getLang() !== 'zh' || !p) return p?.vibe || '';
  if (VIBE_ZH_OVERRIDES[p.slug]) return VIBE_ZH_OVERRIDES[p.slug];
  const fam = translateFamily(p.scent_family);
  const top = (p.top_notes || []).slice(0, 2).map(translateNote).join('、');
  const heart = (p.heart_notes || []).slice(0, 2).map(translateNote).join('、');
  const base = (p.base_notes || []).slice(0, 2).map(translateNote).join('、');
  const parts = [];
  if (top) parts.push(`以${top}開啟`);
  if (heart) parts.push(`中段綻放${heart}`);
  if (base) parts.push(`並以${base}收尾`);
  return parts.length
    ? `${parts.join('，')}——展現${fam}的細膩層次與餘韻。`
    : `散發${fam}的平衡氣息，適合日常與夜晚自在穿搭。`;
}

function syncToggleButtons() {
  const lang = getLang();
  document.querySelectorAll('.lang-toggle').forEach((btn) => {
    btn.querySelector('[data-lang-opt="en"]')?.classList.toggle('is-active', lang === 'en');
    btn.querySelector('[data-lang-opt="zh"]')?.classList.toggle('is-active', lang === 'zh');
    btn.setAttribute('aria-label', lang === 'zh' ? '切換至英文' : 'Switch to Traditional Chinese');
  });
}

export function mountLangToggle(containerSelector = '.header-nav') {
  const nav = document.querySelector(containerSelector);
  if (!nav || nav.querySelector('.lang-toggle')) {
    syncToggleButtons();
    return;
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'lang-toggle';
  btn.innerHTML =
    '<span data-lang-opt="en">EN</span><span class="lang-sep" aria-hidden="true">/</span><span data-lang-opt="zh">繁</span>';
  btn.addEventListener('click', () => toggleLang());
  nav.appendChild(btn);

  // Set initial html lang attribute
  const lang = getLang();
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : 'en';
  document.documentElement.dataset.lang = lang;
  syncToggleButtons();
}
