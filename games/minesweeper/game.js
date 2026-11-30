const gridEl = document.getElementById('mine-grid');
const minesLeftEl = document.getElementById('mines-left');
const timerEl = document.getElementById('timer');
const bestTimeEl = document.getElementById('best-time');
const statusEl = document.getElementById('mine-status');
const modeDigBtn = document.getElementById('mode-dig');
const modeFlagBtn = document.getElementById('mode-flag');

const ROWS = 9;
const COLS = 9;
const TOTAL_MINES = 10;

let board = [];
let firstClick = true;
let gameOver = false;
let flagMode = false;
let flagsPlaced = 0;
let revealedCount = 0;
let seconds = 0;
let timerInterval = null;

function getBestTime() {
  try {
    return parseInt(localStorage.getItem('arcade_best_mine_time'), 10) || null;
  } catch (e) {
    return null;
  }
}

function saveBestTime(sec) {
  try {
    const prev = getBestTime();
    if (!prev || sec < prev) {
      localStorage.setItem('arcade_best_mine_time', sec);
      bestTimeEl.textContent = `${sec}s`;
    }
  } catch (e) {}
}

function initGame() {
  clearInterval(timerInterval);
  seconds = 0;
  timerEl.textContent = '0s';
  const savedBest = getBestTime();
  bestTimeEl.textContent = savedBest ? `${savedBest}s` : '-';

  board = [];
  firstClick = true;
  gameOver = false;
  flagsPlaced = 0;
  revealedCount = 0;
  minesLeftEl.textContent = TOTAL_MINES;
  statusEl.textContent = '';
  gridEl.innerHTML = '';

  for (let r = 0; r < ROWS; r++) {
    board[r] = [];
    for (let c = 0; c < COLS; c++) {
      const cellEl = document.createElement('div');
      cellEl.className = 'cell';
      cellEl.addEventListener('click', () => handleCellClick(r, c));
      cellEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        toggleFlag(r, c);
      });
      gridEl.appendChild(cellEl);
      board[r][c] = { mine: false, revealed: false, flagged: false, count: 0, el: cellEl };
    }
  }
}

function placeMines(safeR, safeC) {
  let placed = 0;
  while (placed < TOTAL_MINES) {
    const r = Math.floor(Math.random() * ROWS);
    const c = Math.floor(Math.random() * COLS);
    const isSafeZone = Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1;
    if (!board[r][c].mine && !isSafeZone) {
      board[r][c].mine = true;
      placed++;
    }
  }

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c].mine) continue;
      let count = 0;
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr, nc = c + dc;
          if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].mine) {
            count++;
          }
        }
      }
      board[r][c].count = count;
    }
  }
}

function startTimer() {
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = `${seconds}s`;
  }, 1000);
}

function handleCellClick(r, c) {
  if (gameOver) return;
  if (flagMode) {
    toggleFlag(r, c);
    return;
  }

  const cell = board[r][c];
  if (cell.flagged || cell.revealed) return;

  if (firstClick) {
    firstClick = false;
    placeMines(r, c);
    startTimer();
  }

  if (cell.mine) {
    endGame(false);
    return;
  }

  revealCell(r, c);

  if (revealedCount === ROWS * COLS - TOTAL_MINES) {
    endGame(true);
  }
}

function revealCell(r, c) {
  const cell = board[r][c];
  if (cell.revealed || cell.flagged) return;

  cell.revealed = true;
  cell.el.classList.add('revealed');
  revealedCount++;

  if (cell.count > 0) {
    cell.el.textContent = cell.count;
    cell.el.setAttribute('data-num', cell.count);
  } else {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
          revealCell(nr, nc);
        }
      }
    }
  }
}

function toggleFlag(r, c) {
  if (gameOver) return;
  const cell = board[r][c];
  if (cell.revealed) return;

  cell.flagged = !cell.flagged;
  cell.el.textContent = cell.flagged ? '🚩' : '';
  flagsPlaced += cell.flagged ? 1 : -1;
  minesLeftEl.textContent = TOTAL_MINES - flagsPlaced;
}

function endGame(won) {
  gameOver = true;
  clearInterval(timerInterval);

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c].mine) {
        board[r][c].el.classList.add('revealed', 'mine');
        board[r][c].el.textContent = '💣';
      }
    }
  }

  if (won) {
    saveBestTime(seconds);
    statusEl.textContent = `Cleared in ${seconds}s! Click Reset to play again.`;
  } else {
    statusEl.style.color = '#f43f5e';
    statusEl.textContent = 'Boom! Mine triggered. Click Reset to retry.';
  }
}

modeDigBtn.addEventListener('click', () => {
  flagMode = false;
  modeDigBtn.classList.add('active');
  modeFlagBtn.classList.remove('active');
});

modeFlagBtn.addEventListener('click', () => {
  flagMode = true;
  modeFlagBtn.classList.add('active');
  modeDigBtn.classList.remove('active');
});

document.getElementById('restart-btn').addEventListener('click', () => {
  statusEl.style.color = 'var(--primary)';
  initGame();
});

initGame();
