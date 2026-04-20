const MAX_TRIES = 10;

const triesEl = document.getElementById("pzTries");
const statusEl = document.getElementById("pzStatus");
const msgEl = document.getElementById("pzMsg");
const form = document.getElementById("pzForm");
const newBtn = document.getElementById("pzNew");

let secret = 0;
let triesLeft = MAX_TRIES;
let finished = false;

function setMsg(text, type = "") {
  if (!msgEl) return;
  msgEl.textContent = text || "";
  msgEl.className = "message";
  if (type) msgEl.classList.add(type);
}

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function render() {
  if (triesEl) triesEl.textContent = String(triesLeft);
}

function newPuzzle() {
  secret = Math.floor(Math.random() * 100) + 1;
  triesLeft = MAX_TRIES;
  finished = false;
  setMsg("New puzzle started.", "success");
  setStatus("Ready");
  if (form?.guess) form.guess.value = "";
  render();
}

function onTry(e) {
  e.preventDefault();
  if (finished) {
    setMsg("Press New Puzzle to play again.", "error");
    return;
  }

  const guess = Math.floor(Number(form.guess.value));
  if (!Number.isFinite(guess) || guess < 1 || guess > 100) {
    setMsg("Enter a number from 1 to 100.", "error");
    return;
  }

  triesLeft -= 1;
  render();

  if (guess === secret) {
    finished = true;
    setStatus("Win");
    setMsg(`Correct! The number was ${secret}.`, "success");
    return;
  }

  if (triesLeft <= 0) {
    finished = true;
    setStatus("Lose");
    setMsg(`No tries left. The number was ${secret}.`, "error");
    return;
  }

  if (guess < secret) {
    setStatus("Higher");
    setMsg("Too low. Try higher.", "success");
  } else {
    setStatus("Lower");
    setMsg("Too high. Try lower.", "success");
  }
}

if (form) form.addEventListener("submit", onTry);
if (newBtn) newBtn.addEventListener("click", newPuzzle);

newPuzzle();

