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
  for (const ref of state.reflectors) {
    drawReflector(ctx, ref, state.hoveredReflectorId === ref.id, state.nearbyReflectorId === ref.id);
  }

  // 6. Solar receivers
  for (const rec of state.receivers) {
    drawReceiver(ctx, rec, state.time);
  }

  // 7. Sunbeam segments
  drawSunbeam(ctx, state.beamSegments, state.time);

  // 8. Moving slipping mainspring coil obstacles
  for (const obs of state.obstacles) {
    drawMainspringCoil(ctx, obs, state.time);
  }

  // 9. Player character (oriented to current gravity)
  drawPlayer(ctx, state.player, state.gravityIndex);

  // 10. On-canvas pocketwatch gravity compass
  drawGravityCompass(ctx, state.gravityIndex, state.actionsInCycle, state.actionsPerShift);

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

function drawReflector(ctx, ref, isHovered, isNearby) {
  const { x, y, radius, angle, baseY, label } = ref;

  // Brass pedestal down to platform
  if (typeof baseY === 'number') {
    ctx.save();
    ctx.strokeStyle = '#8b652e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, baseY);
    ctx.stroke();

    ctx.fillStyle = '#b3843c';
    ctx.fillRect(x - 14, baseY - 6, 28, 6);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);

  // Interaction ring when hovered or player is nearby
  if (isHovered || isNearby) {
    ctx.beginPath();
    ctx.arc(0, 0, radius + 9, 0, Math.PI * 2);
    ctx.strokeStyle = isHovered ? 'rgba(255, 224, 120, 0.85)' : 'rgba(255, 210, 100, 0.5)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Rotate to reflector's normal angle
  ctx.save();
  ctx.rotate(angle);

  // Parabolic dish backing (faces +X in local space)
  ctx.beginPath();
  ctx.moveTo(-8, -radius);
  ctx.quadraticCurveTo(6, 0, -8, radius);
  ctx.strokeStyle = '#6c4d21';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Mirror surface on the front (+X) side of the parabola
  ctx.beginPath();
  ctx.moveTo(-6, -radius + 2);
  ctx.quadraticCurveTo(8, 0, -6, radius - 2);
  ctx.strokeStyle = '#fff1be';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Small normal aim arrow
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(18, 0);
  ctx.lineTo(13, -4);
  ctx.moveTo(18, 0);
  ctx.lineTo(13, 4);
  ctx.strokeStyle = 'rgba(255, 225, 130, 0.75)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.restore();

  // Center pivot cap
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#e5be73';
  ctx.fill();
  ctx.strokeStyle = '#3c2a12';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Label & hint
  ctx.fillStyle = '#e5be73';
  ctx.font = 'bold 11px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, radius + 20);

  if (isHovered || isNearby) {
    ctx.fillStyle = 'rgba(255, 232, 165, 0.9)';
    ctx.font = '11px "Segoe UI", sans-serif';
    ctx.fillText('Click / Q-E', 0, -radius - 14);
  }

  ctx.restore();
}

function drawReceiver(ctx, rec, time) {
  const { x, y, radius, activated, label, passthrough } = rec;
  ctx.save();
  ctx.translate(x, y);

  if (activated) {
    const glowR = radius * (1.7 + 0.15 * Math.sin(time * 5));
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, glowR);
    glow.addColorStop(0, 'rgba(255, 244, 185, 0.9)');
    glow.addColorStop(0.5, 'rgba(255, 198, 70, 0.45)');
    glow.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer brass bezel
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fillStyle = activated ? '#8c621d' : '#2f2214';
  ctx.fill();
  ctx.strokeStyle = activated ? '#ffe38f' : '#9c7538';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner crystal / solar core
  ctx.beginPath();
  if (passthrough) {
    // Diamond prism for passthrough receiver
    const r = radius * 0.62;
    ctx.moveTo(0, -r);
    ctx.lineTo(r, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r, 0);
    ctx.closePath();
  } else {
    ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
  }
  ctx.fillStyle = activated ? '#ffe894' : '#4a3620';
  ctx.fill();

  // Symbol
  ctx.fillStyle = activated ? '#2b1b08' : '#cbb289';
  ctx.font = 'bold 12px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 1);

  ctx.restore();
}

function drawSunbeam(ctx, segments, time) {
  if (!segments || segments.length === 0) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const flicker = 1 + 0.08 * Math.sin(time * 9);

  // Outer warm bloom
  ctx.strokeStyle = 'rgba(255, 195, 65, 0.25)';
  ctx.lineWidth = 14 * flicker;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Mid golden beam
  ctx.strokeStyle = 'rgba(255, 220, 110, 0.72)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Crisp hot core
  ctx.strokeStyle = '#fff9de';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (const seg of segments) {
    ctx.moveTo(seg.x1, seg.y1);
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();

  // Impact flares at segment endpoints
  for (const seg of segments) {
    const flare = ctx.createRadialGradient(seg.x2, seg.y2, 1, seg.x2, seg.y2, 12);
    flare.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
    flare.addColorStop(1, 'rgba(255, 195, 65, 0)');
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(seg.x2, seg.y2, 12, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlayer(ctx, player, gravityIndex) {
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;

  // Rotate sprite so feet always point in gravity direction
  // gravityIndex: 0=Down(0), 1=Left(+90deg), 2=Up(180deg), 3=Right(-90deg)
  const rot = gravityIndex * (Math.PI / 2);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  const w = player.w;
  const h = player.h;

  // Body (brass clockwork coat)
  ctx.fillStyle = '#c99746';
  ctx.strokeStyle = '#ffe29c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2 + 6, w, h - 6, 6);
  ctx.fill();
  ctx.stroke();

  // Head / hood
  ctx.fillStyle = '#583f1d';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing golden visor facing movement direction
  const eyeX = player.facing >= 0 ? 4 : -4;
  ctx.fillStyle = '#ffe894';
  ctx.beginPath();
  ctx.arc(eyeX, -h / 2 + 8, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Little wind-up key on back
  const keyX = player.facing >= 0 ? -w / 2 - 4 : w / 2 + 4;
  ctx.strokeStyle = '#e5be73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(keyX, 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(keyX, 2, 3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawGravityCompass(ctx, gravityIndex, actionsInCycle, actionsPerShift) {
  const cx = CANVAS_WIDTH - 68;
  const cy = 68;
  const r = 34;

  ctx.save();
  ctx.translate(cx, cy);

  // Dial background
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 13, 8, 0.82)';
  ctx.fill();
  ctx.strokeStyle = '#b3843c';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 5-pip action arc around the compass
  for (let i = 0; i < actionsPerShift; i++) {
    const a0 = -Math.PI / 2 + (i * Math.PI * 2) / actionsPerShift + 0.08;
    const a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / actionsPerShift - 0.08;
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, a0, a1);
    ctx.strokeStyle = i < actionsInCycle ? '#ffd875' : 'rgba(229, 190, 115, 0.2)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // Gravity hand pointing in current gravity direction
  const g = GRAVITY_DIRS[gravityIndex];
  const handAngle = Math.atan2(g.gy, g.gx);
  ctx.save();
  ctx.rotate(handAngle);
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(r - 8, 0);
  ctx.lineTo(r - 14, -5);
  ctx.moveTo(r - 8, 0);
  ctx.lineTo(r - 14, 5);
  ctx.strokeStyle = '#ffd875';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#e5be73';
  ctx.fill();

  ctx.restore();
}

function drawMainspringCoil(ctx, obs, time) {
  const { x1, y1, x2, y2, x, y, radius, angle } = obs;

  // Draw guide rail track so player can read the oscillation path
  ctx.save();
  ctx.strokeStyle = 'rgba(224, 122, 95, 0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Track anchor pins
  ctx.fillStyle = '#6f4e25';
  ctx.beginPath();
  ctx.arc(x1, y1, 4, 0, Math.PI * 2);
  ctx.arc(x2, y2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Draw spinning mainspring coil
  ctx.save();
  ctx.translate(x, y);

  // Danger aura
  const pulse = 0.85 + 0.15 * Math.sin(time * 8);
  const aura = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.45);
  aura.addColorStop(0, `rgba(255, 110, 70, ${0.45 * pulse})`);
  aura.addColorStop(1, 'rgba(255, 70, 40, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(angle);

  // Outer serrated brass-steel ring
  ctx.fillStyle = '#332019';
  ctx.strokeStyle = '#ff8c6b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tightly wound spiral spring inside
  ctx.beginPath();
  const turns = 3.2;
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * Math.PI * 2;
    const r = t * (radius - 3);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#ffd1a6';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Center arbor
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#ff8c6b';
  ctx.fill();

  ctx.restore();
}
