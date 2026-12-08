// Derby Senja: constants, palette, teams, formations, weather, copy.
// All numbers here are the locked design decisions from SPEC.md section 5-6.
export const W = 1280;
export const H = 720;

// Pitch frame (stadium bowl) and inner playing field.
export const PITCH = { x: 204, y: 64, w: 872, h: 496 };
export const FIELD = { x: 212, y: 96, w: 856, h: 432 };
export const GOAL_MOUTH = 110; // goal mouth height in px
export const GOAL_DEPTH = 16;

export const PALETTE = {
  grassA: '#2E7D32',
  grassB: '#35853A',
  grassLine: '#F5F5DC',
  duskSkyTop: '#FF8A3D',
  duskSkyMid: '#C65A7A',
  duskSkyBot: '#5B2A86',
  standDark: '#241631',
  standLight: '#3A2350',
  panelBg: '#1D1226',
  panelEdge: '#F2C14E',
  panelInk: '#FFF3D6',
  panelMuted: '#C9B8E8',
  gold: '#F2C14E',
  homeKit: '#FF7A1A',
  homeTrim: '#1A1A1A',
  awayKit: '#1E6FD9',
  awayTrim: '#F2F6FF',
  keeperHome: '#FFD21F',
  keeperAway: '#37D67A',
  ballWhite: '#FFFFFF',
  ballDark: '#222222',
  danger: '#E5484D',
  ok: '#57B26A',
};

export const TEAMS = {
  home: {
    key: 'home',
    name: 'HARIMAU SENJA',
    short: 'HSJ',
    kit: PALETTE.homeKit,
    trim: PALETTE.homeTrim,
    attackDir: 1, // attacks the right goal
    formation: '2-1-1',
    tactic: 'HIGH PRESS',
  },
  away: {
    key: 'away',
    name: 'ELANG PANTAI',
    short: 'ELP',
    kit: PALETTE.awayKit,
    trim: PALETTE.awayTrim,
    attackDir: -1, // attacks the left goal
    formation: '1-2-1',
    tactic: 'COUNTER',
  },
};

// 5v5 squads. Numbers are shirt numbers; pace/skill/stamina are 60-99 ratings.
export const SQUADS = {
  home: [
    { name: 'BAYU', num: 1, role: 'GK', pace: 62, skill: 88, stamina: 90 },
    { name: 'DANU', num: 4, role: 'DF', pace: 78, skill: 74, stamina: 86 },
    { name: 'SARI', num: 3, role: 'DF', pace: 81, skill: 76, stamina: 84 },
    { name: 'RIZKI', num: 10, role: 'MF', pace: 88, skill: 92, stamina: 82 },
    { name: 'AGUS', num: 9, role: 'FW', pace: 90, skill: 86, stamina: 80 },
  ],
  away: [
    { name: 'OMAR', num: 1, role: 'GK', pace: 60, skill: 86, stamina: 90 },
    { name: 'FAJAR', num: 2, role: 'DF', pace: 79, skill: 73, stamina: 85 },
    { name: 'PUTRA', num: 5, role: 'DF', pace: 77, skill: 75, stamina: 83 },
    { name: 'LEO', num: 8, role: 'MF', pace: 86, skill: 89, stamina: 81 },
    { name: 'NICO', num: 11, role: 'FW', pace: 91, skill: 84, stamina: 79 },
  ],
};

// Formation anchors as fractions of FIELD (x along attack direction, y across).
// Home attacks right, so anchors are given home-side; away mirrors them.
export const FORMATION_ANCHORS = [
  { x: 0.06, y: 0.5 }, // GK
  { x: 0.3, y: 0.28 }, // DF
  { x: 0.3, y: 0.72 }, // DF
  { x: 0.55, y: 0.5 }, // MF
  { x: 0.78, y: 0.5 }, // FW
];

export const WEATHERS = [
  { name: 'SUNSET 28C', pitch: 'DRY PITCH', wind: 'WIND 12 KM/H NW' },
  { name: 'DUSK 24C', pitch: 'FIRM PITCH', wind: 'WIND 8 KM/H W' },
  { name: 'NIGHT 22C', pitch: 'WET PITCH', wind: 'WIND 18 KM/H N' },
  { name: 'RAIN 20C', pitch: 'SLICK PITCH', wind: 'WIND 22 KM/H NE' },
];

export const CHANTS = [
  'HARIMAU! HARIMAU!',
  'ELANG TERBANG TINGGI!',
  'SENJA MEMBARA!',
  'PANTAI BERSORAK!',
  'GOL! GOL! GOL!',
  'OLE OLE OLE!',
  'KIPER! KIPER!',
  'DERBY! DERBY!',
];

export const CONTROLS = [
  { key: 'WASD', label: 'MOVE' },
  { key: 'X', label: 'PASS' },
  { key: 'SPACE', label: 'SHOOT' },
  { key: 'SHIFT', label: 'SPRINT' },
  { key: 'TAB', label: 'SWITCH' },
  { key: 'CLICK', label: 'PASS TO POINT' },
  { key: 'P', label: 'PAUSE' },
  { key: 'R', label: 'REPLAY' },
];

// Match clock: 0.6 match-minutes per real second, so 90 minutes last 150 seconds.
export const MINUTES_PER_SECOND = 0.6;
export const FULL_TIME_MINUTES = 90;
export const PLAYER_R = 11;
export const BALL_R = 6;
