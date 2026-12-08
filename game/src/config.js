// Derby Senja: constants, palette, teams, formations, weather, copy.
// V2 (8 Des 2026): visual language re-skinned to the Gaffer XI editorial
// style (paper tactic board + charcoal panels + flat orange) per
// SPEC_V2_GAFFERXI.md. All match numbers, teams and mechanics are unchanged.
export const W = 1280;
export const H = 720;

// Pitch frame (stadium bowl) and inner playing field.
export const PITCH = { x: 204, y: 64, w: 872, h: 496 };
export const FIELD = { x: 212, y: 96, w: 856, h: 432 };
export const GOAL_MOUTH = 110; // goal mouth height in px
export const GOAL_DEPTH = 16;

// Zero network fonts: condensed display stack + system body stack.
export const FONTS = {
  display: '"Arial Narrow","Liberation Sans Narrow","Helvetica Neue Condensed","sans-serif-condensed",Impact,sans-serif',
  body: 'Inter,system-ui,-apple-system,"Segoe UI",Arial,sans-serif',
};

export const PALETTE = {
  // Paper tactic board.
  paper: '#FFF8E6',
  paperDark: '#F5E9C8',
  paperDeep: '#EFE3B8',
  ink: '#1F1D1B',
  // Charcoal panels.
  charcoal: '#1F1D1B',
  panel: '#26221F',
  card: '#1E1C1A',
  panelEdge: '#3A352F',
  // Accents.
  orange: '#F97316',
  orangeDeep: '#EA580C',
  red: '#DC2626',
  blue: '#2563EB',
  green: '#16A34A',
  gold: '#EAB308',
  // Text.
  inkOnDark: '#FFFFFF',
  muted: '#A8A29E',
  mutedOnPaper: '#57534E',
  // Legacy keys kept so older draw code keeps compiling.
  grassA: '#FFF8E6',
  grassB: '#F5E9C8',
  grassLine: '#1F1D1B',
  duskSkyTop: '#1F1D1B',
  duskSkyMid: '#1F1D1B',
  duskSkyBot: '#1F1D1B',
  standDark: '#26221F',
  standLight: '#3A352F',
  panelBg: '#26221F',
  panelInk: '#FFFFFF',
  panelMuted: '#A8A29E',
  homeKit: '#F97316',
  homeTrim: '#1F1D1B',
  awayKit: '#2563EB',
  awayTrim: '#FFFFFF',
  keeperHome: '#EAB308',
  keeperAway: '#16A34A',
  ballWhite: '#FFFFFF',
  ballDark: '#222222',
  danger: '#DC2626',
  ok: '#16A34A',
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

// Season table, week 2 of 38. Verified consistent: 6 teams, W total 4 = L total 4,
// D total 4, GF total 18 = GA total 18, GD sums to 0.
export const LEAGUE_TABLE = [
  { pos: 1, short: 'HSJ', name: 'HARIMAU SENJA', p: 2, w: 2, d: 0, l: 0, gf: 5, ga: 2, gd: 3, pts: 6, form: 'W W' },
  { pos: 2, short: 'ELP', name: 'ELANG PANTAI', p: 2, w: 1, d: 1, l: 0, gf: 4, ga: 3, gd: 1, pts: 4, form: 'W D' },
  { pos: 3, short: 'GDM', name: 'GARUDA MUDA', p: 2, w: 1, d: 0, l: 1, gf: 3, ga: 3, gd: 0, pts: 3, form: 'W L' },
  { pos: 4, short: 'SGL', name: 'SINGA LAUT', p: 2, w: 0, d: 1, l: 1, gf: 3, ga: 4, gd: -1, pts: 1, form: 'D L' },
  { pos: 5, short: 'MCP', name: 'MACAN PUTIH', p: 2, w: 0, d: 1, l: 1, gf: 2, ga: 3, gd: -1, pts: 1, form: 'D L' },
  { pos: 6, short: 'BTH', name: 'BANTENG HITAM', p: 2, w: 0, d: 1, l: 1, gf: 1, ga: 3, gd: -2, pts: 1, form: 'D L' },
];

// Top scorers after week 2. Shown top 3 in the right panel.
export const TOP_SCORERS = [
  { name: 'RIZKI', team: 'HSJ', goals: 4 },
  { name: 'NICO', team: 'ELP', goals: 3 },
  { name: 'AGUS', team: 'HSJ', goals: 3 },
  { name: 'LEO', team: 'ELP', goals: 2 },
  { name: 'DANU', team: 'HSJ', goals: 1 },
];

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
