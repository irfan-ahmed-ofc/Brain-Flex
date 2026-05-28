let totalScore = 12450;
let gamesPlayed = 48;
let successfulGames = 36; 

function updateStats() {
  document.getElementById('total-score-display').innerText = totalScore.toLocaleString() + " XP";
  document.getElementById('games-played-display').innerText = gamesPlayed;
  let rate = Math.round((successfulGames / gamesPlayed) * 100);
  document.getElementById('success-rate-display').innerText = rate + "%";
}

const dashboardPage = document.getElementById('dashboard-page');
const gameContainer = document.getElementById('game-container');
const playground = document.getElementById('game-playground');
const liveScoreText = document.getElementById('game-live-score');

let activeGame = "";
let activeDifficulty = "easy";
let gameScore = 0;

function triggerGame(gameName, level) {
  activeGame = gameName;
  activeDifficulty = level;
  
  dashboardPage.classList.add('hidden');
  gameContainer.classList.remove('hidden');
  
  event.target.parentNode.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');

  startGame();
}

document.getElementById('back-to-dashboard').addEventListener('click', () => {
  gameContainer.classList.add('hidden');
  dashboardPage.classList.remove('hidden');
  updateStats();
});

function finishGame(earnedXp, isSuccess) {
  totalScore += earnedXp;
  gamesPlayed += 1;
  if (isSuccess) successfulGames += 1;
  
  playground.innerHTML = `
    <div class="text-center my-auto space-y-6">
      <div class="text-5xl">🎉</div>
      <h3 class="text-2xl font-bold gradient-text">Game Completed!</h3>
      <p class="text-slate-300">Difficulty: <span class="capitalize text-cyan-400 font-bold">${activeDifficulty}</span></p>
      <div class="glass p-4 rounded-2xl inline-block">
        <span class="text-slate-400">Earned Bonus:</span>
        <span class="text-xl font-bold text-green-400">+${earnedXp} XP</span>
      </div>
      <button onclick="exitToHome()" class="w-full py-3 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 font-bold tracking-wide shadow-lg">
        Collect & Return
      </button>
    </div>
  `;
}

function exitToHome() {
  gameContainer.classList.add('hidden');
  dashboardPage.classList.remove('hidden');
  updateStats();
}

function startGame() {
  gameScore = 0;
  liveScoreText.innerText = gameScore;
  playground.innerHTML = "";

  if (activeGame === 'memory') runMemoryMatch();
  else if (activeGame === 'math') runSpeedMath();
  else if (activeGame === 'color') runColourSwitch();
  else if (activeGame === 'quiz') runDevQuiz();
  else if (activeGame === 'word') runWordMeaning();
}

function runMemoryMatch() {
  let limit = activeDifficulty === 'easy' ? 4 : (activeDifficulty === 'medium' ? 6 : 8);
  let icons = ['🧠', '⚡', '🔥', '💎', '⭐', '🍀', '🎯', '🚀'].slice(0, limit);
  let deck = [...icons, ...icons].sort(() => 0.5 - Math.random());
  
  playground.innerHTML = `
    <div class="text-center mb-2"><p class="text-slate-400 text-sm">Find the matching pair blocks</p></div>
    <div class="grid grid-cols-4 gap-3 my-auto" id="memory-grid"></div>
  `;

  const grid = document.getElementById('memory-grid');
  let firstCard = null, secondCard = null;
  let lockBoard = false;
  let matchesFound = 0;

  deck.forEach((icon) => {
    const cardNode = document.createElement('div');
    cardNode.className = "h-16 glass rounded-xl flex items-center justify-center text-2xl cursor-pointer select-none bg-slate-800";
    cardNode.dataset.icon = icon;
    cardNode.innerText = "?";
    
    cardNode.addEventListener('click', () => {
      if (lockBoard || cardNode.classList.contains('matched') || cardNode === firstCard) return;
      cardNode.innerText = icon;
      cardNode.classList.remove('bg-slate-800');
      cardNode.classList.add('bg-blue-600/30');

      if (!firstCard) { firstCard = cardNode; return; }
      secondCard = cardNode;
      lockBoard = true;

      if (firstCard.dataset.icon === secondCard.dataset.icon) {
        firstCard.classList.add('matched'); secondCard.classList.add('matched');
        gameScore += 50; liveScoreText.innerText = gameScore;
        matchesFound++;
        firstCard = null; secondCard = null; lockBoard = false;
        if (matchesFound === limit) setTimeout(() => finishGame(gameScore, true), 600);
      } else {
        setTimeout(() => {
          firstCard.innerText = "?"; firstCard.className = "h-16 glass rounded-xl flex items-center justify-center text-2xl cursor-pointer select-none bg-slate-800";
          secondCard.innerText = "?"; secondCard.className = "h-16 glass rounded-xl flex items-center justify-center text-2xl cursor-pointer select-none bg-slate-800";
          firstCard = null; secondCard = null; lockBoard = false;
        }, 800);
      }
    });
    grid.appendChild(cardNode);
  });
}

function runSpeedMath() {
  let rounds = 0, targetRounds = 5;
  let numMax = activeDifficulty === 'easy' ? 10 : (activeDifficulty === 'medium' ? 50 : 100);
  
  function nextQuestion() {
    if (rounds >= targetRounds) { finishGame(gameScore, true); return; }
    rounds++;
    let a = Math.floor(Math.random() * numMax) + 1;
    let b = Math.floor(Math.random() * numMax) + 1;
    let ans = a + b;
    let wrongOption1 = ans + Math.floor(Math.random() * 5) + 1;
    let wrongOption2 = ans - Math.floor(Math.random() * 4) - 1;
    let options = [ans, wrongOption1, wrongOption2].sort(() => 0.5 - Math.random());

    playground.innerHTML = `
      <div class="text-center"><span class="text-slate-400 text-xs">Question ${rounds}/${targetRounds}</span></div>
      <div class="text-center my-auto py-4">
        <h2 class="text-4xl font-extrabold tracking-wide">${a} + ${b} = ?</h2>
      </div>
      <div class="space-y-3" id="math-options"></div>
    `;

    const optBox = document.getElementById('math-options');
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = "w-full py-3 rounded-xl glass bg-slate-800/50 hover:bg-slate-700 text-lg transition-all";
      btn.innerText = opt;
      btn.onclick = () => {
        if (opt === ans) { gameScore += 60; liveScoreText.innerText = gameScore; }
        nextQuestion();
      };
      optBox.appendChild(btn);
    });
  }
  nextQuestion();
}

function runColourSwitch() {
  let scoreTarget = activeDifficulty === 'easy' ? 4 : (activeDifficulty === 'medium' ? 7 : 10);
  let clicks = 0;
  let colors = ["Red", "Blue", "Green", "Yellow"];
  let tailwindColors = { "Red": "text-red-500", "Blue": "text-blue-500", "Green": "text-green-500", "Yellow": "text-yellow-400" };

  function generateTurn() {
    if (clicks >= scoreTarget) { finishGame(gameScore, true); return; }
    
    let textWord = colors[Math.floor(Math.random() * colors.length)];
    let colorVisual = colors[Math.floor(Math.random() * colors.length)];
    
    playground.innerHTML = `
      <div class="text-center"><span class="text-slate-400 text-xs">Does the meaning match the text color?</span></div>
      <div class="text-center my-auto">
        <h2 class="text-5xl font-black ${tailwindColors[colorVisual]} tracking-wide">${textWord}</h2>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <button id="btn-false" class="py-3 rounded-xl bg-red-600/30 border border-red-500/30 text-red-200 font-bold">NO</button>
        <button id="btn-true" class="py-3 rounded-xl bg-green-600/30 border border-green-500/30 text-green-200 font-bold">YES</button>
      </div>
    `;

    let matchExpected = (textWord === colorVisual);

    document.getElementById('btn-true').onclick = () => {
      if (matchExpected) { gameScore += 50; liveScoreText.innerText = gameScore; }
      clicks++; generateTurn();
    };
    document.getElementById('btn-false').onclick = () => {
      if (!matchExpected) { gameScore += 50; liveScoreText.innerText = gameScore; }
      clicks++; generateTurn();
    };
  }
  generateTurn();
}

function runDevQuiz() {
  const questions = [
    { q: "Which HTML element holds JavaScript inside?", a: "<script>", o: ["<js>", "<scripting>", "<script>"] },
    { q: "What does CSS stand for?", a: "Cascading Style Sheets", o: ["Complex Style System", "Cascading Style Sheets", "Creative Styling Syntax"] },
    { q: "How do you log text inside modern JS console?", a: "console.log()", o: ["log.print()", "console.log()", "document.write()"] }
  ];
  let currentQ = 0;

  function loadQuiz() {
    if (currentQ >= questions.length) { finishGame(gameScore, true); return; }
    let data = questions[currentQ];
    
    playground.innerHTML = `
      <div class="text-center"><span class="text-slate-400 text-xs">Question ${currentQ + 1}/${questions.length}</span></div>
      <div class="my-auto">
        <p class="text-xl font-medium text-slate-100 text-center">${data.q}</p>
      </div>
      <div class="space-y-3" id="quiz-options"></div>
    `;

    const box = document.getElementById('quiz-options');
    data.o.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = "w-full py-3 rounded-xl glass bg-slate-800/40 text-left px-4 hover:bg-slate-700 transition";
      btn.innerText = opt;
      btn.onclick = () => {
        if (opt === data.a) { gameScore += 100; liveScoreText.innerText = gameScore; }
        currentQ++; loadQuiz();
      };
      box.appendChild(btn);
    });
  }
  loadQuiz();
}

function runWordMeaning() {
  const vocabulary = [
    { word: "Annihilate", meaning: "Destroy utterly", wrong: ["Construct nicely", "Speed up"] },
    { word: "Benevolent", meaning: "Kind and helpful", wrong: ["Cruel and toxic", "Extremely wealthy"] },
    { word: "Scanty", meaning: "Small in quantity", wrong: ["Huge block", "Very safe"] }
  ];
  let activeIndex = 0;

  function renderWord() {
    if (activeIndex >= vocabulary.length) { finishGame(gameScore, true); return; }
    let item = vocabulary[activeIndex];
    let options = [item.meaning, ...item.wrong].sort(() => 0.5 - Math.random());

    playground.innerHTML = `
      <div class="text-center"><span class="text-slate-400 text-xs">Choose the correct definitions</span></div>
      <div class="text-center my-auto">
        <span class="text-xs px-3 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-full">Vocabulary</span>
        <h2 class="text-3xl font-bold mt-2 text-white tracking-wide">${item.word}</h2>
      </div>
      <div class="space-y-3" id="word-options"></div>
    `;

    const container = document.getElementById('word-options');
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = "w-full py-3 px-4 text-sm rounded-xl glass bg-slate-800/60 hover:bg-slate-700 text-left transition-all";
      btn.innerText = opt;
      btn.onclick = () => {
        if (opt === item.meaning) { gameScore += 80; liveScoreText.innerText = gameScore; }
        activeIndex++; renderWord();
      };
      container.appendChild(btn);
    });
  }
  renderWord();
}