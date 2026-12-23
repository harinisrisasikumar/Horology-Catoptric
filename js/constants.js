export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 650;

export const GRAVITY_DIRS = [
  { name: 'DOWN',  clock: '6:00',  gx: 0,  gy: 1 },
  { name: 'LEFT',  clock: '9:00',  gx: -1, gy: 0 },
  { name: 'UP',    clock: '12:00', gx: 0,  gy: -1 },
  { name: 'RIGHT', clock: '3:00',  gx: 1,  gy: 0 },
];

export const ACTIONS_PER_SHIFT = 5;
export const REFLECTOR_STEP_RAD = (15 * Math.PI) / 180;
export const MAX_RAY_BOUNCES = 8;

export const PHYSICS = {
  gravity: 1180,
  moveSpeed: 290,
  jumpSpeed: 490,
  maxFallSpeed: 680,
  groundAccel: 2600,
  airAccel: 1650,
  groundFriction: 2200,
};
