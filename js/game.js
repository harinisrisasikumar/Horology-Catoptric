import { GRAVITY_DIRS, ACTIONS_PER_SHIFT, LEVEL_1 } from './constants.js';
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
  renderGame(ctx, state);
  requestAnimationFrame(loop);
}

syncHUD();
requestAnimationFrame(loop);
