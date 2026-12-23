import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  GRAVITY_DIRS,
  ACTIONS_PER_SHIFT,
  REFLECTOR_STEP_RAD,
  MAX_RAY_BOUNCES,
  PHYSICS,
  LEVELS,
} from './constants.js';
import {
  normalizeAngle,
  intersectRayAABB,
  intersectRayCircle,
  reflectVector,
  aabbOverlap,
  circleAabbOverlap,
} from './math.js';
import { renderGame } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const levelLabelEl = document.getElementById('level-label');
const objectiveDescEl = document.getElementById('objective-desc');
const gravityDisplay = document.getElementById('gravity-display');
const actionDisplay = document.getElementById('action-display');
const receiverCountEl = document.getElementById('receiver-count');
const receiverTotalEl = document.getElementById('receiver-total');
const gravityToast = document.getElementById('gravity-toast');

const completionOverlay = document.getElementById('completion-overlay');
const completeEmblemEl = document.getElementById('complete-emblem');
const completeTitleEl = document.getElementById('complete-title');
const completeDescEl = document.getElementById('complete-desc');
const finalActionsEl = document.getElementById('final-actions');
const finalShiftsEl = document.getElementById('final-shifts');
const nextLevelBtn = document.getElementById('next-level-btn');
const replayBtn = document.getElementById('replay-btn');

const loseOverlay = document.getElementById('lose-overlay');
const retryLevelBtn = document.getElementById('retry-level-btn');
const restartGameBtn = document.getElementById('restart-game-btn');

const resetBtn = document.getElementById('reset-btn');

const keys = new Set();
let toastTimer = null;
let currentLevelIndex = 0;

function createLevelState(levelIndex) {
  const level = LEVELS[levelIndex];
  const obstacles = (level.obstacles || []).map((obs) => {
    const t = 0.5 + 0.5 * Math.sin(obs.phase);
    return {
      ...obs,
      x: obs.x1 + (obs.x2 - obs.x1) * t,
      y: obs.y1 + (obs.y2 - obs.y1) * t,
      angle: 0,
    };
  });

  return {
    levelIndex,
    levelNumber: level.number,
    levelName: level.name,
    objective: level.objective,
    time: 0,
    gravityIndex: 0, // Starts DOWN (6:00)
    actionsInCycle: 0,
    totalActions: 0,
    gravityShifts: 0,
    levelComplete: false,
    levelFailed: false,
    hoveredReflectorId: null,
    nearbyReflectorId: null,
    platforms: level.platforms.map((p) => ({ ...p })),
    gears: level.gears.map((g) => ({ ...g })),
    emitter: { ...level.emitter },
    reflectors: level.reflectors.map((r) => ({ ...r })),
    receivers: level.receivers.map((rec) => ({ ...rec, activated: false })),
    obstacles,
    player: {
      x: level.playerStart.x,
      y: level.playerStart.y,
      w: level.playerStart.w,
      h: level.playerStart.h,
      vx: 0,
      vy: 0,
      grounded: false,
      facing: 1,
    },
    beamSegments: [],
    actionsPerShift: ACTIONS_PER_SHIFT,
  };
}

let state = createLevelState(0);

function loadLevel(levelIndex) {
  currentLevelIndex = levelIndex;
  keys.clear();
  state = createLevelState(levelIndex);
  completionOverlay.classList.add('hidden');
  loseOverlay.classList.add('hidden');
  gravityToast.classList.add('hidden');
  if (toastTimer) {
    clearTimeout(toastTimer);
    toastTimer = null;
  }
  traceSunbeam();
  syncHUD();
}

function resetCurrentLevel() {
  loadLevel(currentLevelIndex);
}

function syncHUD() {
  const g = GRAVITY_DIRS[state.gravityIndex];
  levelLabelEl.textContent = state.levelName;
  objectiveDescEl.textContent = state.objective;
  gravityDisplay.textContent = `${g.name} (${g.clock})`;
  actionDisplay.textContent = `${state.actionsInCycle} / ${ACTIONS_PER_SHIFT}`;
  const activeCount = state.receivers.filter((r) => r.activated).length;
  receiverCountEl.textContent = String(activeCount);
  receiverTotalEl.textContent = String(state.receivers.length);
}

function showGravityToast() {
  const g = GRAVITY_DIRS[state.gravityIndex];
  gravityToast.textContent = `GRAVITY SHIFTED 90° CLOCKWISE → ${g.name} (${g.clock})`;
  gravityToast.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    gravityToast.classList.add('hidden');
  }, 1500);
}

function registerValidAction() {
  if (state.levelComplete || state.levelFailed) return;
  state.totalActions += 1;
  state.actionsInCycle += 1;

  if (state.actionsInCycle >= ACTIONS_PER_SHIFT) {
    state.actionsInCycle = 0;
    state.gravityIndex = (state.gravityIndex + 1) % GRAVITY_DIRS.length;
    state.gravityShifts += 1;
    state.player.grounded = false;
    showGravityToast();
  }

  syncHUD();
}

function rotateReflector(reflector, direction) {
  if (!reflector || state.levelComplete || state.levelFailed) return;
  reflector.angle = normalizeAngle(reflector.angle + direction * REFLECTOR_STEP_RAD);
  registerValidAction();
  traceSunbeam();
  checkCompletion();
}

function traceSunbeam() {
  for (const rec of state.receivers) {
    rec.activated = false;
  }

  const segments = [];
  let ox = state.emitter.x;
  let oy = state.emitter.y;
  let dx = state.emitter.dirX;
  let dy = state.emitter.dirY;
  let lastReflectorId = null;
  const passedReceivers = new Set();

  for (let step = 0; step < MAX_RAY_BOUNCES * 3; step++) {
    let bestT = Infinity;
    let bestHit = null;

    for (const plat of state.platforms) {
      const t = intersectRayAABB(ox, oy, dx, dy, plat);
      if (t !== null && t < bestT) {
        bestT = t;
        bestHit = { type: 'platform' };
      }
    }

    for (const ref of state.reflectors) {
      if (ref.id === lastReflectorId) continue;
      const t = intersectRayCircle(ox, oy, dx, dy, ref.x, ref.y, ref.radius * 0.85);
      if (t !== null && t < bestT) {
        bestT = t;
        bestHit = { type: 'reflector', ref };
      }
    }

    for (const rec of state.receivers) {
      if (passedReceivers.has(rec.id)) continue;
      const t = intersectRayCircle(ox, oy, dx, dy, rec.x, rec.y, rec.radius);
      if (t !== null && t < bestT) {
        bestT = t;
        bestHit = { type: 'receiver', rec };
      }
    }

    if (!bestHit || !Number.isFinite(bestT)) {
      break;
    }

    const hitX = ox + dx * bestT;
    const hitY = oy + dy * bestT;

    if (bestHit.type === 'platform') {
      segments.push({ x1: ox, y1: oy, x2: hitX, y2: hitY });
      break;
    }

    if (bestHit.type === 'receiver') {
      const rec = bestHit.rec;
      rec.activated = true;
      segments.push({ x1: ox, y1: oy, x2: hitX, y2: hitY });

      if (rec.passthrough) {
        passedReceivers.add(rec.id);
        ox = hitX;
        oy = hitY;
        continue;
      }
      break;
    }

    if (bestHit.type === 'reflector') {
      const ref = bestHit.ref;
      const nx = Math.cos(ref.angle);
      const ny = Math.sin(ref.angle);
      const dot = dx * nx + dy * ny;

      if (dot < -0.05) {
        segments.push({ x1: ox, y1: oy, x2: ref.x, y2: ref.y });
        const reflected = reflectVector(dx, dy, nx, ny);
        const len = Math.hypot(reflected.dx, reflected.dy) || 1;
        dx = reflected.dx / len;
        dy = reflected.dy / len;
        ox = ref.x;
        oy = ref.y;
        lastReflectorId = ref.id;
        passedReceivers.clear();
        continue;
      } else {
        segments.push({ x1: ox, y1: oy, x2: hitX, y2: hitY });
        break;
      }
    }
  }

  state.beamSegments = segments;
  syncHUD();
}

function checkCompletion() {
  if (state.levelComplete || state.levelFailed) return;
  const allActive = state.receivers.every((r) => r.activated);
  if (!allActive) return;

  state.levelComplete = true;
  finalActionsEl.textContent = String(state.totalActions);
  finalShiftsEl.textContent = String(state.gravityShifts);

  const hasNextLevel = currentLevelIndex < LEVELS.length - 1;
  if (hasNextLevel) {
    completeEmblemEl.textContent = '☀';
    completeTitleEl.textContent = `LEVEL ${state.levelNumber} COMPLETE`;
    completeDescEl.textContent = 'Both solar receivers are synchronized and energized by the sunbeam.';
    nextLevelBtn.textContent = `Next Level: Level ${state.levelNumber + 1}`;
    replayBtn.textContent = `Replay Level ${state.levelNumber}`;
  } else {
    completeEmblemEl.textContent = '♛';
    completeTitleEl.textContent = 'CHRONOMETER SYNCHRONIZED';
    completeDescEl.textContent = 'Victory! You conquered both levels and energized every solar receiver.';
    nextLevelBtn.textContent = 'Play Again (Level 1)';
    replayBtn.textContent = `Replay Level ${state.levelNumber}`;
  }

  completionOverlay.classList.remove('hidden');
}

function triggerLose() {
  if (state.levelComplete || state.levelFailed) return;
  state.levelFailed = true;
  loseOverlay.classList.remove('hidden');
}

function updateObstacles(dt) {
  if (state.levelComplete || state.levelFailed) return;

  for (const obs of state.obstacles) {
    const t = 0.5 + 0.5 * Math.sin(state.time * obs.speed + obs.phase);
    obs.x = obs.x1 + (obs.x2 - obs.x1) * t;
    obs.y = obs.y1 + (obs.y2 - obs.y1) * t;
    obs.angle += obs.spinSpeed * dt;

    if (circleAabbOverlap(obs.x, obs.y, obs.radius * 0.82, state.player)) {
      triggerLose();
      return;
    }
  }
}

function updateNearbyReflector() {
  const px = state.player.x + state.player.w / 2;
  const py = state.player.y + state.player.h / 2;
  let nearestId = null;
  let nearestDist = 80;

  for (const ref of state.reflectors) {
    const d = Math.hypot(ref.x - px, ref.y - py);
    if (d < nearestDist) {
      nearestDist = d;
      nearestId = ref.id;
    }
  }
  state.nearbyReflectorId = nearestId;
}

function tryJump() {
  if (state.levelComplete || state.levelFailed || !state.player.grounded) return;
  const g = GRAVITY_DIRS[state.gravityIndex];
  const p = state.player;

  if (g.gy !== 0) {
    p.vy = -g.gy * PHYSICS.jumpSpeed;
  } else {
    p.vx = -g.gx * PHYSICS.jumpSpeed;
  }
  p.grounded = false;
  registerValidAction();
}

function updatePlayer(dt) {
  if (state.levelComplete || state.levelFailed) return;

  const p = state.player;
  const g = GRAVITY_DIRS[state.gravityIndex];
  const accel = p.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;

  if (g.gy !== 0) {
    let moveX = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;

    if (moveX !== 0) {
      p.facing = moveX;
      p.vx += moveX * accel * dt;
      if (Math.abs(p.vx) > PHYSICS.moveSpeed) {
        p.vx = Math.sign(p.vx) * PHYSICS.moveSpeed;
      }
    } else if (p.grounded) {
      const drop = PHYSICS.groundFriction * dt;
      p.vx = Math.abs(p.vx) <= drop ? 0 : p.vx - Math.sign(p.vx) * drop;
    } else {
      p.vx *= 0.98;
    }

    p.vy += g.gy * PHYSICS.gravity * dt;
    if (Math.abs(p.vy) > PHYSICS.maxFallSpeed) {
      p.vy = Math.sign(p.vy) * PHYSICS.maxFallSpeed;
    }
  } else {
    let moveY = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) moveY -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveY += 1;

    if (moveY !== 0) {
      p.facing = moveY;
      p.vy += moveY * accel * dt;
      if (Math.abs(p.vy) > PHYSICS.moveSpeed) {
        p.vy = Math.sign(p.vy) * PHYSICS.moveSpeed;
      }
    } else if (p.grounded) {
      const drop = PHYSICS.groundFriction * dt;
      p.vy = Math.abs(p.vy) <= drop ? 0 : p.vy - Math.sign(p.vy) * drop;
    } else {
      p.vy *= 0.98;
    }

    p.vx += g.gx * PHYSICS.gravity * dt;
    if (Math.abs(p.vx) > PHYSICS.maxFallSpeed) {
      p.vx = Math.sign(p.vx) * PHYSICS.maxFallSpeed;
    }
  }

  p.grounded = false;

  p.x += p.vx * dt;
  for (const plat of state.platforms) {
    if (aabbOverlap(p, plat)) {
      if (p.vx > 0) {
        p.x = plat.x - p.w;
        if (g.gx > 0) p.grounded = true;
      } else if (p.vx < 0) {
        p.x = plat.x + plat.w;
        if (g.gx < 0) p.grounded = true;
      }
      p.vx = 0;
    }
  }

  p.y += p.vy * dt;
  for (const plat of state.platforms) {
    if (aabbOverlap(p, plat)) {
      if (p.vy > 0) {
        p.y = plat.y - p.h;
        if (g.gy > 0) p.grounded = true;
      } else if (p.vy < 0) {
        p.y = plat.y + plat.h;
        if (g.gy < 0) p.grounded = true;
      }
      p.vy = 0;
    }
  }
}

function getCanvasCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function findReflectorAt(x, y) {
  for (const ref of state.reflectors) {
    if (Math.hypot(ref.x - x, ref.y - y) <= ref.radius + 14) {
      return ref;
    }
  }
  return null;
}

window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    e.preventDefault();
  }

  const firstPress = !keys.has(e.code);
  keys.add(e.code);

  if (!firstPress) return;

  if (e.code === 'KeyR') {
    resetCurrentLevel();
    return;
  }

  const g = GRAVITY_DIRS[state.gravityIndex];
  const isJumpKey =
    e.code === 'Space' ||
    (g.gy > 0 && (e.code === 'KeyW' || e.code === 'ArrowUp')) ||
    (g.gy < 0 && (e.code === 'KeyS' || e.code === 'ArrowDown')) ||
    (g.gx < 0 && (e.code === 'KeyD' || e.code === 'ArrowRight')) ||
    (g.gx > 0 && (e.code === 'KeyA' || e.code === 'ArrowLeft'));

  if (isJumpKey) {
    tryJump();
  }

  if (e.code === 'KeyE' && state.nearbyReflectorId) {
    const ref = state.reflectors.find((r) => r.id === state.nearbyReflectorId);
    rotateReflector(ref, 1);
  } else if (e.code === 'KeyQ' && state.nearbyReflectorId) {
    const ref = state.reflectors.find((r) => r.id === state.nearbyReflectorId);
    rotateReflector(ref, -1);
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

canvas.addEventListener('mousemove', (e) => {
  const { x, y } = getCanvasCoords(e.clientX, e.clientY);
  const hit = findReflectorAt(x, y);
  state.hoveredReflectorId = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'crosshair';
});

canvas.addEventListener('mousedown', (e) => {
  const { x, y } = getCanvasCoords(e.clientX, e.clientY);
  const hit = findReflectorAt(x, y);
  if (!hit) return;

  if (e.button === 0) {
    rotateReflector(hit, 1);
  } else if (e.button === 2) {
    rotateReflector(hit, -1);
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

resetBtn.addEventListener('click', resetCurrentLevel);
replayBtn.addEventListener('click', resetCurrentLevel);
retryLevelBtn.addEventListener('click', resetCurrentLevel);
restartGameBtn.addEventListener('click', () => loadLevel(0));

nextLevelBtn.addEventListener('click', () => {
  if (currentLevelIndex < LEVELS.length - 1) {
    loadLevel(currentLevelIndex + 1);
  } else {
    loadLevel(0);
  }
});

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  if (!state.levelComplete && !state.levelFailed) {
    state.time += dt;
  }
  updatePlayer(dt);
  updateObstacles(dt);
  updateNearbyReflector();
  renderGame(ctx, state);

  requestAnimationFrame(loop);
}

loadLevel(0);
requestAnimationFrame(loop);
