import { questions } from './data.js';
import { generateBaziResults } from './bazi_generator.js';

let currentQuestionIndex = 0;
let userAnswers =[];

const welcomeScreen = document.getElementById('welcome-screen');
const quizScreen = document.getElementById('quiz-screen');
const loadingScreen = document.getElementById('loading-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionCounter = document.getElementById('question-counter');
const progressBar = document.getElementById('progress-bar');
const resultsContainer = document.getElementById('results-container');


function init() {
    startBtn.addEventListener('click', startQuiz);
    restartBtn.addEventListener('click', resetApp);
}

function startQuiz() {
    welcomeScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');
    currentQuestionIndex = 0;
    userAnswers = [];
    renderQuestion();
}

function renderQuestion() {
    const q = questions[currentQuestionIndex];
    questionText.textContent = q.title;
    questionCounter.textContent = `${String(currentQuestionIndex + 1).padStart(2, '0')}/10`;
    

    progressBar.style.width = `${((currentQuestionIndex + 1) / questions.length) * 100}%`;


    optionsContainer.innerHTML = '';
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn fade-in';
        btn.style.animationDelay = `${idx * 0.1}s`;
        btn.innerHTML = `<span class="font-bold mr-4 text-red-900">${opt.id}.</span>${opt.text}`;
        
        btn.addEventListener('click', () => handleOptionSelect(opt));
        optionsContainer.appendChild(btn);
    });
}

function handleOptionSelect(option) {
    userAnswers.push(option);
    
    if (currentQuestionIndex < questions.length - 1) {
        currentQuestionIndex++;

        setTimeout(() => {
            renderQuestion();
        }, 300);
    } else {
        finishQuiz();
    }
}

async function finishQuiz() {
    quizScreen.classList.add('hidden');
    loadingScreen.classList.remove('hidden');

    try {
        const results = await generateBaziResults(userAnswers);
        renderResults(results);
        loadingScreen.classList.add('hidden');
        resultScreen.classList.remove('hidden');
    } catch (error) {
        console.error("Failed to generate results", error);
        alert("推演过程中出现波动，请重试。");
        resetApp();
    }
}

function renderResults(results) {
    resultsContainer.innerHTML = '';
    
    results.forEach((res, index) => {
        const card = document.createElement('div');
        card.className = 'result-card p-8 rounded-lg space-y-8 fade-in';
        card.style.animationDelay = `${index * 0.2}s`;

        let pillarsHtml = res.pillars.map(p => `
            <div class="bazi-pillar">
                <div class="bazi-label">${p.label}</div>
                <div class="bazi-char text-red-900">${p.gan}</div>
                <div class="bazi-char">${p.zhi}</div>
            </div>
        `).join('');


        let descHtml = res.desc.replace(/\n/g, '<br>');

        card.innerHTML = `
            <div class="flex items-center justify-between border-b border-[#e8dfce] pb-4">
                <h3 class="text-2xl font-bold tracking-widest text-red-900">${res.title}</h3>
                <div class="text-right text-sm text-ink-light space-y-1 font-mono">
                    <p>${res.solar_date}</p>
                    <p>${res.lunar_date}</p>
                </div>
            </div>
            
            <div class="bazi-grid my-8">
                ${pillarsHtml}
            </div>

            <div class="bg-white/50 p-6 rounded border border-[#e8dfce] text-ink leading-loose text-justify">
                <p class="font-bold text-red-900 mb-2">【命局简析】</p>
                ${descHtml}
            </div>
        `;
        
        resultsContainer.appendChild(card);
    });
}

function resetApp() {
    resultScreen.classList.add('hidden');
    loadingScreen.classList.add('hidden');
    quizScreen.classList.add('hidden');
    welcomeScreen.classList.remove('hidden');
}


init();
