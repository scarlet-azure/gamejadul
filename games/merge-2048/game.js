const gridBgEl = document.getElementById('grid-bg');
const tileLayerEl = document.getElementById('tile-layer');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const gameOverEl = document.getElementById('game-over');
const statusTextEl = document.getElementById('status-text');

let tiles = [];
let nextId = 1;
let score = 0;
let isAnimating = false;
let best = ArcadeStorage.getHighScore('2048');
bestEl.textContent = best;

// Buat 16 kotak latar belakang statis
gridBgEl.innerHTML = Array(16).fill('<div class="bg-cell"></div>').join('');

function getTileTransform(r, c) {
  // Jarak perpindahan = (100% lebar ubin + 10px gap)
  return `translate(calc(${c * 100}% + ${c * 10}px), calc(${r * 100}% + ${r * 10}px))`;
}

function initGame() {
  tiles = [];
  nextId = 1;
  score = 0;
  isAnimating = false;
  scoreEl.textContent = 0;
  gameOverEl.classList.remove('active');
  tileLayerEl.innerHTML = '';
  spawnTile();
  spawnTile();
  renderTiles();
}

function spawnTile() {
  const occupied = new Set(tiles.map(t => `${t.r},${t.c}`));
  const empty = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (!occupied.has(`${r},${c}`)) empty.push({ r, c });
    }
  }
  if (empty.length > 0) {
    const pos = empty[Math.floor(Math.random() * empty.length)];
    tiles.push({
      id: nextId++,
      r: pos.r,
      c: pos.c,
      val: Math.random() < 0.9 ? 2 : 4,
      isNew: true,
      isMerged: false
    });
  }
}

function renderTiles() {
  const activeIds = new Set(tiles.map(t => String(t.id)));

  // Hapus elemen DOM ubin yang sudah tergabung di langkah sebelumnya
  Array.from(tileLayerEl.children).forEach(el => {
    if (!activeIds.has(el.dataset.id)) el.remove();
  });

  tiles.forEach(tile => {
    let el = tileLayerEl.querySelector(`.tile[data-id="${tile.id}"]`);
    if (!el) {
      el = document.createElement('div');
      el.className = 'tile';
      el.dataset.id = tile.id;
      el.innerHTML = `<div class="tile-inner"></div>`;
      tileLayerEl.appendChild(el);
    }

    el.dataset.val = tile.val;
    el.querySelector('.tile-inner').textContent = tile.val;
    el.style.transform = getTileTransform(tile.r, tile.c);

    el.classList.remove('tile-new', 'tile-merged');
    if (tile.isNew) {
      void el.offsetWidth; // Trigger reflow agar animasi jalan
      el.classList.add('tile-new');
      tile.isNew = false;
    } else if (tile.isMerged) {
      void el.offsetWidth;
      el.classList.add('tile-merged');
      tile.isMerged = false;
    }
  });
}

function move(dir) {
  if (isAnimating || gameOverEl.classList.contains('active')) return;

  const vectors = {
    UP: { r: -1, c: 0 },
    DOWN: { r: 1, c: 0 },
    LEFT: { r: 0, c: -1 },
    RIGHT: { r: 0, c: 1 }
  };
  const vec = vectors[dir];
  if (!vec) return;

  // Urutkan traversal dari sisi tujuan pergerakan
  const rows = [0, 1, 2, 3];
  const cols = [0, 1, 2, 3];
  if (vec.r === 1) rows.reverse();
  if (vec.c === 1) cols.reverse();

  const grid = Array.from({ length: 4 }, () => Array(4).fill(null));
  tiles.forEach(t => {
    t.mergedFrom = null;
    grid[t.r][t.c] = t;
  });

  let moved = false;
  const ghosts = []; // Ubin sementara untuk animasi meluncur sebelum hilang

  rows.forEach(r => {
    cols.forEach(c => {
      const tile = grid[r][c];
      if (!tile) return;

      let currR = r;
      let currC = c;
      let nextR = currR + vec.r;
      let nextC = currC + vec.c;

      while (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4 && !grid[nextR][nextC]) {
        currR = nextR;
        currC = nextC;
        nextR += vec.r;
        nextC += vec.c;
      }

      const target = (nextR >= 0 && nextR < 4 && nextC >= 0 && nextC < 4) ? grid[nextR][nextC] : null;

      if (target && target.val === tile.val && !target.mergedFrom) {
        // Gabungkan dua ubin
        grid[r][c] = null;
        tile.r = nextR;
        tile.c = nextC;
        ghosts.push(tile);

        target.val *= 2;
        target.mergedFrom = true;
        target.isMerged = true;
        score += target.val;
        moved = true;
      } else if (currR !== r || currC !== c) {
        // Geser ubin ke sel kosong terjauh
        grid[r][c] = null;
        grid[currR][currC] = tile;
        tile.r = currR;
        tile.c = currC;
        moved = true;
      }
    });
  });

  if (!moved) return;

  isAnimating = true;
  scoreEl.textContent = score;
  if (ArcadeStorage.setHighScore('2048', score)) {
    best = score;
    bestEl.textContent = best;
  }

  // Tahap 1: Geser seluruh ubin (termasuk ghost) ke posisi tujuan
  const survivors = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c]) survivors.push(grid[r][c]);
    }
  }
  tiles = [...survivors, ...ghosts];
  renderTiles();

  // Tahap 2: Setelah animasi slide selesai (140ms), hapus ghost & munculkan ubin baru
  setTimeout(() => {
    tiles = survivors;
    spawnTile();
    renderTiles();
    isAnimating = false;

    if (checkGameOver()) {
      statusTextEl.textContent = 'Permainan Selesai!';
      gameOverEl.classList.add('active');
    }
  }, 145);
}

function checkGameOver() {
  if (tiles.length < 16) return false;
  const grid = Array.from({ length: 4 }, () => Array(4).fill(0));
  tiles.forEach(t => (grid[t.r][t.c] = t.val));

  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return false;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return false;
    }
  }
  return true;
}

window.addEventListener('keydown', (e) => {
  const keys = { ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN' };
  if (keys[e.key]) {
    e.preventDefault();
    move(keys[e.key]);
  }
});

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
