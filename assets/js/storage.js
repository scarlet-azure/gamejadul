const gridEl = document.getElementById('grid');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const gameOverEl = document.getElementById('game-over');
const statusTextEl = document.getElementById('status-text');

let board = [];
let score = 0;
let best = ArcadeStorage.getHighScore('2048');
bestEl.textContent = best;

function initGame() {
  board = Array.from({ length: 4 }, () => Array(4).fill(0));
  score = 0;
  scoreEl.textContent = score;
  gameOverEl.classList.remove('active');
  addRandomTile();
  addRandomTile();
  render();
}

function addRandomTile() {
  const empty = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empty.push({ r, c });
    }
  }
  if (empty.length > 0) {
    const { r, c } = empty[Math.floor(Math.random() * empty.length)];
    board[r][c] = Math.random() < 0.9 ? 2 : 4;
  }
}

function render() {
  gridEl.innerHTML = '';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const val = board[r][c];
      const tile = document.createElement('div');
      tile.className = 'tile';
      if (val > 0) {
        tile.textContent = val;
        tile.setAttribute('data-val', val);
      }
      gridEl.appendChild(tile);
    }
  }
}

function slideRow(row) {
  let arr = row.filter(val => val !== 0);
  for (let i = 0; i < arr.length - 1; i++) {
    if (arr[i] === arr[i + 1]) {
      arr[i] *= 2;
      score += arr[i];
      arr[i + 1] = 0;
    }
  }
  arr = arr.filter(val => val !== 0);
  while (arr.length < 4) arr.push(0);
  return arr;
}

function move(dir) {
  if (gameOverEl.classList.contains('active')) return;
  const prev = JSON.stringify(board);

  if (dir === 'LEFT' || dir === 'RIGHT') {
    for (let r = 0; r < 4; r++) {
      let row = [...board[r]];
      if (dir === 'RIGHT') row.reverse();
      row = slideRow(row);
      if (dir === 'RIGHT') row.reverse();
      board[r] = row;
    }
  } else {
    for (let c = 0; c < 4; c++) {
      let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
      if (dir === 'DOWN') col.reverse();
      col = slideRow(col);
      if (dir === 'DOWN') col.reverse();
      for (let r = 0; r < 4; r++) board[r][c] = col[r];
    }
  }

  if (JSON.stringify(board) !== prev) {
    addRandomTile();
    scoreEl.textContent = score;
    if (ArcadeStorage.setHighScore('2048', score)) {
      best = score;
      bestEl.textContent = best;
    }
    render();
    if (checkGameOver()) {
      statusTextEl.textContent = 'No More Moves!';
      gameOverEl.classList.add('active');
    }
  }
}

function checkGameOver() {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return false;
      if (c < 3 && board[r][c] === board[r][c + 1]) return false;
      if (r < 3 && board[r][c] === board[r + 1][c]) return false;
    }
  }
  return true;
}

// Kontrol Keyboard
window.addEventListener('keydown', (e) => {
  const keys = { ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN' };
  if (keys[e.key]) {
    e.preventDefault();
    move(keys[e.key]);
  }
});

// Kontrol Touch Swipe (Mobile)
let startX = 0, startY = 0;
const boardArea = document.getElementById('board-area');
boardArea.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
}, { passive: true });

boardArea.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) {
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'RIGHT' : 'LEFT');
    else move(dy > 0 ? 'DOWN' : 'UP');
  }
});

document.getElementById('restart-btn').addEventListener('click', initGame);
initGame();
