import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY_DIRS } from './constants.js';

export function renderGame(ctx, state) {
  ctx.save();
  drawBackground(ctx, state.time);
  for (const gear of state.gears) drawGear(ctx, gear, state.time);
  drawDialMarkings(ctx);
  ctx.restore();
}

function drawBackground(ctx, time) {
  const bg = ctx.createRadialGradient(CANVAS_WIDTH * 0.45, CANVAS_HEIGHT * 0.42, 40, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5, CANVAS_WIDTH * 0.65);
  bg.addColorStop(0, '#2d2013');
  bg.addColorStop(0.55, '#1b140d');
  bg.addColorStop(1, '#100c08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const pulse = 0.08 + 0.02 * Math.sin(time * 2.2);
  const sunGlow = ctx.createRadialGradient(140, 80, 10, 200, 200, 460);
  sunGlow.addColorStop(0, `rgba(255, 208, 102, ${pulse * 1.9})`);
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawGear(ctx, gear, time) {
  const { x, y, r, teeth, speed, color } = gear;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * speed);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDialMarkings(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(229, 190, 115, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, 265, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
