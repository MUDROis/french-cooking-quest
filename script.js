// 📚 СЛОВАРЬ: 16 слов (3 категории)
const vocab = [
    // Ингредиенты (5)
    { fr: "le chocolat", en: "chocolate", emoji: "🍫", type: "ing" },
    { fr: "la banane", en: "banana", emoji: "🍌", type: "ing" },
    { fr: "le fromage", en: "cheese", emoji: "🧀", type: "ing" },
    { fr: "le poulet", en: "chicken", emoji: "🍗", type: "ing" },
    { fr: "l'œuf", en: "egg", emoji: "🥚", type: "ing" },

    // Глаголы (6)
    { fr: "couper", en: "to cut", emoji: "🔪", type: "verb" },
    { fr: "mélanger", en: "to mix", emoji: "🥣", type: "verb" },
    { fr: "cuire", en: "to cook", emoji: "🔥", type: "verb" },
    { fr: "ajouter", en: "to add", emoji: "➕", type: "verb" },
    { fr: "goûter", en: "to taste", emoji: "👅", type: "verb" },
    { fr: "servir", en: "to serve", emoji: "🍽️", type: "verb" },

    // Вкусы (5)
    { fr: "sucré", en: "sweet", emoji: "🍯", type: "taste" },
    { fr: "salé", en: "salty", emoji: "🧂", type: "taste" },
    { fr: "acide", en: "sour", emoji: "🍋", type: "taste" },
    { fr: "amer", en: "bitter", emoji: "☕", type: "taste" },
    { fr: "umami", en: "umami", emoji: "🍄", type: "taste" }
];

// Фразы-шаблоны диалога: role = "chef" | "assistant"
const recipeLines = [
    { role: "chef",      fr: "Il faut {ing} et {ing2}!", en: "We need {ing} and {ing2}!" },
    { role: "assistant", fr: "D'accord! Je {verb} le {ing}?", en: "OK! I {verb} the {ing}?" },
    { role: "chef",      fr: "Oui! Ensuite, {verb2} avec {ing2}.", en: "Yes! Then, {verb2} with {ing2}." },
    { role: "assistant", fr: "Je {verb2} avec {ing2}. C'est bien?", en: "I {verb2} with {ing2}. Is that right?" },
    { role: "chef",      fr: "Parfait! Ajoutez {ing}.", en: "Perfect! Add {ing}." },
    { role: "assistant", fr: "Goûtez! C'est {taste}!", en: "Taste it! It's {taste}!" },
    { role: "chef",      fr: "Oui! C'est {taste} et {taste2}!", en: "Yes! It's {taste} and {taste2}!" },
    { role: "chef",      fr: "C'est {adj}! Bon appétit!", en: "It's {adj}! Enjoy your meal!" }
];

const adjectives = [
    { fr: "délicieux", en: "delicious" },
    { fr: "bizarre", en: "weird" },
    { fr: "extraordinaire", en: "extraordinary" },
    { fr: "horrible", en: "horrible" },
    { fr: "magnifique", en: "magnificent" }
];

const dishImages = {
    "chocolate+banana": { emoji: "🍫🍌", name: { fr: "Fondant Choco-Banane", en: "Choco-Banana Fondant" } },
    "chocolate+cheese": { emoji: "🍫🧀", name: { fr: "Brownie au Fromage", en: "Cheese Brownie" } },
    "chocolate+chicken": { emoji: "🍫🍗", name: { fr: "Poulet Chocolat", en: "Chocolate Chicken" } },
    "chocolate+egg": { emoji: "🍫🥚", name: { fr: "Omelette Chocolatée", en: "Chocolate Omelette" } },
    "banana+cheese": { emoji: "🍌🧀", name: { fr: "Crêpe Banane-Fromage", en: "Banana-Cheese Crepe" } },
    "banana+chicken": { emoji: "🍌🍗", name: { fr: "Poulet à la Banane", en: "Banana Chicken" } },
    "banana+egg": { emoji: "🍌🥚", name: { fr: "Omelette Banane", en: "Banana Omelette" } },
    "cheese+chicken": { emoji: "🧀🍗", name: { fr: "Poulet Grillé au Fromage", en: "Grilled Cheese Chicken" } },
    "cheese+egg": { emoji: "🧀🥚", name: { fr: "Omelette au Fromage", en: "Cheese Omelette" } },
    "chicken+egg": { emoji: "🍗🥚", name: { fr: "Poulet aux Œufs", en: "Chicken with Eggs" } }
};

// 🔊 ОЗВУЧКА
function speak(text, callback) {
    if (!window.speechSynthesis) return callback?.();
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 0.85;
    const voices = speechSynthesis.getVoices();
    const frVoice = voices.find(v => v.lang.includes('fr'));
    if (frVoice) u.voice = frVoice;
    if (callback) u.onend = callback;
    speechSynthesis.speak(u);
}

speechSynthesis.onvoiceschanged = () => {};

// 🧭 НАВИГАЦИЯ
function showMenu() {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('menu-screen').classList.add('active');
}

function startGame(num) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(`game${num}-screen`).classList.add('active');
    if (num === 1) nextCard();
    if (num === 2) initQuiz();
    if (num === 3) initRecipeBuilder();
}

// ⬛ УТИЛИТЫ
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function byType(t) { return vocab.filter(v => v.type === t); }
function typeLabel(t) {
    return { ing: '🥫 Ingredient', verb: '👨‍🍳 Verb', taste: '👅 Taste' }[t];
}
function esc(s) { return s.replace(/'/g, "\\'"); }

// 💬 ИГРА 1: КАРТОЧКИ
let seenCards = new Set();

function nextCard() {
    document.getElementById('flashcard').classList.remove('flipped');
    if (seenCards.size >= vocab.length) seenCards.clear();
    let idx;
    do { idx = Math.floor(Math.random() * vocab.length); } while (seenCards.has(idx));
    seenCards.add(idx);
    const item = vocab[idx];

    document.getElementById('card-front').innerHTML =
        `<div class="card-emoji">${item.emoji || '🍽️'}</div>`;
    document.getElementById('card-back').innerHTML =
        `<div class="card-fr">${item.fr}</div>
         <div class="card-en">${item.en}</div>
         <div class="card-type">${typeLabel(item.type)}</div>`;
    document.getElementById('card-progress').textContent =
        `${seenCards.size} / ${vocab.length}`;
    speak(item.fr);
}

function flipCard() {
    document.getElementById('flashcard').classList.add('flipped');
}

// ⚡ ИГРА 2: КВИЗ — без повторений в пределах раунда
let quizTarget, quizAnswered, quizScore = 0, quizRound = 0;
const QUIZ_TOTAL = 10;
let quizUsedIndices = new Set();

function initQuiz() {
    quizScore = 0;
    quizRound = 0;
    quizUsedIndices = new Set();
    document.getElementById('quiz-score').innerHTML = '';
    nextQuiz();
}

function nextQuiz() {
    if (quizRound >= QUIZ_TOTAL) return showQuizResults();
    quizAnswered = false;

    if (quizUsedIndices.size >= vocab.length) quizUsedIndices.clear();
    let idx;
    do { idx = Math.floor(Math.random() * vocab.length); } while (quizUsedIndices.has(idx));
    quizUsedIndices.add(idx);
    quizTarget = vocab[idx];

    const dir = Math.random() > 0.5 ? 'fr2en' : 'en2fr';
    const q = dir === 'fr2en'
        ? `What does <strong>"${quizTarget.fr}"</strong> mean?`
        : `How do you say <strong>"${quizTarget.en}"</strong> in French?`;
    document.getElementById('quiz-question').innerHTML = q;
    document.getElementById('quiz-feedback').textContent = '';
    document.getElementById('quiz-progress').textContent =
        `${quizRound + 1} / ${QUIZ_TOTAL}`;

    let wrongPool = vocab.filter((_, i) => i !== idx);
    let wrongOpts = shuffle(wrongPool).slice(0, 3);
    let opts = shuffle([quizTarget, ...wrongOpts]);

    const grid = document.getElementById('quiz-options');
    grid.innerHTML = '';
    opts.forEach(o => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = dir === 'fr2en' ? o.en : o.fr;
        btn.dataset.vocabIdx = vocab.indexOf(o);
        btn.onclick = () => checkAnswer(btn, o, dir);
        grid.appendChild(btn);
    });
}

function checkAnswer(btn, sel, dir) {
    if (quizAnswered) return;
    quizAnswered = true;
    quizRound++;

    const ok = sel.fr === quizTarget.fr;
    if (ok) {
        btn.classList.add('correct');
        document.getElementById('quiz-feedback').textContent = '✅ Très bien!';
        speak(quizTarget.fr);
        quizScore++;
    } else {
        btn.classList.add('wrong');
        const targetIdx = vocab.indexOf(quizTarget);
        document.querySelectorAll('.option-btn').forEach(b => {
            if (parseInt(b.dataset.vocabIdx) === targetIdx) b.classList.add('correct');
        });
        document.getElementById('quiz-feedback').innerHTML =
            `❌ <strong>${quizTarget.fr}</strong> = ${quizTarget.en}`;
    }
    setTimeout(nextQuiz, 1600);
}

function showQuizResults() {
    const pct = Math.round((quizScore / QUIZ_TOTAL) * 100);
    document.getElementById('quiz-options').innerHTML = '';
    document.getElementById('quiz-question').innerHTML =
        pct >= 70 ? '🎉 Bravo!' : '💪 Encore une fois!';
    document.getElementById('quiz-progress').textContent = '';
    document.getElementById('quiz-score').innerHTML =
        `<div class="results-box">
            <div class="result-big">${quizScore} / ${QUIZ_TOTAL}</div>
            <div class="result-pct">${pct}%</div>
            <button class="btn" onclick="initQuiz()">🔄 Play Again</button>
        </div>`;
    document.getElementById('quiz-feedback').textContent = '';
}

// 🎭 ИГРА 3: РЕЦЕПТ-БИЛДЕР
let recipeState = { ing1: null, ing2: null, verb1: null, verb2: null, taste1: null, taste2: null };

function initRecipeBuilder() {
    recipeState = { ing1: null, ing2: null, verb1: null, verb2: null, taste1: null, taste2: null };
    document.getElementById('recipe-actions').style.display = 'none';
    renderRecipeStep();
}

function renderRecipeStep() {
    const s = recipeState;
    const steps = [
        { key: 'ing1', type: 'ing', prompt: { fr: "Choisissez le premier ingrédient:", en: "Choose the first ingredient:" } },
        { key: 'ing2', type: 'ing', prompt: { fr: "Choisissez le deuxième ingrédient:", en: "Choose the second ingredient:" } },
        { key: 'verb1', type: 'verb', prompt: { fr: "Quelle action en premier?", en: "What action first?" } },
        { key: 'verb2', type: 'verb', prompt: { fr: "Et après?", en: "And then?" } },
        { key: 'taste1', type: 'taste', prompt: { fr: "Quel goût principal?", en: "What main taste?" } },
        { key: 'taste2', type: 'taste', prompt: { fr: "Et un deuxième goût?", en: "And a second taste?" } }
    ];

    const current = steps.find(st => !s[st.key]);
    if (!current) {
        renderRecipeResult();
        return;
    }

    const items = shuffle(byType(current.type));
    const container = document.getElementById('recipe-builder');

    container.innerHTML = `
        <div class="recipe-step">
            <h3>${current.prompt.fr}<br><small>${current.prompt.en}</small></h3>
            <div class="choice-grid" id="choice-grid">
                ${items.map(it => `
                    <button class="choice-btn" data-idx="${vocab.indexOf(it)}">
                        <span class="choice-emoji">${it.emoji || '🍽️'}</span>
                        <span class="choice-fr">${it.fr}</span>
                        <span class="choice-en">${it.en}</span>
                        <button class="speak-mini" data-speak="${esc(it.fr)}">🔊</button>
                    </button>
                `).join('')}
            </div>
            <div class="recipe-picks" id="recipe-picks"></div>
        </div>`;

    document.querySelectorAll('#choice-grid .choice-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            recipeState[current.key] = vocab[parseInt(btn.dataset.idx)];
            renderRecipeStep();
        });
    });
    document.querySelectorAll('#choice-grid .speak-mini').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            speak(btn.dataset.speak);
        });
    });

    renderPicks();
}

function renderPicks() {
    const picks = document.getElementById('recipe-picks');
    if (!picks) return;
    const labels = { ing1: '🥫', ing2: '🥫', verb1: '🔪', verb2: '🔪', taste1: '👅', taste2: '👅' };
    const filled = Object.entries(recipeState).filter(([, v]) => v);
    if (filled.length === 0) { picks.innerHTML = ''; return; }
    picks.innerHTML = '<div class="pick-row">' + filled.map(([k, v]) =>
        `<span class="pick-tag">${labels[k]} ${v.emoji} ${v.fr}</span>`
    ).join('') + '</div>';
}

function fillTemplate(tpl, s, adjFr, adjEn) {
    return {
        fr: tpl.fr
            .replace('{ing}', s.ing1.fr).replace('{ing2}', s.ing2.fr)
            .replace('{verb}', s.verb1.fr).replace('{verb2}', s.verb2.fr)
            .replace('{taste}', s.taste1.fr).replace('{taste2}', s.taste2.fr)
            .replace('{adj}', adjFr),
        en: tpl.en
            .replace('{ing}', s.ing1.en).replace('{ing2}', s.ing2.en)
            .replace('{verb}', s.verb1.en).replace('{verb2}', s.verb2.en)
            .replace('{taste}', s.taste1.en).replace('{taste2}', s.taste2.en)
            .replace('{adj}', adjEn)
    };
}

function renderRecipeResult() {
    const s = recipeState;
    const dishKey = `${s.ing1.en}+${s.ing2.en}`;
    const dish = dishImages[dishKey] || { emoji: `${s.ing1.emoji}${s.ing2.emoji}`, name: { fr: "Plat Mystère", en: "Mystery Dish" } };

    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];

    const roleInfo = {
        chef:      { emoji: "👨‍🍳", name: "Chef", color: "var(--primary)" },
        assistant: { emoji: "🧑‍🍳", name: "Assistant", color: "var(--secondary)" }
    };

    // Собираем полный текст для озвучки
    let fullFrText = '';
    let fullEnText = '';

    const dialogueHtml = recipeLines.map((line) => {
        const filled = fillTemplate(line, s, adj.fr, adj.en);
        const r = roleInfo[line.role];
        fullFrText += filled.fr + ' ';
        fullEnText += filled.en + ' ';

        return `
            <div class="dialogue-row ${line.role === 'assistant' ? 'dialogue-row--right' : ''}">
                <div class="dialogue-avatar">${r.emoji}</div>
                <div class="dialogue-cards">
                    <div class="dialogue-card dialogue-card--fr" data-speak="${esc(filled.fr)}">
                        <div class="dialogue-role" style="color:${r.color}">${r.name} 🇫🇷</div>
                        <div class="dialogue-text">${filled.fr}</div>
                        <span class="speak-icon">🔊</span>
                    </div>
                    <div class="dialogue-card dialogue-card--en">
                        <div class="dialogue-role" style="color:${r.color}">${r.name} 🇬🇧</div>
                        <div class="dialogue-text">${filled.en}</div>
                    </div>
                </div>
            </div>`;
    }).join('');

    const resultHtml = `
        <div class="recipe-result">
            <div class="dish-header">
                <div class="dish-emoji">${dish.emoji}</div>
                <div class="dish-name">
                    <div class="dish-fr">${dish.name.fr}</div>
                    <div class="dish-en">${dish.name.en}</div>
                </div>
            </div>
            <div class="dialogue-container">
                ${dialogueHtml}
            </div>
            <div class="recipe-picks final-picks">
                ${Object.values(s).map(v => `<span class="pick-tag final-tag">${v.emoji} ${v.fr}</span>`).join('')}
            </div>
        </div>`;

    document.getElementById('recipe-builder').innerHTML = resultHtml;
    document.getElementById('recipe-actions').style.display = 'flex';

    // Speak по клику на французскую карточку
    document.querySelectorAll('.dialogue-card--fr[data-speak]').forEach(el => {
        el.addEventListener('click', () => speak(el.dataset.speak));
    });

    // Сохраняем для speakAllRecipe
    document.getElementById('recipe-builder').dataset.fullFr = fullFrText;
    document.getElementById('recipe-builder').dataset.fullEn = fullEnText;
}

function speakAllRecipe() {
    const el = document.getElementById('recipe-builder');
    if (el.dataset.fullFr) speak(el.dataset.fullFr);
}
