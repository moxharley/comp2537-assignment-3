const DIFFICULTIES = {
    easy:   { pairs: 3,  time: 30, cols: 3 },
    medium: { pairs: 8,  time: 40, cols: 4 },
    hard:   { pairs: 18, time: 45, cols: 6 },
};

let firstCard = undefined;
let secondCard = undefined;
let locked = false;
let matches = 0;
let totalPairs = 0;
let clicks = 0;
let timerInterval = undefined;
let timeLeft = 0;
let gameActive = false;

const grid = document.getElementById('cards-grid');
const clicksDisplay = document.getElementById('clicks-display');
const pairsDisplay = document.getElementById('pairs-display');
const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const powerupBtn = document.getElementById('powerup-btn');
const difficultySelect = document.getElementById('difficulty');

startBtn.addEventListener('click', () => startGame());
resetBtn.addEventListener('click', () => resetGame());
powerupBtn.addEventListener('click', () => activatePowerup());

// Fetches Pokémon from the API, builds the card grid, and starts the timer.
async function startGame() {
    const difficulty = DIFFICULTIES[difficultySelect.value];
    totalPairs = difficulty.pairs;
    timeLeft = difficulty.time;
    matches = 0;
    clicks = 0;
    firstCard = undefined;
    secondCard = undefined;
    locked = true;
    gameActive = false;

    clearInterval(timerInterval);
    updateDisplay();
    timerDisplay.textContent = `Time: ${timeLeft}`;
    grid.innerHTML = '<p>Loading...</p>';

    try {
        const ids = getRandomIds(totalPairs, 1, 898);
        const responses = await Promise.all(ids.map(id => axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`)));
        const pokemon = responses.map(r => ({ name: r.data.name, img: r.data.sprites.front_default }));
        const cardData = shuffle([...pokemon, ...pokemon]);

        grid.innerHTML = '';
        adjustGrid(difficulty.cols);
        cardData.forEach(p => {
            const card = document.createElement('div');
            card.classList.add('pokemon-card');
            card.innerHTML = `
                <img src="${p.img}" alt="${p.name}" class="front-face"/>
                <img src="ball.png" alt="Pokeball" class="back-face"/>
            `;
            card.addEventListener('click', () => onCardClick(card));
            grid.appendChild(card);
        });

        locked = false;
        gameActive = true;
        startTimer();
    } catch (err) {
        grid.innerHTML = '<p>Error loading Pokémon. Please try again.</p>';
        console.error(err);
    }
}

// Handles flipping logic, match detection, and win condition on each card click.
function onCardClick(card) {
    if (!gameActive || locked || card === firstCard) return;

    card.classList.add('flip');
    clicks++;
    updateDisplay();

    if (!firstCard) {
        firstCard = card;
    } else {
        secondCard = card;
        locked = true;

        const firstImg = firstCard.querySelector('.front-face').src;
        const secondImg = secondCard.querySelector('.front-face').src;

        if (firstImg === secondImg) {
            matches++;
            timeLeft += 2;
            timerDisplay.textContent = `Time: ${timeLeft}`;
            showToast();
            updateDisplay();
            firstCard.dataset.matched = 'true';
            secondCard.dataset.matched = 'true';
            firstCard = undefined;
            secondCard = undefined;
            locked = false;

            if (matches === totalPairs) endGame(true);
        } else {
            setTimeout(() => {
                firstCard.classList.remove('flip');
                secondCard.classList.remove('flip');
                firstCard = undefined;
                secondCard = undefined;
                locked = false;
            }, 1000);
        }
    }
}

// Briefly reveals all unmatched cards for a short peek.
function activatePowerup() {
    if (!gameActive) return;
    const cards = document.querySelectorAll('.pokemon-card');
    locked = true;
    timeLeft = Math.max(0, timeLeft - 3);
    timerDisplay.textContent = `Time: ${timeLeft}`;
    showPenaltyToast();
    cards.forEach(c => c.classList.add('flip'));
    setTimeout(() => {
        cards.forEach(c => { if (!c.dataset.matched) c.classList.remove('flip'); });
        locked = false;
    }, 500);
}

// Starts the countdown timer and triggers endGame when it hits zero.
function startTimer() {
    clearInterval(timerInterval);
    timerDisplay.textContent = `Time: ${timeLeft}`;
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = `Time: ${timeLeft}`;
        if (timeLeft <= 0) endGame(false);
    }, 1000);
}

// Stops the timer and alerts the player with a win or loss message.
function endGame(won) {
    clearInterval(timerInterval);
    gameActive = false;
    locked = true;
    setTimeout(() => alert(won ? 'Winner!' : "Time's up"), 200);
}

// Clears the board and resets all state without starting a new game.
function resetGame() {
    clearInterval(timerInterval);
    gameActive = false;
    locked = false;
    firstCard = undefined;
    secondCard = undefined;
    matches = 0;
    clicks = 0;
    grid.innerHTML = '';
    timerDisplay.textContent = 'Time: --';
    updateDisplay();
}

// Syncs the clicks and pairs-matched counters in the header.
function updateDisplay() {
    clicksDisplay.textContent = `Clicks: ${clicks}`;
    pairsDisplay.textContent = `Pairs Matched: ${matches}`;
}

// Sets the grid to the correct number of columns for the chosen difficulty.
function adjustGrid(cols) {
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    grid.style.width = '';
    grid.style.height = '';
}

// Returns a set of unique random Pokémon IDs within the given range.
function getRandomIds(count, min, max) {
    const ids = new Set();
    while (ids.size < count) ids.add(Math.floor(Math.random() * (max - min + 1)) + min);
    return [...ids];
}

// Fisher-Yates shuffle.
function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Shows a brief "+2 seconds" toast on a successful match.
function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1000);
}

function showPenaltyToast() {
    const toast = document.getElementById('penalty-toast');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1000);
}

const themeBtn = document.getElementById('theme-btn');

if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeBtn.textContent = 'Light Mode';
}

themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});
