const canvas = document.getElementById('stackCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');

let best = ArcadeStorage.getHighScore('stack');
bestEl.textContent = best;

let state = 'START'; // START, PLAYING, OVER
let score = 0;
const blockHeight = 24;
let stack = [];
let current = null;
let perfectFlash = 0;

function getColor(index) {
  const hue = (195 + index * 12) % 360;
  return `hsl(${hue}, 85%, 58%)`;
}

function initGame() {
  score = 0;
  scoreEl.textContent = 0;
  perfectFlash = 0;
  stack = [
    { x: 80, y: canvas.height - blockHeight, w: 200, color: getColor(0) }
  ];
  spawnNextBlock();
  state = 'PLAYING';
}

function spawnNextBlock() {
  const prev = stack[stack.length - 1];
  const fromLeft = stack.length % 2 === 1;
  const speed = Math.min(2.6 + stack.length * 0.14, 7.5);
  current = {
    x: fromLeft ? 0 : canvas.width - prev.w,
    y: prev.y - blockHeight,
    w: prev.w,
    dir: fromLeft ? 1 : -1,
    speed: speed,
    color: getColor(stack.length)
  };
}

function dropBlock() {
  if (state === 'START' || state === 'OVER') {
    initGame();
    return;
  }

  const prev = stack[stack.length - 1];
  const diff = current.x - prev.x;

  // Toleransi snap sempurna (4px)
  if (Math.abs(diff) <= 4) {
    current.x = prev.x;
    perfectFlash = 18;
  } else {
    const overlap = prev.w - Math.abs(diff);
    if (overlap <= 0) {
      state = 'OVER';
      return;
    }
    current.w = overlap;
    if (diff > 0) {
      current.x = prev.x + diff;
    } else {
      current.x = prev.x;
    }
  }

  stack.push({ x: current.x, y: current.y, w: current.w, color: current.color });
  score++;
  scoreEl.textContent = score;
  if (ArcadeStorage.setHighScore('stack', score)) {
    best = score;
    bestEl.textContent = best;
  }

  // Geser kamera ke bawah jika menara melewati setengah layar
  if (stack.length > 10) {
    stack.forEach(b => (b.y += blockHeight));
  }

  spawnNextBlock();
}

function update() {
  if (perfectFlash > 0) perfectFlash--;
  if (state !== 'PLAYING' || !current) return;

  current.x += current.dir * current.speed;
  if (current.x <= 0) {
    current.x = 0;
    current.dir = 1;
  } else if (current.x + current.w >= canvas.width) {
    current.x = canvas.width - current.w;
    current.dir = -1;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Gambar tumpukan balok
  stack.forEach(b => {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.w, blockHeight - 2);
  });

  // Gambar balok yang sedang bergerak
  if (state === 'PLAYING' && current) {
    ctx.fillStyle = current.color;
    ctx.fillRect(current.x, current.y, current.w, blockHeight - 2);
  }

  // Efek teks PERFECT!
  if (perfectFlash > 0) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PERFECT!', canvas.width / 2, 70);
  }

  // Overlay Start / Game Over
  if (state === 'START' || state === 'OVER') {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state === 'START' ? 'TOWER STACK' : 'TOWER COLLAPSED', canvas.width / 2, 210);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(
      state === 'START' ? 'Tap or Press Space to Start' : `Height: ${score} — Tap to Retry`,
      canvas.width / 2,
      250
    );
  }
}

function loop() {
  update();
  draw();
  requestAnimationFrame(loop);
}

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  dropBlock();
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowDown') {
    e.preventDefault();
    dropBlock();
  }
});

// Render fondasi awal saat layar standby
stack = [{ x: 80, y: canvas.height - blockHeight, w: 200, color: getColor(0) }];
loop();
