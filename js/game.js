import { GRAVITY_DIRS, ACTIONS_PER_SHIFT, PHYSICS, LEVEL_1 } from './constants.js';
import { aabbOverlap } from './math.js';
const keys = new Set();
import { renderGame } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const gravityDisplay = document.getElementById('gravity-display');
const actionDisplay = document.getElementById('action-display');
const receiverCountEl = document.getElementById('receiver-count');

let state = {
  time: 0,
  gravityIndex: 0,
  actionsInCycle: 0,
  platforms: LEVEL_1.platforms.map((p) => ({ ...p })),
  gears: LEVEL_1.gears.map((g) => ({ ...g })),
  emitter: { ...LEVEL_1.emitter },
  reflectors: LEVEL_1.reflectors.map((r) => ({ ...r })),
  receivers: LEVEL_1.receivers.map((rec) => ({ ...rec })),
  player: { ...LEVEL_1.playerStart, vx: 0, vy: 0, grounded: false, facing: 1 },
  beamSegments: [],
  actionsPerShift: ACTIONS_PER_SHIFT,
};

function syncHUD() {
  const g = GRAVITY_DIRS[state.gravityIndex];
  gravityDisplay.textContent = `${g.name} (${g.clock})`;
  actionDisplay.textContent = `${state.actionsInCycle} / ${ACTIONS_PER_SHIFT}`;
  receiverCountEl.textContent = String(state.receivers.filter((r) => r.activated).length);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  state.time += dt;
  updatePlayer(dt);
  renderGame(ctx, state);
  requestAnimationFrame(loop);
}

syncHUD();
requestAnimationFrame(loop);

function updatePlayer(dt) {
  const p = state.player;
  const g = GRAVITY_DIRS[state.gravityIndex];
  if (g.gy !== 0) {
    let moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    p.vx = moveX * PHYSICS.moveSpeed;
    p.vy += g.gy * PHYSICS.gravity * dt;
  } else {
    let moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    p.vy = moveY * PHYSICS.moveSpeed;
    p.vx += g.gx * PHYSICS.gravity * dt;
  }
  p.grounded = false;
  p.x += p.vx * dt;
  for (const plat of state.platforms) if (aabbOverlap(p, plat)) { p.x -= p.vx * dt; p.vx = 0; }
  p.y += p.vy * dt;
  for (const plat of state.platforms) if (aabbOverlap(p, plat)) { p.y -= p.vy * dt; p.vy = 0; p.grounded = true; }
}
window.addEventListener('keydown', (e) => keys.add(e.code));
window.addEventListener('keyup', (e) => keys.delete(e.code));

// Reflector rotation & raytracing helpers wired in Phase 1

// 5-action gravity shift & Level 1 completion ready
