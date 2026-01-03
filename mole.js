let score = 0;
let highScore = localStorage.getItem("marioWhackHighScore") || 0;
let gameOver = false;
let gameInterval;
let currentInterval = 1000;
const minInterval = 400;

// Audio Context for synthesized sounds
let audioCtx;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playBonk() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
}

function playGameOver() {
    initAudio();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, audioCtx.currentTime + 1);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 1);
}

window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("high-score").innerText = highScore;
    document.getElementById("start-btn").addEventListener("click", startGame);
    document.getElementById("restart-btn").addEventListener("click", startGame);
    createBoard();
});

function createBoard() {
    const board = document.getElementById("board");
    board.innerHTML = "";
    for (let i = 0; i < 9; i++) {
        let tile = document.createElement("div");
        tile.classList.add("tile");
        tile.id = i.toString();

        // Add Mole image
        let mole = document.createElement("img");
        mole.src = "./monty-mole.png";
        mole.classList.add("mole-img");
        mole.addEventListener("click", (e) => whack(e, 'mole'));

        // Add Plant image
        let plant = document.createElement("img");
        plant.src = "./piranha-plant.png";
        plant.classList.add("plant-img");
        plant.addEventListener("click", (e) => whack(e, 'plant'));

        tile.appendChild(mole);
        tile.appendChild(plant);
        board.appendChild(tile);
    }
}

function startGame() {
    score = 0;
    currentInterval = 1000;
    gameOver = false;
    document.getElementById("score").innerText = "0";
    document.getElementById("overlay-start").style.display = "none";
    document.getElementById("overlay-gameover").style.display = "none";

    gameLoop();
}

function gameLoop() {
    if (gameOver) return;

    hideAll();

    // Randomize appearance
    const randomTile = Math.floor(Math.random() * 9);
    const tile = document.getElementById(randomTile.toString());
    const isPlant = Math.random() < 0.3; // 30% chance for plant

    const img = tile.querySelector(isPlant ? ".plant-img" : ".mole-img");
    img.classList.add("show");

    // Clear after a while
    setTimeout(() => {
        img.classList.remove("show");
    }, currentInterval * 0.8);

    // Schedule next
    gameInterval = setTimeout(gameLoop, currentInterval);
}

function hideAll() {
    document.querySelectorAll(".tile img").forEach(img => img.classList.remove("show"));
}

function whack(e, type) {
    if (gameOver || !e.target.classList.contains("show")) return;

    e.target.classList.remove("show");

    if (type === 'mole') {
        score += 10;
        document.getElementById("score").innerText = score;
        playBonk();

        // Speed scaling every 100 points
        if (score % 100 === 0 && currentInterval > minInterval) {
            currentInterval -= 100;
        }
    } else {
        endGame();
    }
}

function endGame() {
    gameOver = true;
    clearTimeout(gameInterval);
    playGameOver();

    if (score > highScore) {
        highScore = score;
        localStorage.setItem("marioWhackHighScore", highScore);
        document.getElementById("high-score").innerText = highScore;
    }

    document.getElementById("final-score").innerText = score;
    document.getElementById("overlay-gameover").style.display = "flex";
}
