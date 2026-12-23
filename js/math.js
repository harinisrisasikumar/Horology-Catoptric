/**
 * Normalize an angle in radians to [-PI, PI).
 */
export function normalizeAngle(rad) {
  let a = (rad + Math.PI) % (2 * Math.PI);
  if (a < 0) a += 2 * Math.PI;
  return a - Math.PI;
}

/**
 * Ray-AABB intersection.
 * Returns distance t >= 0 along normalized ray (dx, dy), or null if no hit.
 */
export function intersectRayAABB(ox, oy, dx, dy, box) {
  const minX = box.x;
  const maxX = box.x + box.w;
  const minY = box.y;
  const maxY = box.y + box.h;

  let tmin = -Infinity;
  let tmax = Infinity;

  if (Math.abs(dx) > 1e-8) {
    const tx1 = (minX - ox) / dx;
    const tx2 = (maxX - ox) / dx;
    tmin = Math.max(tmin, Math.min(tx1, tx2));
    tmax = Math.min(tmax, Math.max(tx1, tx2));
  } else if (ox < minX || ox > maxX) {
    return null;
  }

  if (Math.abs(dy) > 1e-8) {
    const ty1 = (minY - oy) / dy;
    const ty2 = (maxY - oy) / dy;
    tmin = Math.max(tmin, Math.min(ty1, ty2));
    tmax = Math.min(tmax, Math.max(ty1, ty2));
  } else if (oy < minY || oy > maxY) {
    return null;
  }

  if (tmax < Math.max(tmin, 0.001)) {
    return null;
  }

  return tmin > 0.001 ? tmin : tmax;
}

/**
 * Ray-circle intersection.
 * Returns nearest positive distance t > 0.001, or null.
 */
export function intersectRayCircle(ox, oy, dx, dy, cx, cy, r) {
  const fx = ox - cx;
  const fy = oy - cy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * c;
  if (disc < 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / 2;
  const t2 = (-b + sqrtDisc) / 2;

  if (t1 > 0.001) return t1;
  if (t2 > 0.001) return t2;
  return null;
}

/**
 * Reflect unit vector (dx, dy) across unit normal (nx, ny).
 */
export function reflectVector(dx, dy, nx, ny) {
  const dot = dx * nx + dy * ny;
  return {
    dx: dx - 2 * dot * nx,
    dy: dy - 2 * dot * ny,
  };
}

/**
 * Standard AABB overlap test.
 */
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

/**
 * Circle-vs-AABB overlap test.
 */
export function circleAabbOverlap(cx, cy, r, box) {
  const closestX = Math.max(box.x, Math.min(cx, box.x + box.w));
  const closestY = Math.max(box.y, Math.min(cy, box.y + box.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}
