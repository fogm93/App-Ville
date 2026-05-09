// ===== Tetris Sederhana =====
const COLS = 10;
const ROWS = 20;
const BLOCK = 24;

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
ctx.scale(BLOCK, BLOCK);

const nextCanvas = document.getElementById("next");
const nctx = nextCanvas.getContext("2d");
nctx.scale(BLOCK, BLOCK);

const scoreEl = document.getElementById("score");
const linesEl = document.getElementById("lines");
const levelEl = document.getElementById("level");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");

// Warna untuk setiap jenis tetromino (index 1..7)
const COLORS = [
  null,
  "#00f0f0", // I - cyan
  "#f0f000", // O - kuning
  "#a000f0", // T - ungu
  "#00f000", // S - hijau
  "#f00000", // Z - merah
  "#0000f0", // J - biru
  "#f0a000", // L - oranye
];

// Bentuk tetromino (matriks)
const SHAPES = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ],
  O: [
    [2, 2],
    [2, 2],
  ],
  T: [
    [0, 3, 0],
    [3, 3, 3],
    [0, 0, 0],
  ],
  S: [
    [0, 4, 4],
    [4, 4, 0],
    [0, 0, 0],
  ],
  Z: [
    [5, 5, 0],
    [0, 5, 5],
    [0, 0, 0],
  ],
  J: [
    [6, 0, 0],
    [6, 6, 6],
    [0, 0, 0],
  ],
  L: [
    [0, 0, 7],
    [7, 7, 7],
    [0, 0, 0],
  ],
};

const PIECES = "IOTSZJL";

// Buat matriks kosong
function createMatrix(w, h) {
  const m = [];
  for (let y = 0; y < h; y++) m.push(new Array(w).fill(0));
  return m;
}

// Ambil tetromino acak
function randomPiece() {
  const t = PIECES[Math.floor(Math.random() * PIECES.length)];
  return SHAPES[t].map((row) => row.slice());
}

// Rotasi matriks (clockwise)
function rotate(matrix) {
  const N = matrix.length;
  const result = createMatrix(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      result[x][N - 1 - y] = matrix[y][x];
    }
  }
  return result;
}

// Cek tabrakan
function collide(board, piece) {
  const m = piece.matrix;
  const o = piece.pos;
  for (let y = 0; y < m.length; y++) {
    for (let x = 0; x < m[y].length; x++) {
      if (m[y][x] !== 0) {
        const by = y + o.y;
        const bx = x + o.x;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && board[by][bx] !== 0) return true;
      }
    }
  }
  return false;
}

// Gabungkan piece ke board
function merge(board, piece) {
  piece.matrix.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val !== 0) {
        board[y + piece.pos.y][x + piece.pos.x] = val;
      }
    });
  });
}

// Gambar matriks
function drawMatrix(context, matrix, offset) {
  matrix.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val !== 0) {
        context.fillStyle = COLORS[val];
        context.fillRect(x + offset.x, y + offset.y, 1, 1);
        context.strokeStyle = "rgba(0,0,0,0.4)";
        context.lineWidth = 0.05;
        context.strokeRect(x + offset.x, y + offset.y, 1, 1);
      }
    });
  });
}

// Gambar board utama
function draw() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // grid halus
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 0.02;
  for (let x = 0; x <= COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ROWS);
    ctx.stroke();
  }
  for (let y = 0; y <= ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(COLS, y);
    ctx.stroke();
  }

  drawMatrix(ctx, board, { x: 0, y: 0 });
  if (current) drawMatrix(ctx, current.matrix, current.pos);
}

// Gambar piece berikutnya
function drawNext() {
  nctx.fillStyle = "#000";
  nctx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
  if (!next) return;
  const size = next.length;
  const offset = { x: (4 - size) / 2, y: (4 - size) / 2 };
  drawMatrix(nctx, next, offset);
}

// Hapus baris penuh
function sweep() {
  let cleared = 0;
  outer: for (let y = ROWS - 1; y >= 0; y--) {
    for (let x = 0; x < COLS; x++) {
      if (board[y][x] === 0) continue outer;
    }
    const row = board.splice(y, 1)[0].fill(0);
    board.unshift(row);
    y++;
    cleared++;
  }
  if (cleared > 0) {
    const points = [0, 40, 100, 300, 1200][cleared] * level;
    score += points;
    lines += cleared;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 80);
    updateUI();
  }
}

// Reset piece baru
function resetPiece() {
  current = {
    matrix: next || randomPiece(),
    pos: { x: 0, y: 0 },
  };
  next = randomPiece();
  current.pos.x = Math.floor((COLS - current.matrix[0].length) / 2);
  current.pos.y = 0;
  drawNext();

  if (collide(board, current)) {
    // Game over
    gameOver = true;
    running = false;
    alert("Game Over! Skor: " + score);
  }
}

// Gerak
function pieceMove(dir) {
  current.pos.x += dir;
  if (collide(board, current)) current.pos.x -= dir;
}

function pieceDrop() {
  current.pos.y++;
  if (collide(board, current)) {
    current.pos.y--;
    merge(board, current);
    sweep();
    resetPiece();
  }
  dropCounter = 0;
}

function hardDrop() {
  while (!collide(board, current)) current.pos.y++;
  current.pos.y--;
  merge(board, current);
  sweep();
  resetPiece();
  dropCounter = 0;
}

function pieceRotate() {
  const prev = current.matrix;
  current.matrix = rotate(current.matrix);
  // wall kick sederhana
  let offset = 1;
  while (collide(board, current)) {
    current.pos.x += offset;
    offset = -(offset + (offset > 0 ? 1 : -1));
    if (offset > current.matrix[0].length) {
      current.matrix = prev;
      return;
    }
  }
}

// UI
function updateUI() {
  scoreEl.textContent = score;
  linesEl.textContent = lines;
  levelEl.textContent = level;
}

// State
let board, current, next;
let dropCounter, dropInterval, lastTime;
let score, lines, level;
let running, paused, gameOver;

function newGame() {
  board = createMatrix(COLS, ROWS);
  next = randomPiece();
  score = 0;
  lines = 0;
  level = 1;
  dropCounter = 0;
  dropInterval = 1000;
  lastTime = 0;
  running = true;
  paused = false;
  gameOver = false;
  updateUI();
  resetPiece();
}

// Game loop
function update(time = 0) {
  if (!running) {
    draw();
    return;
  }
  const delta = time - lastTime;
  lastTime = time;

  if (!paused) {
    dropCounter += delta;
    if (dropCounter > dropInterval) pieceDrop();
  }

  draw();
  requestAnimationFrame(update);
}

// Kontrol
document.addEventListener("keydown", (e) => {
  if (!running || paused) {
    if (e.key.toLowerCase() === "p" && running) {
      paused = !paused;
    }
    return;
  }
  switch (e.key) {
    case "ArrowLeft":
      pieceMove(-1);
      break;
    case "ArrowRight":
      pieceMove(1);
      break;
    case "ArrowDown":
      pieceDrop();
      break;
    case "ArrowUp":
    case "x":
    case "X":
      pieceRotate();
      break;
    case " ":
      e.preventDefault();
      hardDrop();
      break;
    case "p":
    case "P":
      paused = !paused;
      break;
  }
});

startBtn.addEventListener("click", () => {
  newGame();
  requestAnimationFrame(update);
});

pauseBtn.addEventListener("click", () => {
  if (running) paused = !paused;
});

// Render awal (board kosong)
board = createMatrix(COLS, ROWS);
next = randomPiece();
score = 0;
lines = 0;
level = 1;
running = false;
updateUI();
drawNext();
draw();
