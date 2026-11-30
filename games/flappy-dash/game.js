const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

let best = ArcadeStorage.getHighScore('flappy');
bestEl.textContent = best;

let state = 'START'; // START, PLAYING, OVER
let score = 0;
let frame = 0;

const player = { x: 80, y: 240, r: 14, vy: 0, gravity: 0.42, jump: -7.2 };
let pipes = [];
const pipeWidth = 54;
const pipeGap = 135;

function resetGame() {
  player.y = 240;
  player.vy = 0;
  pipes = [];
  score = 0;
  frame = 0;
  scoreEl.textContent = 0;
  state = 'PLAYING';
}

function flap() {
  if (state === 'START' || state === 'OVER') {
    resetGame();
  }
  player.vy = player.jump;
}

function update() {
  if (state !== 'PLAYING') return;
  frame++;

  player.vy += player.gravity;
  player.y += player.vy;

  // Batas atas & bawah
  if (player.y + player.r >= canvas.height || player.y - player.r <= 0) {
    endGame();
  }

  // Spawn rintangan tiap 95 frame
  if (frame % 95 === 0) {
    const minTop = 60;
    const maxTop = canvas.height - pipeGap - 60;
    const topHeight = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
    pipes.push({ x: canvas.width, top: topHeight, passed: false });
  }

  for (let i = pipes.length - 1; i >= 0; i--) {
    const p = pipes[i];
    p.x -= 2.6;

    // Deteksi tabrakan
    const hitX = player.x + player.r > p.x && player.x - player.r < p.x + pipeWidth;
    const hitY = player.y - player.r < p.top || player.y + player.r > p.top + pipeGap;
    if (hitX && hitY) {
      endGame();
    }

    // Tambah skor
    if (!p.passed && p.x + pipeWidth < player.x) {
      p.passed = true;
      score++;
      scoreEl.textContent = score;
      if (ArcadeStorage.setHighScore('flappy', score)) {
        best = score;
        bestEl.textContent = best;
      }
    }

    if (p.x + pipeWidth < 0) pipes.splice(i, 1);
  }
}

function endGame() {
  state = 'OVER';
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Grid latar belakang halus
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }

  // Gambar rintangan neon
  pipes.forEach(p => {
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(p.x, 0, pipeWidth, p.top);
    ctx.fillRect(p.x, p.top + pipeGap, pipeWidth, canvas.height - (p.top + pipeGap));
  });

  // Gambar pemain
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  // Layar Overlay Start / Game Over
  if (state === 'START' || state === 'OVER') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state === 'START' ? 'FLAPPY DASH' : 'GAME OVER', canvas.width / 2, 220);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Tap or Press Space to Play', canvas.width / 2, 260);
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  flap();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault();
    flap();
  }
});

loop();
