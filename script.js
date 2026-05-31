let totalScore = 12450;
let gamesPlayed = 48;
let successfulGames = 36;

let activeGame = "";
let activeDifficulty = "easy";
let gameScore = 0;
let lives = 3;
let timerInterval = null;
let maxTime = 20;
let timeLeft = 20;

const dashboardPage = document.getElementById('dashboard-page');
const gameContainer = document.getElementById('game-container');
const playground = document.getElementById('game-playground');
const liveScoreText = document.getElementById('game-live-score');
const timerProgress = document.getElementById('timer-progress');
const heartsContainer = document.getElementById('game-hearts');

function updateStats() {
  document.getElementById('total-score-display').innerText = totalScore.toLocaleString() + " XP";
  document.getElementById('games-played-display').innerText = gamesPlayed;
  let rate = gamesPlayed > 0 ? Math.round((successfulGames / gamesPlayed) * 100) : 0;
  document.getElementById('success-rate-display').innerText = rate + "%";
}

function triggerGame(gameName, level, event) {
  activeGame = gameName;
  activeDifficulty = level;
  
  if (event && event.target) {
    event.target.parentNode.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
  }

  dashboardPage.classList.add('hidden');
  gameContainer.classList.remove('hidden');
  
  initGameEngine();
}

document.getElementById('back-to-dashboard').addEventListener('click', () => {
  clearInterval(timerInterval);
  gameContainer.classList.add('hidden');
  dashboardPage.classList.remove('hidden');
  updateStats();
});

function initGameEngine() {
  gameScore = 0;
  lives = 3;
  liveScoreText.innerText = gameScore;
  renderHearts();
  
  if (activeDifficulty === 'easy') maxTime = 25;
  else if (activeDifficulty === 'medium') maxTime = 18;
  else maxTime = 12;

  launchSubGame();
}

function renderHearts() {
  heartsContainer.innerHTML = '';
  for(let i=0; i<3; i++) {
    heartsContainer.innerHTML += i < lives ? `<i class="fa-solid fa-heart text-red-500 text-base"></i>` : `<i class="fa-regular fa-heart text-slate-600 text-base"></i>`;
  }
}

function handleWrongAnswer() {
  lives--;
  renderHearts();
  if(lives <= 0) {
    endGameSequence(false);
  }
}

function startVisualTimer(callback) {
  clearInterval(timerInterval);
  timeLeft = maxTime;
  timerProgress.style.width = '100%';
  
  timerInterval = setInterval(() => {
    timeLeft -= 0.1;
    let percentage = (timeLeft / maxTime) * 100;
    timerProgress.style.width = `${percentage}%`;
    
    if(timeLeft <= 0) {
      clearInterval(timerInterval);
      handleWrongAnswer();
      if(lives > 0) callback();
    }
  }, 100);
}

function launchSubGame() {
  playground.innerHTML = "";
  if (activeGame === 'memory') runMemoryEngine();
  else if (activeGame === 'math') runMathEngine();
  else if (activeGame === 'color') runColorEngine();
  else if (activeGame === 'quiz') runQuizEngine();
  else if (activeGame === 'word') runWordEngine();
}

function endGameSequence(isWin) {
  clearInterval(timerInterval);
  gamesPlayed++;
  if (isWin) {
    successfulGames++;
    totalScore += gameScore;
  }

  playground.innerHTML = `
    <div class="text-center my-auto space-y-6 animate-fade-in">
      <div class="text-6xl">${isWin ? '🏆' : '💀'}</div>
      <h3 class="text-2xl font-bold gradient-text">${isWin ? 'Excellent Work!' : 'Game Over'}</h3>
      <p class="text-slate-400 text-sm">Mode: <span class="capitalize text-pink-400 font-semibold">${activeDifficulty}</span></p>
      <div class="glass px-6 py-4 rounded-2xl inline-block border border-slate-700">
        <p class="text-xs text-slate-400 uppercase tracking-widest">Score Collected</p>
        <p class="text-2xl font-black text-green-400 mt-1">+${gameScore} XP</p>
      </div>
      <button onclick="exitToHome()" class="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold tracking-wide active:scale-95 transition-all shadow-lg shadow-purple-500/20">
        Continue
      </button>
    </div>
  `;
}

function exitToHome() {
  gameContainer.classList.add('hidden');
  dashboardPage.classList.remove('hidden');
  updateStats();
}

function runMemoryEngine() {
  let pairs = activeDifficulty === 'easy' ? 4 : (activeDifficulty === 'medium' ? 6 : 8);
  let pool = ['🧠', '⚡', '🔥', '💎', '⭐', '🍀', '🎯', '🚀'].slice(0, pairs);
  let deck = [...pool, ...pool].sort(() => 0.5 - Math.random());
  
  playground.innerHTML = `
    <p class="text-center text-xs text-slate-400 mb-3">Flip cards to match patterns</p>
    <div class="grid grid-cols-4 gap-3 my-auto" id="card-box"></div>
  `;
  
  const box = document.getElementById('card-box');
  let choiceOne = null, choiceTwo = null, lock = false, solved = 0;

  startVisualTimer(() => endGameSequence(false));

  deck.forEach(icon => {
    const card = document.createElement('div');
    card.className = "h-14 glass rounded-xl flex items-center justify-center text-xl cursor-pointer bg-slate-800 font-bold select-none";
    card.innerText = "?";
    
    card.addEventListener('click', () => {
      if(lock || card.classList.contains('matched') || card === choiceOne) return;
      card.innerText = icon;
      card.classList.add('bg-cyan-500/20');
      
      if(!choiceOne) { choiceOne = card; return; }
      choiceTwo = card;
      lock = true;

      if(choiceOne.innerText === choiceTwo.innerText) {
        choiceOne.classList.add('matched'); choiceTwo.classList.add('matched');
        gameScore += 40; liveScoreText.innerText = gameScore;
        solved++;
        choiceOne = null; choiceTwo = null; lock = false;
        if(solved === pairs) setTimeout(() => endGameSequence(true), 500);
      } else {
        setTimeout(() => {
          choiceOne.innerText = "?"; choiceOne.classList.remove('bg-cyan-500/20');
          choiceTwo.innerText = "?"; choiceTwo.classList.remove('bg-cyan-500/20');
          choiceOne = null; choiceTwo = null; lock = false;
        }, 700);
      }
    });
    box.appendChild(card);
  });
}

let currentRound = 0;
function runMathEngine() {
  currentRound = 0;
  generateMathQuestion();
}

function generateMathQuestion() {
  if(currentRound >= 5) { endGameSequence(true); return; }
  currentRound++;

  let factor = activeDifficulty === 'easy' ? 12 : (activeDifficulty === 'medium' ? 40 : 90);
  let x = Math.floor(Math.random() * factor) + 3;
  let y = Math.floor(Math.random() * (activeDifficulty === 'easy' ? 10 : 25)) + 1;
  
  let operators = ['+', '-'];
  if(activeDifficulty !== 'easy') operators.push('*');
  let op = operators[Math.floor(Math.random() * operators.length)];
  
  let rightAns = 0;
  if(op === '+') rightAns = x + y;
  else if(op === '-') { if(x < y) [x, y] = [y, x]; rightAns = x - y; }
  else if(op === '*') rightAns = x * y;

  let variants = new Set([rightAns, rightAns + 2, rightAns - 3, rightAns + 5]);
  let choices = Array.from(variants).slice(0, 3).sort(() => 0.5 - Math.random());

  playground.innerHTML = `
    <div class="text-center text-xs text-slate-400">Question ${currentRound}/5</div>
    <div class="text-center my-auto py-6">
      <h2 class="text-4xl font-extrabold tracking-wider">${x} ${op === '*' ? '×' : op} ${y} = ?</h2>
    </div>
    <div class="space-y-3" id="math-actions"></div>
  `;

  startVisualTimer(() => { generateMathQuestion(); });

  const actionContainer = document.getElementById('math-actions');
  choices.forEach(val => {
    const btn = document.createElement('button');
    btn.className = "w-full py-3.5 rounded-xl glass bg-slate-800/40 hover:bg-slate-700 font-semibold transition";
    btn.innerText = val;
    btn.onclick = () => {
      if(val === rightAns) {
        gameScore += 50;
        liveScoreText.innerText = gameScore;
        generateMathQuestion();
      } else {
        handleWrongAnswer();
        if(lives > 0) generateMathQuestion();
      }
    };
    actionContainer.appendChild(btn);
  });
}

let colorClicks = 0;
function runColorEngine() {
  colorClicks = 0;
  nextColorSequence();
}

function nextColorSequence() {
  let target = activeDifficulty === 'easy' ? 5 : (activeDifficulty === 'medium' ? 8 : 12);
  if(colorClicks >= target) { endGameSequence(true); return; }

  let labels = ["Red", "Blue", "Green", "Yellow"];
  let styles = { "Red": "text-red-500", "Blue": "text-blue-500", "Green": "text-green-500", "Yellow": "text-yellow-400" };

  let currentText = labels[Math.floor(Math.random() * labels.length)];
  let currentVisual = labels[Math.floor(Math.random() * labels.length)];

  playground.innerHTML = `
    <p class="text-center text-xs text-slate-400">Does content match CSS color?</p>
    <div class="text-center my-auto">
      <h1 class="text-5xl font-black ${styles[currentVisual]} uppercase tracking-widest">${currentText}</h1>
    </div>
    <div class="grid grid-cols-2 gap-4">
      <button id="color-no" class="py-3.5 rounded-xl bg-red-600/20 border border-red-500/30 text-red-300 font-bold hover:bg-red-600/30">NO</button>
      <button id="color-yes" class="py-3.5 rounded-xl bg-green-600/20 border border-green-500/30 text-green-300 font-bold hover:bg-green-600/30">YES</button>
    </div>
  `;

  startVisualTimer(() => { nextColorSequence(); });

  let check = (currentText === currentVisual);

  document.getElementById('color-yes').onclick = () => {
    if(check) { gameScore += 40; liveScoreText.innerText = gameScore; colorClicks++; nextColorSequence(); }
    else { handleWrongAnswer(); if(lives > 0) nextColorSequence(); }
  };
  document.getElementById('color-no').onclick = () => {
    if(!check) { gameScore += 40; liveScoreText.innerText = gameScore; colorClicks++; nextColorSequence(); }
    else { handleWrongAnswer(); if(lives > 0) nextColorSequence(); }
  };
}

let quizIdx = 0;
function runQuizEngine() {
  quizIdx = 0;
  const db = {
    easy: [
      { q: "Which syntax connects external JS sheets?", a: "<script src=''>", o: ["<script href=''>", "<script src=''>", "<link js=''>"] },
      { q: "What defines responsive CSS Grid layouts?", a: "display: grid", o: ["display: flex", "display: grid", "display: block"] }
    ],
    medium: [
      { q: "Which terminal process rolls back git history?", a: "git reset", o: ["git push", "git reset", "git commit"] },
      { q: "Array configuration type: typeof [] equals?", a: "object", o: ["array", "object", "undefined"] }
    ],
    hard: [
      { q: "Which statement prevents component re-rendering in React?", a: "useMemo", o: ["useEffect", "useState", "useMemo"] },
      { q: "HTTP state definition client timeout error?", a: "408", o: ["502", "408", "404"] }
    ]
  };

  let dataset = db[activeDifficulty];
  
  function buildQuiz() {
    if(quizIdx >= dataset.length) { endGameSequence(true); return; }
    let node = dataset[quizIdx];

    playground.innerHTML = `
      <p class="text-center text-xs text-slate-400">Question ${quizIdx+1}/${dataset.length}</p>
      <div class="my-auto text-center px-2">
        <p class="text-xl font-semibold text-slate-200">${node.q}</p>
      </div>
      <div class="space-y-3" id="quiz-options-box"></div>
    `;

    startVisualTimer(() => { quizIdx++; buildQuiz(); });

    const container = document.getElementById('quiz-options-box');
    node.o.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = "w-full py-3 px-4 text-left rounded-xl glass bg-slate-800/40 hover:bg-slate-700 transition text-sm";
      btn.innerText = opt;
      btn.onclick = () => {
        if(opt === node.a) {
          gameScore += 100; liveScoreText.innerText = gameScore;
          quizIdx++; buildQuiz();
        } else {
          handleWrongAnswer();
          if(lives > 0) { quizIdx++; buildQuiz(); }
        }
      };
      container.appendChild(btn);
    });
  }
  buildQuiz();
}

let wordIdx = 0;
function runWordEngine() {
  wordIdx = 0;
  const lexicon = {
    easy: [
      { w: "Gargantuan", m: "Colossal / Big", o: ["Microscopic", "Colossal / Big", "Fragile"] },
      { w: "Solitude", m: "State of being alone", o: ["Social party", "State of being alone", "Angry noise"] }
    ],
    medium: [
      { w: "Resilient", m: "Able to recover quickly", o: ["Extremely brittle", "Able to recover quickly", "Lazy static"] },
      { w: "Scarcity", m: "Shortage of resource", o: ["Infinite surplus", "Shortage of resource", "Deep dark"] }
    ],
    hard: [
      { w: "Ephemeral", m: "Lasting a short time", o: ["Endless duration", "Lasting a short time", "Highly precise"] },
      { w: "Obfuscate", m: "Make unclear", o: ["Clarify vision", "Make unclear", "Build speed"] }
    ]
  };

  let vocabularyList = lexicon[activeDifficulty];

  function buildWordTask() {
    if(wordIdx >= vocabularyList.length) { endGameSequence(true); return; }
    let chunk = vocabularyList[wordIdx];

    playground.innerHTML = `
      <p class="text-center text-xs text-slate-400">Identify correct meaning</p>
      <div class="text-center my-auto">
        <span class="text-xs px-3 py-1 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-full">Lexicon</span>
        <h2 class="text-3xl font-bold mt-2 text-white tracking-wide">${chunk.w}</h2>
      </div>
      <div class="space-y-3" id="word-options-box"></div>
    `;

    startVisualTimer(() => { wordIdx++; buildWordTask(); });

    const block = document.getElementById('word-options-box');
    chunk.o.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = "w-full py-3 px-4 text-sm rounded-xl glass bg-slate-800/60 hover:bg-slate-700 text-left transition";
      btn.innerText = opt;
      btn.onclick = () => {
        if(opt === chunk.m) {
          gameScore += 80; liveScoreText.innerText = gameScore;
          wordIdx++; buildWordTask();
        } else {
          handleWrongAnswer();
          if(lives > 0) { wordIdx++; buildWordTask(); }
        }
      };
      block.appendChild(btn);
    });
  }
  buildWordTask();
}