export const CANVAS_WIDTH = 1000;
export const CANVAS_HEIGHT = 650;

export const GRAVITY_DIRS = [
  { name: 'DOWN',  clock: '6:00',  gx: 0,  gy: 1 },
  { name: 'LEFT',  clock: '9:00',  gx: -1, gy: 0 },
  { name: 'UP',    clock: '12:00', gx: 0,  gy: -1 },
  { name: 'RIGHT', clock: '3:00',  gx: 1,  gy: 0 },
];

export const ACTIONS_PER_SHIFT = 5;
export const REFLECTOR_STEP_RAD = (15 * Math.PI) / 180; // 15 degrees per step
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

export const LEVELS = [
  {
    number: 1,
    name: 'LEVEL 1 — TUTORIAL',
    objective: 'Align both parabolic reflectors to activate both solar receivers',
    playerStart: { x: 260, y: 500, w: 28, h: 36 },

    // Outer pocketwatch bezel walls + interior metallic platforms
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

    emitter: {
      x: 140,
      y: 62,
      dirX: 0,
      dirY: 1,
      radius: 18,
    },

    reflectors: [
      {
        id: 'R1',
        label: 'I',
        x: 140,
        y: 480,
        radius: 28,
        baseY: 540,
        angle: -Math.PI / 2,
      },
      {
        id: 'R2',
        label: 'II',
        x: 820,
        y: 480,
        radius: 28,
        baseY: 540,
        angle: Math.PI,
      },
    ],

    receivers: [
      {
        id: 'REC1',
        label: 'α',
        x: 490,
        y: 480,
        radius: 20,
        passthrough: true,
        activated: false,
      },
      {
        id: 'REC2',
        label: 'Ω',
        x: 820,
        y: 160,
        radius: 24,
        passthrough: false,
        activated: false,
      },
    ],

    obstacles: [],

    gears: [
      { x: 190, y: 210, r: 95, teeth: 16, speed: 0.18, color: '#3b2b18' },
      { x: 340, y: 150, r: 58, teeth: 10, speed: -0.3, color: '#332414' },
      { x: 500, y: 310, r: 135, teeth: 22, speed: 0.1, color: '#2f2213' },
      { x: 760, y: 210, r: 88, teeth: 14, speed: -0.2, color: '#3a2a17' },
      { x: 640, y: 470, r: 70, teeth: 12, speed: 0.24, color: '#342514' },
      { x: 280, y: 440, r: 62, teeth: 12, speed: -0.25, color: '#362716' },
    ],
  },
  {
    number: 2,
    name: 'LEVEL 2 — MAINSPRING',
    objective: 'Avoid slipping mainspring coils and energize all three solar receivers',
    playerStart: { x: 476, y: 490, w: 28, h: 36 },

    // Beam path: Emitter(938,120) -> LEFT -> REC1(540,120) -> R1(160,120) -> DOWN -> REC2(160,320) -> R2(160,500) -> RIGHT -> REC3(760,500)
    platforms: [
      { x: 0, y: 0, w: 1000, h: 32, isBorder: true },
      { x: 0, y: 618, w: 1000, h: 32, isBorder: true },
      { x: 0, y: 32, w: 32, h: 586, isBorder: true },
      { x: 968, y: 32, w: 32, h: 586, isBorder: true },

      // Upper-left perch near Reflector I (stops at x=127 so x=160 beam is clear)
      { x: 32, y: 155, w: 95, h: 22 },
      // Bottom-left deck holding Reflector II
      { x: 90, y: 560, w: 180, h: 24 },
      // Bottom-center starting deck (below y=500 beam)
      { x: 390, y: 530, w: 200, h: 24 },
      // Middle gear bridge
      { x: 360, y: 310, w: 240, h: 24 },
      // Upper-right deck
      { x: 680, y: 220, w: 180, h: 22 },
      // Bottom-right deck under Receiver Omega
      { x: 700, y: 560, w: 160, h: 24 },
      // Side baffles for horizontal gravity
      { x: 32, y: 310, w: 24, h: 120 },
      { x: 944, y: 280, w: 24, h: 140 },
    ],

    emitter: {
      x: 938,
      y: 120,
      dirX: -1,
      dirY: 0,
      radius: 18,
    },

    reflectors: [
      {
        id: 'R1',
        label: 'I',
        x: 160,
        y: 120,
        radius: 28,
        // Starts pointing RIGHT (0 rad); 3 CW steps -> +45 deg (reflects Left -> Down)
        angle: 0,
      },
      {
        id: 'R2',
        label: 'II',
        x: 160,
        y: 500,
        radius: 28,
        baseY: 560,
        // Starts pointing UP (-PI/2); 3 CW steps -> -45 deg (reflects Down -> Right)
        angle: -Math.PI / 2,
      },
    ],

    receivers: [
      {
        id: 'REC1',
        label: 'α',
        x: 540,
        y: 120,
        radius: 20,
        passthrough: true,
        activated: false,
      },
      {
        id: 'REC2',
        label: 'β',
        x: 160,
        y: 320,
        radius: 20,
        passthrough: true,
        activated: false,
      },
      {
        id: 'REC3',
        label: 'Ω',
        x: 760,
        y: 500,
        radius: 24,
        passthrough: false,
        activated: false,
      },
    ],

    // Moving slipping mainspring coils
    obstacles: [
      {
        id: 'COIL1',
        x1: 360,
        y1: 272,
        x2: 610,
        y2: 272,
        radius: 20,
        speed: 1.4,
        phase: 0,
        spinSpeed: 4.2,
      },
      {
        id: 'COIL2',
        x1: 295,
        y1: 200,
        x2: 295,
        y2: 465,
        radius: 20,
        speed: 1.25,
        phase: 1.1,
        spinSpeed: -3.8,
      },
      {
        id: 'COIL3',
        x1: 600,
        y1: 425,
        x2: 840,
        y2: 425,
        radius: 19,
        speed: 1.55,
        phase: 2.2,
        spinSpeed: 4.6,
      },
    ],

    gears: [
      { x: 220, y: 170, r: 85, teeth: 14, speed: 0.24, color: '#3b2b18' },
      { x: 480, y: 200, r: 110, teeth: 18, speed: -0.16, color: '#312313' },
      { x: 780, y: 170, r: 92, teeth: 16, speed: 0.22, color: '#3a2a17' },
      { x: 650, y: 390, r: 120, teeth: 20, speed: -0.14, color: '#2e2012' },
      { x: 260, y: 420, r: 78, teeth: 14, speed: 0.28, color: '#362716' },
      { x: 840, y: 460, r: 66, teeth: 12, speed: -0.32, color: '#342514' },
    ],
  },
];

export const LEVEL_1 = LEVELS[0];
