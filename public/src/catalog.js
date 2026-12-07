export const WIDTH = 1000;
export const HEIGHT = 570;
export const WALL = 32;
export const TAU = Math.PI * 2;

export const WEAPONS = {
  spindle: {
    name: 'Spindle', type: 'Repeater', glyph: 'spindle', color: '#b6f5cb',
    description: 'Fast, steady fire. Hold a lane and stack effects that trigger on hit.',
    tuning: 'Every third shot pierces an extra target.',
    interval: .138, damage: 11, speed: 860, spread: .045, pellets: 1, pierce: 0, size: 4
  },
  flarebell: {
    name: 'Flarebell', type: 'Scattercaster', glyph: 'flarebell', color: '#ffc084',
    description: 'Five pellets up close. A dash chambers the next burst.',
    tuning: 'Seven pellets per burst.',
    interval: .41, damage: 9.4, speed: 680, spread: .64, pellets: 5, pierce: 0, size: 4
  },
  aftercoil: {
    name: 'Aftercoil', type: 'Lance', glyph: 'aftercoil', color: '#cbb1fa',
    description: 'A heavy bolt that cuts through a line. Move between shots.',
    tuning: 'The next bolt chambers 25% sooner.',
    interval: .49, damage: 43, speed: 1030, spread: 0, pellets: 1, pierce: 3, size: 5
  }
};

export const BIOMES = [
  {
    name: 'The Mosswell', rooms: ['Lantern Grove', 'The Hollow Orchard'],
    boss: 'The Rootbound', tone: 'moss',
    bg: '#222a34', floor: ['#252d34', '#292f38', '#253038', '#282e35', '#252c33'],
    shadow: '#161d2a', stone: '#374653', trim: '#64756a', accent: '#b8dcad',
    glow: '#71c4a3', dark: '#2d474a', ore: '#a4efcb', edge: '#3e605b'
  },
  {
    name: 'Glasswarren', rooms: ['The Shard Beds', 'Hall of Refraction'],
    boss: 'The Prism Warden', tone: 'glass',
    bg: '#232238', floor: ['#2d2943', '#302c48', '#2d2c46', '#2a2a42', '#29273f'],
    shadow: '#181829', stone: '#4d4768', trim: '#897098', accent: '#ddc4ff',
    glow: '#b592e5', dark: '#453a61', ore: '#d6b9fa', edge: '#695581'
  },
  {
    name: 'Embervein', rooms: ['The Cinder Shelf', 'The Last Furnace'],
    boss: 'The Crucible Heart', tone: 'ember',
    bg: '#33252d', floor: ['#392c30', '#3a2d34', '#3b2d33', '#3f3034', '#37292f'],
    shadow: '#201a24', stone: '#624751', trim: '#a47163', accent: '#ffc889',
    glow: '#f39863', dark: '#5d3e3e', ore: '#ffc47f', edge: '#845548'
  }
];

export const SCHOOLS = {
  arc: { name: 'Arc', color: '#c5b7ff', glyph: 'bolt', bonus: '+8% fire rate per link' },
  root: { name: 'Root', color: '#ade5ad', glyph: 'leaf', bonus: '−0.14 s dash cooldown per link' },
  ember: { name: 'Ember', color: '#ffb882', glyph: 'flame', bonus: '+10% damage per link' }
};

export const RELICS = {
  tempo: { name: 'Capacitor', school: 'arc', glyph: 'bolt', description: '+18% fire rate per rank.' },
  fork: { name: 'Forked Arc', school: 'arc', glyph: 'fork', description: 'Every fourth hit arcs to a nearby foe. Rank increases arc damage.' },
  prism: { name: 'Prism Lens', school: 'arc', glyph: 'prism', description: 'Shots pierce one more target per rank.' },
  echo: { name: 'Echo Chamber', school: 'arc', glyph: 'echo', description: 'Every third volley repeats a shot. Rank increases echo damage.' },
  split: { name: 'Twin Current', school: 'arc', glyph: 'split', description: 'Each volley fires two weaker side bolts. Rank strengthens side bolts.' },
  hull: { name: 'Barkplate', school: 'root', glyph: 'shield', description: '+20 max hull per rank. Repairs the added hull when upgraded.' },
  magnet: { name: 'Gathering Vine', school: 'root', glyph: 'magnet', description: 'Pickup reach grows by 55 per rank. Salvage drifts in faster.' },
  slip: { name: 'Sliproot', school: 'root', glyph: 'dash', description: 'Dash recharges 0.24 seconds sooner per rank.' },
  leech: { name: 'Heartseed', school: 'root', glyph: 'heart', description: 'Restore 4 hull per rank for every five creatures defeated.' },
  wisp: { name: 'Lantern Wisp', school: 'root', glyph: 'sun', description: 'A stationary lantern fires at foes in its circle. Dashing relocates it. Rank increases its fire rate.' },
  cinder: { name: 'Cinder Core', school: 'ember', glyph: 'flame', description: '+20% shot damage per rank.' },
  shatter: { name: 'Shatter Seed', school: 'ember', glyph: 'burst', description: 'Fallen creatures burst and damage nearby foes. Rank widens the blast.' },
  burn: { name: 'Furnace Dust', school: 'ember', glyph: 'sun', description: 'Shots scorch creatures for two seconds. Rank increases scorch damage.' },
  flash: { name: 'Flashpoint', school: 'ember', glyph: 'dash', description: 'Detonate when a dash ends. Each round you cross makes the blast stronger. Rank widens the blast.' },
  fault: { name: 'Faultline', school: 'ember', glyph: 'pick', description: 'Shots deal +30% damage per rank to foes below 40% health.' }
};

export const LINKS = [
  { pair: ['fork', 'prism'], name: 'Storm Choir', description: 'Forked arcs leap to a second foe.' },
  { pair: ['wisp', 'slip'], name: 'Wild Hunt', description: 'Your lantern fires a burst as soon as it relocates.' },
  { pair: ['shatter', 'burn'], name: 'Chainfire', description: 'Shatter blasts also ignite their targets.' },
  { pair: ['slip', 'fork'], name: 'Voltstep', description: 'The first shot to hit after each dash triggers a forked arc.' },
  { pair: ['flash', 'prism'], name: 'Breaker', description: 'Dash blasts also fracture ore veins they reach.' }
];

export const SOCKET_EDGES = [[0, 1], [1, 2], [3, 4], [4, 5], [0, 3], [1, 4], [2, 5]];

export const ROUTES = {
  grove: { name: 'Pump Gallery', glyph: 'bolt', type: 'relay', description: 'Hold two relays under fire. Restore 16 hull on entry.', health: 16, yield: 1 },
  vein: { name: 'Faultline', glyph: 'pick', type: 'breach', description: 'Recover two lift fuses from volatile seams. Mine extra ore while the seams are live.', yield: 1 },
  surge: { name: 'Switchyard', glyph: 'split', type: 'crossfire', description: 'Fight two crews on crossing rails. They drop 30% more charge.', yield: 1.3 }
};

export const FORGE = {
  repair: { name: 'Patch hull', glyph: 'heart', price: 3, description: 'Restore 32 hull' },
  temper: { name: 'Tune weapon', glyph: 'flame', price: 5, description: '' },
  redraw: { name: 'Refine a relic', glyph: 'prism', price: 5, description: 'Draft another relic' }
};

export const ENEMIES = {
  skitter: { hp: 30, speed: 126, radius: 13, damage: 14, xp: 7, color: '#e6cc91' },
  seer: { hp: 46, speed: 74, radius: 16, damage: 15, xp: 10, color: '#dca6f2' },
  ram: { hp: 73, speed: 85, radius: 17, damage: 20, xp: 12, color: '#ffac87' },
  bloom: { hp: 72, speed: 57, radius: 17, damage: 16, xp: 13, color: '#92e7ae' },
  split: { hp: 85, speed: 68, radius: 20, damage: 18, xp: 15, color: '#f7b883' },
  mite: { hp: 16, speed: 154, radius: 9, damage: 10, xp: 3, color: '#efab82' }
};

export const WAVE_SETS = [
  [
    ['skitter', 'skitter', 'skitter', 'skitter', 'seer'],
    ['skitter', 'seer', 'skitter', 'ram', 'skitter', 'seer', 'skitter', 'skitter', 'skitter'],
    ['ram', 'skitter', 'seer', 'ram', 'skitter', 'skitter', 'skitter', 'seer', 'ram', 'seer']
  ],
  [
    ['bloom', 'seer', 'skitter', 'ram', 'bloom', 'skitter', 'seer'],
    ['ram', 'split', 'seer', 'bloom', 'ram', 'skitter', 'seer', 'skitter', 'skitter'],
    ['split', 'ram', 'bloom', 'seer', 'split', 'skitter', 'bloom', 'ram', 'seer', 'skitter']
  ],
  [
    ['split', 'ram', 'seer', 'split', 'bloom', 'ram', 'skitter', 'seer', 'bloom'],
    ['ram', 'bloom', 'skitter', 'split', 'seer', 'split', 'ram', 'bloom', 'skitter', 'seer', 'ram'],
    ['split', 'ram', 'bloom', 'split', 'seer', 'skitter', 'ram', 'split', 'bloom', 'seer', 'skitter', 'seer']
  ]
];

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const lerp = (a, b, amount) => a + (b - a) * amount;
export const pick = (items, random) => items[Math.floor(random() * items.length)];

export function hashSeed(seed) {
  let value = 2166136261;
  for (const letter of seed) value = Math.imul(value ^ letter.charCodeAt(0), 16777619);
  return value >>> 0;
}

export function rng(seed) {
  let value = typeof seed === 'string' ? hashSeed(seed) : seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let next = Math.imul(value ^ (value >>> 15), value | 1);
    next ^= next + Math.imul(next ^ (next >>> 7), next | 61);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(items, random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function newSeed() {
  return Math.floor(Math.random() * 36 ** 6).toString(36).toUpperCase().padStart(6, '0');
}

export function normalizeSeed(value) {
  const seed = value?.trim().toUpperCase() ?? '';
  return /^[0-9A-Z]{4,12}$/.test(seed) ? seed : '';
}

export function dailySeed(now = new Date()) {
  return 'D' + now.toISOString().slice(0, 10).replaceAll('-', '').slice(2);
}

export function circuit(slots) {
  const counts = { arc: 0, root: 0, ember: 0 };
  const ranks = {};
  const edges = [];
  const active = new Set();
  for (const slot of slots) {
    if (slot) ranks[slot.id] = slot.rank;
  }
  for (const [from, to] of SOCKET_EDGES) {
    const a = slots[from], b = slots[to];
    if (!a || !b) continue;
    const school = RELICS[a.id].school;
    const sameSchool = school === RELICS[b.id].school;
    const link = LINKS.find(link => link.pair.includes(a.id) && link.pair.includes(b.id));
    if (sameSchool) counts[school]++;
    if (link) active.add(link.name);
    if (sameSchool || link) edges.push({ from, to, school: sameSchool ? school : null, fusion: link?.name });
  }
  return { ranks, counts, active, edges };
}

export function suggestSocket(slots, id) {
  let best = -1;
  let bestScore = -1;
  for (let i = 0; i < slots.length; i++) {
    if (slots[i]) continue;
    let score = 0;
    for (const edge of SOCKET_EDGES) {
      if (!edge.includes(i)) continue;
      const neighbor = slots[edge[0] === i ? edge[1] : edge[0]];
      if (neighbor && RELICS[neighbor.id].school === RELICS[id].school) score++;
      if (neighbor && LINKS.some(link => link.pair.includes(id) && link.pair.includes(neighbor.id))) score += 10;
    }
    if (score > bestScore) {
      best = i;
      bestScore = score;
    }
  }
  return best;
}
