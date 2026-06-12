const CANVAS_W = 480;
const CANVAS_H = 640;

const canvas = document.getElementById('game');
canvas.width  = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const state = {
  screen: 'start',
  score: 0,
  lives: 3,
};

const paddle = {
  x: 200,
  y: 580,
  w: 80,
  h: 14,
  speed: 6,
};

const ball = {
  x: 240,
  y: 560,
  size: 12,
  vx: 3,
  vy: -3,
};

const BLOCK_COLS      = 10;
const BLOCK_ROWS      = 7;
const BLOCK_W         = 44;
const BLOCK_H         = 16;
const BLOCK_GAP       = 4;
const BLOCKS_OFFSET_X = 8;
const BLOCKS_OFFSET_Y = 80;

let blocks      = [];
let explosions  = [];

const keys = {};

function updatePaddle() {
  if (keys['ArrowLeft'])  paddle.x -= paddle.speed;
  if (keys['ArrowRight']) paddle.x += paddle.speed;
  paddle.x = Math.max(0, Math.min(CANVAS_W - paddle.w, paddle.x));
}

function drawPaddle() {
  drawSprite(ctx, 'paddle', paddle.x, paddle.y, paddle.w, paddle.h);
}

function updateBall() {
  ball.x += ball.vx;
  ball.y += ball.vy;

  // pared izquierda
  if (ball.x - ball.size / 2 <= 0) {
    ball.x  = ball.size / 2;
    ball.vx = Math.abs(ball.vx);
  }
  // pared derecha
  if (ball.x + ball.size / 2 >= CANVAS_W) {
    ball.x  = CANVAS_W - ball.size / 2;
    ball.vx = -Math.abs(ball.vx);
  }
  // techo
  if (ball.y - ball.size / 2 <= 0) {
    ball.y  = ball.size / 2;
    ball.vy = Math.abs(ball.vy);
  }
}

function drawBall() {
  drawSprite(ctx, 'ball', ball.x - ball.size / 2, ball.y - ball.size / 2, ball.size, ball.size);
}

function resetBallPaddle() {
  paddle.x = (CANVAS_W - paddle.w) / 2;
  ball.x   = CANVAS_W / 2;
  ball.y   = paddle.y - ball.size;
  ball.vx  = 3;
  ball.vy  = -3;
}

function checkPaddleCollision() {
  const ballBottom = ball.y + ball.size / 2;
  const ballLeft   = ball.x - ball.size / 2;
  const ballRight  = ball.x + ball.size / 2;

  if (
    ball.vy > 0 &&
    ballBottom >= paddle.y &&
    ballBottom <= paddle.y + paddle.h &&
    ballRight  >= paddle.x &&
    ballLeft   <= paddle.x + paddle.w
  ) {
    const offset = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2); // -1..1
    ball.vx = offset * 5;
    ball.vy = -Math.abs(ball.vy);
    ball.y  = paddle.y - ball.size / 2;
  }
}

function checkBottomOut() {
  if (ball.y - ball.size / 2 > CANVAS_H) {
    state.lives -= 1;
    resetBallPaddle();
  }
}

const BLOCK_COLORS = ['red', 'cyan', 'green', 'magenta', 'yellow', 'hotpink', 'gray'];

function buildBlocks() {
  blocks = [];
  for (let row = 0; row < BLOCK_ROWS; row++) {
    for (let col = 0; col < BLOCK_COLS; col++) {
      blocks.push({
        x:     BLOCKS_OFFSET_X + col * (BLOCK_W + BLOCK_GAP),
        y:     BLOCKS_OFFSET_Y + row * (BLOCK_H + BLOCK_GAP),
        w:     BLOCK_W,
        h:     BLOCK_H,
        color: BLOCK_COLORS[row],
        alive: true,
      });
    }
  }
}

function drawBlocks() {
  for (const b of blocks) {
    if (b.alive) drawSprite(ctx, `block_${b.color}`, b.x, b.y, b.w, b.h);
  }
}

function checkBlockCollisions() {
  const bLeft   = ball.x - ball.size / 2;
  const bRight  = ball.x + ball.size / 2;
  const bTop    = ball.y - ball.size / 2;
  const bBottom = ball.y + ball.size / 2;

  for (const b of blocks) {
    if (!b.alive) continue;
    if (bRight < b.x || bLeft > b.x + b.w || bBottom < b.y || bTop > b.y + b.h) continue;

    b.alive = false;
    state.score += 10;
    explosions.push({ x: b.x, y: b.y, w: b.w, h: b.h, color: b.color, startTime: performance.now() });

    const overlapLeft   = bRight  - b.x;
    const overlapRight  = b.x + b.w - bLeft;
    const overlapTop    = bBottom - b.y;
    const overlapBottom = b.y + b.h - bTop;
    const minH = Math.min(overlapLeft, overlapRight);
    const minV = Math.min(overlapTop, overlapBottom);

    if (minH < minV) {
      ball.vx *= -1;
    } else {
      ball.vy *= -1;
    }

    break; // un solo bloque por frame
  }
}

function checkWinLose() {
  if (state.lives <= 0) {
    state.screen = 'gameover';
    return;
  }
  if (blocks.every(b => !b.alive)) {
    state.screen = 'win';
  }
}

function drawEndScreen(title) {
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px monospace';
  ctx.fillText(title, CANVAS_W / 2, CANVAS_H / 2 - 60);
  ctx.font = '24px monospace';
  ctx.fillText(`Score: ${state.score}`, CANVAS_W / 2, CANVAS_H / 2);
  ctx.font = '18px monospace';
  ctx.fillText('Press Space or Click to Restart', CANVAS_W / 2, CANVAS_H / 2 + 50);
}

function restartGame() {
  state.screen = 'start';
  state.score  = 0;
  state.lives  = 3;
  explosions   = [];
  blocks       = [];
}

function updateAndDrawExplosions() {
  const now = performance.now();
  explosions = explosions.filter(e => {
    const elapsed = now - e.startTime;
    if (elapsed >= EXPLOSION_DURATION) return false;
    const frame = Math.floor(elapsed / (EXPLOSION_DURATION / 4));
    drawFrame(ctx, EXPLOSION_FRAMES[e.color][frame], e.x, e.y, e.w, e.h);
    return true;
  });
}

function drawHUD() {
  ctx.fillStyle = '#fff';
  ctx.font      = '16px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${state.score}`, 8, 20);
  const ballSize = 12;
  for (let i = 0; i < state.lives; i++) {
    drawSprite(ctx, 'ball', CANVAS_W - 8 - (ballSize + 4) * (i + 1), 6, ballSize, ballSize);
  }
}

function drawStart() {
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARKANOID', CANVAS_W / 2, CANVAS_H / 2 - 40);

  ctx.font = '20px monospace';
  ctx.fillText('Press Space or Click to Start', CANVAS_W / 2, CANVAS_H / 2 + 20);
}

function loop() {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (state.screen === 'start') {
    drawStart();
  } else if (state.screen === 'playing') {
    updatePaddle();
    updateBall();
    checkPaddleCollision();
    checkBlockCollisions();
    checkBottomOut();
    checkWinLose();
    drawHUD();
    drawBlocks();
    updateAndDrawExplosions();
    drawPaddle();
    drawBall();
  } else if (state.screen === 'gameover') {
    drawEndScreen('GAME OVER');
  } else if (state.screen === 'win') {
    drawEndScreen('YOU WIN!');
  }

  requestAnimationFrame(loop);
}

function startGame() {
  if (state.screen === 'start') {
    state.score  = 0;
    state.lives  = 3;
    state.screen = 'playing';
    buildBlocks();
    resetBallPaddle();
  }
}

document.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Space') {
    if (state.screen === 'start')                            startGame();
    else if (state.screen === 'gameover' || state.screen === 'win') restartGame();
  }
});

document.addEventListener('keyup', e => {
  keys[e.code] = false;
});

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const mx   = e.clientX - rect.left;
  paddle.x   = Math.max(0, Math.min(CANVAS_W - paddle.w, mx - paddle.w / 2));
});

canvas.addEventListener('click', () => {
  if (state.screen === 'start')                            startGame();
  else if (state.screen === 'gameover' || state.screen === 'win') restartGame();
});

loadSpritesheet(() => {
  requestAnimationFrame(loop);
});
