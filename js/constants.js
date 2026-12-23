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

export const LEVEL_1 = {
  playerStart: { x: 260, y: 500, w: 28, h: 36 },
  platforms: [
    { x: 0, y: 0, w: 1000, h: 32, isBorder: true },
    { x: 0, y: 618, w: 1000, h: 32, isBorder: true },
    { x: 0, y: 32, w: 32, h: 586, isBorder: true },
    { x: 968, y: 32, w: 32, h: 586, isBorder: true },
    { x: 80, y: 540, w: 300, h: 24 },
    { x: 410, y: 360, w: 160, h: 24 },
    { x: 740, y: 540, w: 180, h: 24 },
    { x: 220, y: 180, w: 140, h: 22 },
    { x: 610, y: 240, w: 140, h: 22 },
    { x: 32, y: 260, w: 24, h: 120 },
    { x: 944, y: 280, w: 24, h: 120 },
  ],
  emitter: { x: 140, y: 62, dirX: 0, dirY: 1, radius: 18 },
  reflectors: [
    { id: 'R1', label: 'I', x: 140, y: 480, radius: 28, baseY: 540, angle: -Math.PI / 2 },
    { id: 'R2', label: 'II', x: 820, y: 480, radius: 28, baseY: 540, angle: Math.PI },
  ],
  receivers: [
    { id: 'REC1', label: 'α', x: 490, y: 480, radius: 20, passthrough: true, activated: false },
    { id: 'REC2', label: 'Ω', x: 820, y: 160, radius: 24, passthrough: false, activated: false },
  ],
  gears: [
    { x: 190, y: 210, r: 95, teeth: 16, speed: 0.18, color: '#3b2b18' },
    { x: 340, y: 150, r: 58, teeth: 10, speed: -0.3, color: '#332414' },
    { x: 500, y: 310, r: 135, teeth: 22, speed: 0.1, color: '#2f2213' },
    { x: 760, y: 210, r: 88, teeth: 14, speed: -0.2, color: '#3a2a17' },
    { x: 640, y: 470, r: 70, teeth: 12, speed: 0.24, color: '#342514' },
    { x: 280, y: 440, r: 62, teeth: 12, speed: -0.25, color: '#362716' },
  ],
};
