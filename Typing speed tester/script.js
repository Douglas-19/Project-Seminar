const quote = document.getElementById("quote");
const input = document.getElementById("input");
const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const resetBtn = document.getElementById("reset");
const progress = document.getElementById("progress");
const themeToggle = document.getElementById("theme-toggle");

let timeLeft = 60;
let timerStarted = false;
let timer;

// Dark / Light Mode Toggle
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

// Start timer when user starts typing
input.addEventListener("input", () => {
    if (!timerStarted) {
        startTimer();
        timerStarted = true;
    }

    checkTyping();
});

// Timer Function
function startTimer() {
    timer = setInterval(() => {
        timeLeft--;
        timeDisplay.innerText = timeLeft;

        if (timeLeft <= 0) {
            clearInterval(timer);
            input.disabled = true;
        }
    }, 1000);
}

// Typing Check Function
function checkTyping() {
    let originalText = quote.innerText;
    let typedText = input.value;

    // Accuracy Calculation
    let correctChars = 0;

    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === originalText[i]) {
            correctChars++;
        }
    }

    let accuracy = Math.round((correctChars / typedText.length) * 100) || 0;
    accuracyDisplay.innerText = accuracy;

    // WPM Calculation
    let wordsTyped = typedText.trim().split(" ").length;
    let timeUsed = (60 - timeLeft) / 60;

    let wpm = Math.round(wordsTyped / timeUsed) || 0;
    wpmDisplay.innerText = wpm;

    // Progress Bar
    let progressPercent = (typedText.length / originalText.length) * 100;
    progress.style.width = progressPercent + "%";
}

// Reset Button
resetBtn.addEventListener("click", () => {
    clearInterval(timer);

    timeLeft = 60;
    timerStarted = false;

    input.disabled = false;
    input.value = "";

    timeDisplay.innerText = 60;
    wpmDisplay.innerText = 0;
    accuracyDisplay.innerText = 0;
    progress.style.width = "0%";
});