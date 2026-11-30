const canvas = document.getElementById('brickCanvas');
const ctx = canvas.getContext('2d');

const scoreEl = document.getElementById('score');
const levelEl = document.getElementById('level');
const livesEl = document.getElementById('lives');
const bestEl = document.getElementById('best');

let best = ArcadeStorage.getHighScore('brick');
bestEl.textContent = best;

let state = 'START'; // START, PLAYING, OVER
let score = 0;
let level = 1;
let lives = 3;

// Paddle
const paddle = {
  w: 84,
  h: 12,
  x: (canvas.width - 84) / 2,
  y: canvas.height - 28,
  speed: 6.5,
  dx: 0
};

// Ball
const ball = {
  x: canvas.width / 2,
  y: paddle.y - 10,
  r: 8,
  speed: 4.2,
  dx: 3.2,
  dy: -3.2
};

// Konfigurasi Brick
const brickConfig = {
  rows: 5,
  cols: 6,
  w: 52,
  h: 18,
  padding: 7,
  offsetTop: 48,
  offsetLeft: 16
};

const rowColors = ['#f43f5e', '#fb923c', '#facc15', '#10b981', '#38bdf8'];
let bricks = [];

function buildBricks() {
  bricks = [];
  const totalRows = Math.min(brickConfig.rows + Math.floor((level - 1) / 2), 7);
  for (let r = 0; r < totalRows; r++) {
    bricks[r] = [];
    for (let c = 0; c < brickConfig.cols; c++) {
      // Pada level > 1, baris paling atas butuh 2x pukulan
      const hp = (level > 1 && r === 0) ? 2 : 1;
      bricks[r][c] = {
        x: c * (brickConfig.w + brickConfig.padding) + brickConfig.offsetLeft,
        y: r * (brickConfig.h + brickConfig.padding) + brickConfig.offsetTop,
        hp: hp,
        color: rowColors[r % rowColors.length]
      };
    }
  }
}

function resetBallAndPaddle() {
  paddle.x = (canvas.width - paddle.w) / 2;
  ball.x = canvas.width / 2;
  ball.y = paddle.y - ball.r - 2;
  const speedScale = 4.2 + (level - 1) * 0.35;
  const dir = Math.random() < 0.5 ? 1 : -1;
  ball.dx = dir * speedScale * 0.72;
  ball.dy = -speedScale * 0.72;
}

function startNewGame() {
  score = 0;
  level = 1;
  lives = 3;
  updateHUD();
  buildBricks();
  resetBallAndPaddle();
  state = 'PLAYING';
}

function updateHUD() {
  scoreEl.textContent = score;
  levelEl.textContent = level;
  livesEl.textContent = lives;
  if (ArcadeStorage.setHighScore('brick', score)) {
    best = score;
    bestEl.textContent = best;
  }
}

function update() {
  if (state !== 'PLAYING') return;

  // Gerak Paddle via Keyboard
  paddle.x += paddle.dx;
  if (paddle.x < 0) paddle.x = 0;
  if (paddle.x + paddle.w > canvas.width) paddle.x = canvas.width - paddle.w;

  // Gerak Bola
  ball.x += ball.dx;
  ball.y += ball.dy;

  // Pantulan Dinding Kiri & Kanan
  if (ball.x + ball.r > canvas.width || ball.x - ball.r < 0) {
    ball.dx = -ball.dx;
  }

  // Pantulan Dinding Atas
  if (ball.y - ball.r < 0) {
    ball.dy = -ball.dy;
  }

  // Pantulan Paddle (dengan variasi sudut berdasar titik kena)
  if (
    ball.dy > 0 &&
    ball.y + ball.r >= paddle.y &&
    ball.y - ball.r <= paddle.y + paddle.h &&
    ball.x >= paddle.x &&
    ball.x <= paddle.x + paddle.w
  ) {
    const hitPoint = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
    const maxAngle = Math.PI / 3; // 60 derajat
    const angle = hitPoint * maxAngle;
    const currentSpeed = Math.hypot(ball.dx, ball.dy);

    ball.dx = currentSpeed * Math.sin(angle);
    ball.dy = -Math.abs(currentSpeed * Math.cos(angle));
  }

  // Bola Jatuh ke Bawah
  if (ball.y - ball.r > canvas.height) {
    lives--;
    updateHUD();
    if (lives <= 0) {
      state = 'OVER';
    } else {
      resetBallAndPaddle();
    }
  }

  // Deteksi Tabrakan dengan Brick
  let remainingBricks = 0;
  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < brickConfig.cols; c++) {
      const b = bricks[r][c];
      if (b.hp > 0) {
        remainingBricks++;
        if (
          ball.x + ball.r > b.x &&
          ball.x - ball.r < b.x + brickConfig.w &&
          ball.y + ball.r > b.y &&
          ball.y - ball.r < b.y + brickConfig.h
        ) {
          ball.dy = -ball.dy;
          b.hp--;
          score += 10 * level;
          if (b.hp === 0) remainingBricks--;
          updateHUD();
        }
      }
    }
  }

  // Naik Level jika semua Brick habis
  if (remainingBricks === 0) {
    level++;
    score += 100;
    updateHUD();
    buildBricks();
    resetBallAndPaddle();
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Gambar Bricks
  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < brickConfig.cols; c++) {
      const b = bricks[r][c];
      if (b.hp > 0) {
        ctx.fillStyle = b.hp > 1 ? '#e2e8f0' : b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, brickConfig.w, brickConfig.h, 4);
        ctx.fill();
      }
    }
  }

  // Gambar Paddle
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, paddle.w, paddle.h, 6);
  ctx.fill();

  // Gambar Bola
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  // Layar Overlay Start / Game Over
  if (state === 'START' || state === 'OVER') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state === 'START' ? 'NEON BRICK BREAKER' : 'GAME OVER', canvas.width / 2, 215);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      state === 'START' ? 'Click, Tap, or Press Space to Start' : `Final Score: ${score} — Tap to Retry`,
      canvas.width / 2,
      255
    );
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

// Kontrol Mouse & Touch Drag
function movePaddleToClientX(clientX) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const canvasX = (clientX - rect.left) * scaleX;
  paddle.x = Math.max(0, Math.min(canvas.width - paddle.w, canvasX - paddle.w / 2));
}

canvas.addEventListener('pointermove', (e) => {
  movePaddleToClientX(e.clientX);
});

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  movePaddleToClientX(e.clientX);
  if (state === 'START' || state === 'OVER') startNewGame();
});

// Kontrol Keyboard
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    paddle.dx = -paddle.speed;
  } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    paddle.dx = paddle.speed;
  } else if (e.code === 'Space' && (state === 'START' || state === 'OVER')) {
    e.preventDefault();
    startNewGame();
  }
});

window.addEventListener('keyup', (e) => {
  if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) {
    paddle.dx = 0;
  }
});

buildBricks();
loop();
