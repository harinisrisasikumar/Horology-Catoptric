import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY_DIRS } from './constants.js';

export function renderGame(ctx, state) {
  ctx.save();

  // 1. Pocketwatch background & warm golden lighting
  drawBackground(ctx, state.time);

  // 2. Decorative rotating gears
  for (const gear of state.gears) {
    drawGear(ctx, gear, state.time);
  }

  // 3. Subtle pocketwatch dial markings
  drawDialMarkings(ctx);

  // 4. Metallic platforms
  for (const plat of state.platforms) {
    drawPlatform(ctx, plat);
  }

  // 5. Emitter & Reflector pedestals
  drawEmitter(ctx, state.emitter, state.time);
  ctx.restore();
}

function drawBackground(ctx, time) {
  const bg = ctx.createRadialGradient(
    CANVAS_WIDTH * 0.45,
    CANVAS_HEIGHT * 0.42,
    40,
    CANVAS_WIDTH * 0.5,
    CANVAS_HEIGHT * 0.5,
    CANVAS_WIDTH * 0.65
  );
  bg.addColorStop(0, '#2d2013');
  bg.addColorStop(0.55, '#1b140d');
  bg.addColorStop(1, '#100c08');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Subtle pulsing warm golden ambient light from the top-left emitter area
  const pulse = 0.08 + 0.02 * Math.sin(time * 2.2);
  const sunGlow = ctx.createRadialGradient(140, 80, 10, 200, 200, 460);
  sunGlow.addColorStop(0, `rgba(255, 208, 102, ${pulse * 1.9})`);
  sunGlow.addColorStop(0.5, `rgba(229, 165, 65, ${pulse * 0.7})`);
  sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawGear(ctx, gear, time) {
  const { x, y, r, teeth, speed, color } = gear;
  const angle = time * speed;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(205, 158, 82, 0.16)';
  ctx.lineWidth = 1.5;

  const outerR = r;
  const innerR = r * 0.84;
  const step = (Math.PI * 2) / teeth;

  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.48;
    const a3 = a0 + step * 0.70;
    if (i === 0) {
      ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    } else {
      ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    }
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner rim & spokes
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(218, 172, 94, 0.14)';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let s = 0; s < 4; s++) {
    const sa = (s * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * r * 0.18, Math.sin(sa) * r * 0.18);
    ctx.lineTo(Math.cos(sa) * r * 0.62, Math.sin(sa) * r * 0.62);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
  ctx.fillStyle = '#241a10';
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawDialMarkings(ctx) {
  ctx.save();
  const cx = CANVAS_WIDTH / 2;
  const cy = CANVAS_HEIGHT / 2;
  const ringR = 265;

  ctx.strokeStyle = 'rgba(229, 190, 115, 0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, ringR - 14, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const x1 = cx + Math.cos(a) * (ringR - 12);
    const y1 = cy + Math.sin(a) * (ringR - 12);
    const x2 = cx + Math.cos(a) * (ringR + 4);
    const y2 = cy + Math.sin(a) * (ringR + 4);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255, 216, 117, 0.16)' : 'rgba(229, 190, 115, 0.09)';
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlatform(ctx, plat) {
  const { x, y, w, h, isBorder } = plat;

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (isBorder) {
    grad.addColorStop(0, '#5a4324');
    grad.addColorStop(0.5, '#3b2b16');
    grad.addColorStop(1, '#261b0e');
  } else {
    grad.addColorStop(0, '#8d6a36');
    grad.addColorStop(0.25, '#684c24');
    grad.addColorStop(1, '#3e2c14');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Metallic highlight bevel
  ctx.strokeStyle = isBorder ? '#946f38' : '#d6aa61';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5);

  // Rivets on interior platforms
  if (!isBorder) {
    ctx.fillStyle = '#e5be73';
    const inset = 8;
    const rivets = [
      [x + inset, y + inset],
      [x + w - inset, y + inset],
      [x + inset, y + h - inset],
      [x + w - inset, y + h - inset],
    ];
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawEmitter(ctx, emitter, time) {
  const { x, y, radius } = emitter;
  ctx.save();
  ctx.translate(x, y);

  // Brass housing
  ctx.fillStyle = '#6f4f22';
  ctx.strokeStyle = '#e5be73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing solar lens
  const pulse = 0.85 + 0.15 * Math.sin(time * 4);
  const lensGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, radius * 0.7);
  lensGrad.addColorStop(0, '#fff7d6');
  lensGrad.addColorStop(0.5, `rgba(255, 212, 92, ${pulse})`);
  lensGrad.addColorStop(1, 'rgba(214, 138, 28, 0.3)');
  ctx.fillStyle = lensGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

