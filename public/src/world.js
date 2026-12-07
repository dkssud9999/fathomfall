import {
  WIDTH, HEIGHT, WALL, TAU, WEAPONS, BIOMES, RELICS, SCHOOLS, ROUTES, FORGE, ENEMIES,
  WAVE_SETS, clamp, distance, angleTo, lerp, rng, shuffle, circuit, suggestSocket
} from './catalog.js';
import { roomLayout, coverHit, moveActor, coverWaypoint, spawnPoint } from './rooms.js';

const CENTER = { x: WIDTH / 2, y: HEIGHT / 2 };
const PLAYER_RADIUS = 13;
const DEPTHS = 6;
const BOSS_HP = [1520, 2780, 4570];
const BOSS_PATTERNS = [
  ['charge', 'ring', 'pools', 'call'],
  ['beam', 'spiral', 'sweep', 'pools'],
  ['ring', 'pools', 'sweep', 'spiral', 'call']
];

export class World {
  constructor(notify = () => {}) {
    this.notify = notify;
    this.mode = 'idle';
  }

  start(seed, weaponId, daily = false) {
    this.seed = seed;
    this.weaponId = weaponId;
    this.weapon = WEAPONS[weaponId];
    this.daily = daily;
    this.depth = 0;
    this.count = 0;
    this.kills = 0;
    this.mined = 0;
    this.hullLost = 0;
    this.ore = 0;
    this.level = 1;
    this.charge = 0;
    this.score = 0;
    this.elapsed = 0;
    this.draftCount = 0;
    this.draftTokens = 0;
    this.routeHistory = [];
    this.dashBlocks = 0;
    this.tempers = 0;
    this.relics = Array(6).fill(null);
    this.input = {};
    this.volleys = 0;
    this.hits = 0;
    this.player = {
      ...CENTER, vx: 0, vy: 0, angle: 0, hp: 100, maxHp: 100,
      fire: 0, dash: 0, dashLeft: 0, dashX: 0, dashY: 0, dashBuffer: 0, dashCaught: 0, shield: 0, recoil: 0,
      wisp: 0, stride: 0, hurtFlash: 0, trails: []
    };
    this.refreshBuild();
    this.enterRoom(null);
  }

  enterRoom(routeId) {
    this.mode = 'play';
    this.stage = 'fight';
    this.routeId = routeId;
    this.route = ROUTES[routeId];
    this.zone = Math.floor(this.depth / 2);
    this.biome = BIOMES[this.zone];
    this.isBoss = this.depth % 2 === 1;
    this.roomName = this.biome.rooms[this.depth % 2];
    this.roomSeed = this.seed + '/' + this.depth + '/' + (routeId ?? 'entry');
    const type = this.isBoss ? 'guardian' : this.route?.type ?? 'breach';
    this.objective = {
      type, progress: 0, target: type === 'guardian' ? 1 : 2, exit: type === 'breach' ? { x: CENTER.x, y: 86 } : null
    };
    this.routeHistory.push(type);
    this.random = rng(this.roomSeed);
    this.layoutRandom = rng(this.roomSeed + '/waves');
    this.shotRandom = rng(this.roomSeed + '/shot');
    this.layout = roomLayout(this.roomSeed, this.zone, this.isBoss, type);
    this.pads = type === 'relay' ? this.layout.pads.map(point => ({
      ...spawnPoint(this.layout.cover, point, 32), time: 0, complete: false
    })) : [];
    this.bossKilled = false;
    this.roomTime = 0;
    this.wave = 0;
    this.nextCrew = type === 'crossfire' ? 6.2 : 5.8;
    this.enemies = [];
    this.spawnQueue = [];
    this.shots = [];
    this.hostile = [];
    this.hazards = [];
    this.pickups = [];
    this.particles = [];
    this.arcs = [];
    this.labels = [];
    this.shake = 0;
    this.clearTime = 0;
    this.nextVent = 4.7 + this.zone;
    this.deadBy = '';
    this.hitFlash = 0;
    const p = this.player;
    const y = this.isBoss ? 409 : CENTER.y;
    Object.assign(p, { x: CENTER.x, y, vx: 0, vy: 0, dash: 0, dashLeft: 0, dashBuffer: 0, shield: .6, fire: 0,
      trails: [], lantern: { x: CENTER.x, y }, forkReady: false });
    if (this.route?.health) this.heal(this.route.health);

    const oreRandom = rng(this.roomSeed + '/ore');
    const fuses = type === 'breach' ? this.layout.fusePoints.map(point => ({ ...point, fuse: true })) : [];
    const orePoints = shuffle(this.layout.ore, oreRandom).filter(point => fuses.every(fuse => distance(point, fuse) > 72));
    const count = this.isBoss ? 2 : type === 'breach' ? 3 : 4;
    this.veins = [...fuses, ...orePoints.slice(0, count)].map(({ x, y, fuse }) => ({
      ...spawnPoint(this.layout.cover, { x: x + (oreRandom() - .5) * 19, y: y + (oreRandom() - .5) * 19 }, 19),
      hp: (fuse ? 42 : 24) + this.zone * 7, radius: 17, flash: 0, seed: oreRandom(), dead: false, fuse: Boolean(fuse)
    }));
    if (this.isBoss) {
      this.spawnQueue.push({ kind: 'boss', x: CENTER.x, y: 158, at: 1.05 });
      this.banner = { title: 'guardian', detail: 'guardian', life: 2.8, max: 2.8, kind: 'boss' };
    } else {
      this.prepareWave();
      this.banner = { title: 'room', detail: 'biome', life: 2.45, max: 2.45 };
    }
    this.notify('room');
  }

  prepareWave() {
    const { type } = this.objective;
    const landing = this.roomTime + (this.wave ? .72 : .67);
    const side = this.layoutRandom() < .5 ? -1 : 1;
    const yShift = (this.layoutRandom() - .5) * 50;
    const crew = WAVE_SETS[this.zone];
    const kinds = type === 'crossfire' ? crew[this.wave + 1] :
      this.wave === 0 ? crew[0].slice(0, this.depth === 0 ? 5 : 7) :
        this.zone === 0 ? ['ram', 'skitter', 'seer'] : ['ram', this.zone === 1 ? 'seer' : 'split', 'bloom'];
    const p = this.player;
    const pointFor = (kind, i) => {
      const support = kind === 'seer' || kind === 'bloom';
      const flank = i % 2 === 0 ? side : -side;
      const x = CENTER.x + flank * (support ? 363 : 210 + this.layoutRandom() * 101);
      const y = CENTER.y + yShift + (i % 4 < 2 ? -116 : 114) + (this.layoutRandom() - .5) * 84;
      return spawnPoint(this.layout.cover, { x, y }, ENEMIES[kind].radius + 9, p, this.wave ? 151 : 174);
    };
    for (const [i, kind] of kinds.entries()) {
      this.spawnQueue.push({ kind, ...pointFor(kind, i), at: landing + Math.floor(i / 2) * .31 + i % 2 * .08, summoned: this.wave > 2 });
    }
    this.spawnQueue.sort((a, b) => a.at - b.at);
    if (this.wave) this.notify('wave');
  }

  spawn(kind, x, y, protection = .18, summoned = false) {
    const boss = kind === 'boss';
    const type = ENEMIES[kind];
    const hp = boss ? BOSS_HP[this.zone] : Math.round(type.hp * (1 + this.zone * .31));
    const radius = boss ? 39 + this.zone * 3 : type.radius;
    const point = spawnPoint(this.layout.cover, { x, y }, radius + 3);
    this.enemies.push({
      id: ++this.count, kind, ...point, hp, maxHp: hp, radius, summoned,
      speed: boss ? 44 + this.zone * 8 : type.speed * (1 + this.zone * .07),
      color: boss ? this.biome.accent : type.color, hit: 0, spawn: protection,
      cooldown: boss ? .65 : 1.05 + this.random() * 1.1,
      angle: 0, phase: this.random() * TAU, age: 0, wind: 0, rush: 0, burn: 0,
      attackIndex: 0, charged: false, dead: false, exposed: 0, shoveX: 0, shoveY: 0, calls: 0
    });
  }

  refreshBuild(healAddedHull = false) {
    this.build = circuit(this.relics);
    const p = this.player, rank = this.build.ranks;
    const prior = p.maxHp;
    p.maxHp = 100 + 20 * (rank.hull ?? 0);
    p.hp = Math.min(p.maxHp, p.hp + (healAddedHull ? Math.max(0, p.maxHp - prior) : 0));
    this.stats = {
      interval: this.weapon.interval * (this.tempers && this.weaponId === 'aftercoil' ? .75 : 1) /
        (1 + .18 * (rank.tempo ?? 0) + .08 * this.build.counts.arc),
      damage: this.weapon.damage * (1 + .2 * (rank.cinder ?? 0) + .10 * this.build.counts.ember),
      dash: Math.max(.58, 1.38 - .24 * (rank.slip ?? 0) - .14 * this.build.counts.root),
      pickup: 95 + (rank.magnet ?? 0) * 55
    };
  }

  get chargeTarget() {
    return Math.round(22 + this.level * 9 + this.level ** 1.55 * 2.8);
  }

  offerRelics() {
    const rank = this.build.ranks;
    const random = rng(this.seed + '/relic/' + this.draftCount++);
    const pool = Object.keys(RELICS).filter(id => (rank[id] ?? 0) < 3);
    const synergies = shuffle(pool.filter(id => !rank[id] && this.relics.some(slot => slot && RELICS[slot.id].school === RELICS[id].school)), random);
    const owned = shuffle(pool.filter(id => rank[id]), random);
    const all = shuffle(pool, random);
    const sides = this.relics.every(Boolean) ? [...owned.slice(0, 2), ...all] : [...synergies.slice(0, 1), ...all];
    this.offers = this.draftCount === 1 ? ['flash', 'prism', 'wisp'] : [...new Set(sides)].slice(0, 3);
    this.returnFromDraft = 'camp';
    this.mode = 'draft';
    this.notify('draft');
  }

  openDraft() {
    if (this.mode !== 'camp' || !this.draftTokens) return;
    this.draftTokens--;
    this.offerRelics();
  }

  earnDrafts() {
    let changed = false;
    while (this.charge >= this.chargeTarget) {
      this.charge -= this.chargeTarget;
      this.level++;
      this.draftTokens++;
      changed = true;
    }
    if (changed) this.notify('charge');
  }

  chooseRelic(id, slotIndex) {
    if (this.mode !== 'draft' || !this.offers.includes(id)) return false;
    const ownedAt = this.relics.findIndex(slot => slot?.id === id);
    if (ownedAt !== -1) this.relics[ownedAt].rank++;
    else {
      const index = slotIndex ?? suggestSocket(this.relics, id);
      if (!Number.isInteger(index) || index < 0 || index >= this.relics.length) return false;
      this.relics[index] = { id, rank: 1 };
    }
    this.refreshBuild(true);
    this.mode = this.returnFromDraft;
    this.notify('relic', id);
    return true;
  }

  moveRelic(from, to) {
    if (![from, to].every(index => Number.isInteger(index) && index >= 0 && index < this.relics.length)) return;
    [this.relics[to], this.relics[from]] = [this.relics[from], this.relics[to]];
    this.refreshBuild();
    this.notify('moveRelic');
  }

  openCamp() {
    if (this.stage !== 'clear' || this.mode !== 'play' || this.depth >= DEPTHS - 1) return;
    for (const pickup of this.pickups) this.collect(pickup, false);
    this.pickups.length = 0;
    this.earnDrafts();
    if (this.depth === 0) this.draftTokens = Math.max(this.draftTokens, 1);
    const random = rng(this.seed + '/fork/' + this.depth);
    this.routes = this.depth % 2 === 0 ? ['guardian'] : shuffle(Object.keys(ROUTES), random).slice(0, 2);
    this.bought = new Set();
    this.mode = 'camp';
    this.notify('camp');
  }

  forge(id) {
    const item = FORGE[id];
    if (this.mode !== 'camp' || !item || this.bought.size || this.ore < item.price) return;
    if (id === 'temper' && this.tempers) return;
    if (id === 'repair' && this.player.hp >= this.player.maxHp) return;
    this.bought.add(id);
    this.ore -= item.price;
    if (id === 'repair') this.heal(32);
    if (id === 'temper') {
      this.tempers++;
      this.refreshBuild();
    }
    this.notify('forge');
    if (id === 'redraw') this.offerRelics();
  }

  descend(route) {
    if (this.mode !== 'camp' || !this.routes.includes(route)) return;
    this.depth++;
    this.enterRoom(route);
  }

  heal(amount) {
    const restored = Math.min(amount, this.player.maxHp - this.player.hp);
    this.player.hp += restored;
    if (restored > 0) this.label(this.player.x, this.player.y - 22, '+' + Math.ceil(restored), '#bdf8bd');
  }

  hurt(amount, source) {
    const p = this.player;
    if (p.shield > 0) return;
    p.hp = Math.max(0, p.hp - amount);
    this.hullLost += amount;
    p.shield = .86;
    this.shake = Math.max(this.shake, 5.5);
    this.hitFlash = .19;
    p.hurtFlash = .23;
    this.sparks(p.x, p.y, '#ffab91', 18, 140, 4);
    this.label(p.x, p.y - 22, '−' + amount, '#ffb398');
    this.notify('hurt');
    if (p.hp === 0) {
      this.deadBy = source;
      this.finish(false);
    }
  }

  finish(won) {
    if (this.mode === 'result') return;
    if (won) this.score += 1000 + Math.ceil(this.player.hp * 3);
    this.won = won;
    this.mode = 'result';
    this.notify('finish');
  }

  label(x, y, text, color, duration = .68) {
    this.labels.push({ x, y, text, color, life: duration, max: duration });
  }

  sparks(x, y, color, number, speed, size = 3, direction = null) {
    for (let i = 0; i < number && this.particles.length < 480; i++) {
      const angle = direction === null ? Math.random() * TAU : direction + (Math.random() - .5) * 1.9;
      const power = speed * (.16 + Math.random() * .84);
      const life = .16 + Math.random() * .42;
      this.particles.push({ x, y, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power,
        life, max: life, color, size: Math.round(1 + Math.random() * size) });
    }
  }

  blast(x, y, radius, color, kind = 'ring') {
    this.arcs.push({ x, y, radius, color, kind, life: .29, max: .29 });
  }

  setInput(input) {
    this.input = input;
  }

  step(dt) {
    if (this.mode !== 'play') return;
    this.shake = Math.max(0, this.shake - dt * 19);
    this.hitFlash = Math.max(0, (this.hitFlash ?? 0) - dt);
    if (this.banner) this.banner.life -= dt;

    if (this.stage === 'clear') {
      this.clearTime += dt;
      this.updateVisuals(dt);
      if (this.depth === DEPTHS - 1 && this.clearTime > 1.2) this.finish(true);
      else if (this.clearTime > .82) this.openCamp();
      return;
    }

    this.roomTime += dt;
    this.elapsed += dt;
    this.updatePlayer(dt);
    this.updateShots(dt);
    if (this.mode === 'result') return;
    this.updatePickups(dt);
    this.updateVisuals(dt);
    this.updateEnemies(dt);
    if (this.mode === 'result') return;
    this.updateVents();
    this.updateHazards(dt);
    if (this.mode === 'result') return;
    this.earnDrafts();
    this.updateEncounter(dt);
  }

  updatePlayer(dt) {
    const p = this.player;
    const i = this.input;
    p.shield = Math.max(0, p.shield - dt);
    p.hurtFlash = Math.max(0, p.hurtFlash - dt);
    p.dash = Math.max(0, p.dash - dt);
    p.dashBuffer = i.dash ? .135 : Math.max(0, p.dashBuffer - dt);
    p.recoil = Math.max(0, p.recoil - dt * 6.5);
    p.fire = Math.max(-dt, p.fire - dt);
    p.wisp = Math.max(0, p.wisp - dt);
    const ix = i.x || 0, iy = i.y || 0;
    const inputLength = Math.hypot(ix, iy);
    const dx = ix / Math.max(1, inputLength), dy = iy / Math.max(1, inputLength);
    const target = i.auto && !i.fire ? this.target(p, true) : i.aim;
    if (target && distance(p, target) > 6) p.angle = angleTo(p, target);
    else if (inputLength > .1) p.angle = Math.atan2(dy, dx);

    if (p.dashBuffer > 0 && p.dash === 0) {
      const angle = inputLength > .1 ? Math.atan2(dy, dx) : p.angle;
      p.dash = this.stats.dash;
      p.dashBuffer = 0;
      p.dashLeft = .155;
      p.shield = Math.max(p.shield, .204);
      p.dashX = Math.cos(angle) * 750;
      p.dashY = Math.sin(angle) * 750;
      p.dashCaught = 0;
      this.notify('dash');
    }
    const dashed = p.dashLeft > 0;
    for (const trail of p.trails) trail.life -= dt;
    p.trails = p.trails.filter(trail => trail.life > 0);
    if (dashed) {
      p.dashLeft = Math.max(0, p.dashLeft - dt);
      p.vx = p.dashX;
      p.vy = p.dashY;
      if (!p.trails.length || distance(p, p.trails.at(-1)) > 15) {
        p.trails.push({ x: p.x, y: p.y, left: p.dashX < 0, life: .135 });
      }
    } else {
      const easing = 1 - Math.exp(-dt * (inputLength > .1 ? 26 : 33));
      p.vx = lerp(p.vx, dx * 250, easing);
      p.vy = lerp(p.vy, dy * 250, easing);
    }
    const x = p.x, y = p.y;
    moveActor(p, p.vx * dt, p.vy * dt, PLAYER_RADIUS, this.layout.cover);
    p.stride += Math.hypot(p.x - x, p.y - y) / 44;
    if (dashed && p.dashLeft === 0) this.landDash();
    const cache = this.layout.cache;
    if (cache && !cache.open && distance(cache, p) < 29 && !coverHit(this.layout.cover, p, cache)) {
      cache.open = true;
      this.ore += cache.amount;
      this.score += 85;
      this.sparks(cache.x, cache.y, '#f5b16d', 19, 115, 4);
      this.label(cache.x, cache.y - 14, '+' + cache.amount, '#ffcd83');
      this.notify('cache');
    }
    if ((i.fire || (i.auto && target && !coverHit(this.layout.cover, p, target))) && p.fire <= 0) this.fireWeapon();
    if (this.build.ranks.wisp && p.wisp === 0) this.fireWisp();
  }

  landDash() {
    const p = this.player;
    if (this.weaponId === 'flarebell') p.fire = 0;
    if (this.build.active.has('Voltstep')) p.forkReady = true;
    if (this.build.ranks.wisp) {
      p.lantern = { x: p.x, y: p.y };
      if (this.build.active.has('Wild Hunt')) this.fireWisp(true);
    }
    const rank = this.build.ranks.flash;
    if (!rank) return;
    const radius = 72 + rank * 15 + Math.min(p.dashCaught, 3) * 8;
    this.blast(p.x, p.y, radius, '#ffc780', 'fracture');
    this.hostile = this.hostile.filter(shot => distance(shot, p) > radius);
    for (const enemy of this.enemies) {
      if (distance(p, enemy) < radius + enemy.radius) this.damage(enemy, 18 + rank * 13 + Math.min(p.dashCaught, 3) * 16);
    }
    if (this.build.active.has('Breaker')) {
      for (const vein of this.veins) {
        if (!vein.dead && distance(p, vein) < radius) this.mine(vein);
      }
    }
    this.notify(p.dashCaught ? 'dashBurst' : 'fracture');
  }

  target(source, includeOre = false) {
    let target = null, nearest = Infinity, blocked = null, blockedDistance = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.dead || enemy.spawn > 0) continue;
      const gap = distance(source, enemy);
      if (coverHit(this.layout.cover, source, enemy, 2)) {
        if (gap < blockedDistance) {
          blocked = enemy;
          blockedDistance = gap;
        }
        continue;
      }
      if (gap >= nearest) continue;
      target = enemy;
      nearest = gap;
    }
    if (!target && includeOre) {
      for (const vein of this.veins) {
        if (vein.dead || coverHit(this.layout.cover, source, vein, 2)) continue;
        const gap = distance(source, vein);
        if (gap >= nearest) continue;
        target = vein;
        nearest = gap;
      }
    }
    return target ?? (includeOre ? blocked : null);
  }

  shot(x, y, angle, damage, { speed, size, pierce = 0, color, kind, life = 1.3 }) {
    this.shots.push({
      x, y, px: x, py: y, angle, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      damage, size, pierce, color, kind, life, struck: new Set()
    });
  }

  fireWeapon() {
    const p = this.player, w = this.weapon, rank = this.build.ranks;
    const angle = p.angle;
    const origin = { x: p.x, y: p.y - 2 };
    const muzzle = { x: origin.x + Math.cos(angle) * 10, y: origin.y + Math.sin(angle) * 10 };
    const wall = coverHit(this.layout.cover, origin, muzzle, 2);
    const clearance = wall ? Math.max(0, wall.time - .08) : 1;
    const x = lerp(origin.x, muzzle.x, clearance), y = lerp(origin.y, muzzle.y, clearance);
    p.fire += this.stats.interval;
    p.recoil = this.weaponId === 'spindle' ? .56 : 1;
    this.volleys++;
    const pellets = w.pellets + (this.tempers && this.weaponId === 'flarebell' ? 2 : 0);
    const tunedPierce = this.tempers && this.weaponId === 'spindle' && this.volleys % 3 === 0 ? 1 : 0;
    for (let i = 0; i < pellets; i++) {
      const fan = pellets > 1 ? (i / (pellets - 1) - .5) * w.spread : (this.shotRandom() - .5) * w.spread;
      this.shot(x, y, angle + fan, this.stats.damage, {
        speed: w.speed, size: w.size, pierce: w.pierce + tunedPierce + (rank.prism ?? 0),
        color: w.color, kind: this.weaponId, life: this.weaponId === 'flarebell' ? .64 : 1.4
      });
    }
    if (rank.split) {
      for (const side of [-1, 1]) {
        this.shot(x, y, angle + side * .23, this.stats.damage * (.29 + rank.split * .15),
          { speed: w.speed * .9, size: 3, pierce: rank.prism ?? 0, color: SCHOOLS.arc.color });
      }
    }
    if (rank.echo && this.volleys % 3 === 0) {
      this.shot(x, y, angle, this.stats.damage * (.34 + rank.echo * .21),
        { speed: w.speed * .66, size: 6, pierce: 1 + (rank.prism ?? 0), color: SCHOOLS.arc.color });
    }
    this.sparks(x, y, w.color, this.weaponId === 'spindle' ? 3 : 9, 114, 3, angle);
    this.shake = Math.max(this.shake, this.weaponId === 'spindle' ? .65 : 2.2);
    this.notify('shot');
  }

  fireWisp(burst = false) {
    const p = this.player;
    const { x, y } = p.lantern;
    const target = this.target(p.lantern);
    if (!target || distance(p.lantern, target) > 238) return;
    p.wisp = 1.04 / (1 + .38 * (this.build.ranks.wisp ?? 0));
    const directions = burst ? [-.18, 0, .18] : [0];
    for (const offset of directions) {
      this.shot(x, y, angleTo({ x, y }, target) + offset, this.stats.damage * .8 + 7,
        { speed: 600, size: 4, color: '#c6ffac', kind: 'wisp' });
    }
  }

  updateShots(dt) {
    for (const shot of this.shots) {
      shot.life -= dt;
      if (shot.life <= 0) continue;
      shot.px = shot.x;
      shot.py = shot.y;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      if (shot.x < WALL || shot.y < WALL || shot.x > WIDTH - WALL || shot.y > HEIGHT - WALL) {
        shot.life = 0;
        this.sparks(shot.x, shot.y, shot.color, 2, 44, 2);
        continue;
      }
      if (this.hitRock(shot)) continue;
      for (const enemy of this.enemies) {
        if (enemy.dead || enemy.spawn > 0 || shot.struck.has(enemy.id)
          || distance(shot, enemy) > shot.size + enemy.radius) continue;
        shot.struck.add(enemy.id);
        enemy.shoveX = Math.cos(shot.angle) * (shot.kind === 'aftercoil' ? 102 : 55);
        enemy.shoveY = Math.sin(shot.angle) * (shot.kind === 'aftercoil' ? 102 : 55);
        this.hitEnemy(enemy, shot.damage);
        this.notify(enemy.kind === 'boss' ? 'armorHit' : 'hit');
        this.sparks(shot.x, shot.y, shot.color, 5, 110, 3, shot.angle);
        if (shot.pierce-- === 0) {
          shot.life = 0;
          break;
        }
      }
      if (shot.life <= 0) continue;
      for (const vein of this.veins) {
        if (vein.dead || distance(shot, vein) > shot.size + vein.radius) continue;
        vein.hp -= shot.damage;
        vein.flash = .12;
        this.sparks(shot.x, shot.y, this.biome.ore, 5, 105, 4);
        if (vein.hp <= 0) this.mine(vein);
        shot.life = 0;
        break;
      }
    }
    this.shots = this.shots.filter(shot => shot.life > 0);
    const p = this.player;
    for (const shot of this.hostile) {
      shot.life -= dt;
      shot.px = shot.x;
      shot.py = shot.y;
      shot.x += shot.vx * dt;
      shot.y += shot.vy * dt;
      if (shot.x < WALL - 6 || shot.y < WALL - 6 || shot.x > WIDTH - WALL + 6 || shot.y > HEIGHT - WALL + 6) shot.life = 0;
      if (shot.life > 0 && this.hitRock(shot)) continue;
      if (shot.life > 0 && distance(shot, p) < PLAYER_RADIUS + shot.size - 2) {
        if (p.shield <= 0 || p.dashLeft > 0) {
          shot.life = 0;
          if (p.dashLeft > 0) {
            p.dashCaught++;
            this.dashBlocks++;
            this.sparks(shot.x, shot.y, '#d4fccc', 5, 110, 2);
            this.notify('dashCatch');
          } else this.hurt(shot.damage, shot.source);
        }
      }
    }
    this.hostile = this.hostile.filter(shot => shot.life > 0);
    for (const vein of this.veins) vein.flash = Math.max(0, vein.flash - dt);
  }

  hitRock(shot) {
    const impact = coverHit(this.layout.cover, { x: shot.px, y: shot.py }, shot, shot.size * .45);
    if (!impact) return false;
    this.sparks(lerp(shot.px, shot.x, impact.time), lerp(shot.py, shot.y, impact.time), '#dcaf78', 4, 75, 3);
    shot.life = 0;
    return true;
  }

  hitEnemy(enemy, amount) {
    const ranks = this.build.ranks;
    if (ranks.fault && enemy.hp < enemy.maxHp * .4) amount *= 1 + .3 * ranks.fault;
    if (ranks.burn) enemy.burn = 2;
    this.damage(enemy, amount, true);
    this.hits++;
    if (ranks.fork && (this.hits % 4 === 0 || this.player.forkReady)) {
      this.player.forkReady = false;
      const used = new Set([enemy.id]);
      let from = enemy;
      let remaining = this.build.active.has('Storm Choir') ? 2 : 1;
      while (remaining-- > 0) {
        const near = this.enemies.filter(other => !other.dead && other.spawn <= 0 && !used.has(other.id) && distance(from, other) < 176)
          .sort((a, b) => distance(a, from) - distance(b, from))[0];
        if (!near) break;
        this.arcs.push({ kind: 'bolt', x: from.x, y: from.y, tx: near.x, ty: near.y, life: .19, max: .19, color: '#e0ceff' });
        this.damage(near, 11 + ranks.fork * 12);
        from = near;
        used.add(near.id);
      }
    }
  }

  damage(enemy, amount, direct = false) {
    if (enemy.dead || enemy.spawn > 0) return;
    enemy.hp -= enemy.exposed > 0 ? amount * 1.36 : amount;
    enemy.hit = .095;
    if (direct && this.weaponId === 'aftercoil' && enemy.kind !== 'boss') {
      this.label(enemy.x, enemy.y - enemy.radius - 6, Math.round(amount), this.weapon.color, .45);
    }
    if (enemy.hp > 0) return;
    enemy.dead = true;
    const boss = enemy.kind === 'boss';
    if (boss) this.bossKilled = true;
    if (!enemy.summoned) {
      this.kills++;
      this.score += boss ? 725 + 375 * this.zone : 40 + (ENEMIES[enemy.kind]?.xp ?? 2) * 5;
    }
    this.sparks(enemy.x, enemy.y, enemy.color, boss ? 48 : 9, boss ? 184 : 101, boss ? 6 : 3);
    if (boss) this.blast(enemy.x, enemy.y, 120, enemy.color, 'fracture');
    this.shake = Math.max(this.shake, boss ? 9 : 1.4);
    this.notify(boss ? 'bossDown' : 'kill');
    const xp = boss ? 51 + this.zone * 14 : ENEMIES[enemy.kind].xp;
    if (!enemy.summoned) {
      this.drop(enemy.x, enemy.y, 'charge', Math.ceil(xp * (this.route?.yield ?? 1)));
      if (boss || this.kills % 7 === 0) this.drop(enemy.x + 10, enemy.y - 7, 'ore', boss ? 4 : 1);
      if (!boss && this.kills % 16 === 0) this.drop(enemy.x - 8, enemy.y + 7, 'hull', 12);
    }
    if (enemy.kind === 'split') {
      this.spawn('mite', enemy.x - 11, enemy.y - 7, .26);
      this.spawn('mite', enemy.x + 11, enemy.y + 7, .26);
    }
    const rank = this.build.ranks;
    if (rank.leech && !enemy.summoned && this.kills % 5 === 0) this.heal(4 * rank.leech);
    if (rank.shatter) {
      const radius = 41 + rank.shatter * 15;
      this.blast(enemy.x, enemy.y, radius, '#ffc084');
      for (const other of this.enemies) {
        if (other.dead || distance(other, enemy) > radius + other.radius) continue;
        if (this.build.active.has('Chainfire')) other.burn = 2;
        this.damage(other, 13 + rank.shatter * 8);
      }
    }
  }

  mine(vein) {
    if (vein.dead || this.stage !== 'fight') return;
    vein.dead = true;
    this.mined++;
    this.score += 45;
    const radius = vein.fuse ? 116 : 87;
    const ore = this.objective.type === 'breach' && this.depth !== 0 ? 3 : 2;
    this.sparks(vein.x, vein.y, this.biome.ore, 17, 130, 5);
    this.blast(vein.x, vein.y, radius, '#ffd08a', 'fracture');
    this.hostile = this.hostile.filter(shot => distance(shot, vein) > radius);
    for (const enemy of this.enemies) {
      if (distance(enemy, vein) < radius && !coverHit(this.layout.cover, vein, enemy)) this.damage(enemy, vein.fuse ? 55 : 39);
    }
    this.drop(vein.x, vein.y, 'ore', ore);
    if (vein.fuse) this.drop(vein.x + 13, vein.y, 'fuse', 1);
    this.notify(vein.fuse ? 'seam' : 'mine');
  }

  drop(x, y, kind, amount) {
    this.pickups.push({ x, y, kind, amount, age: 0, speed: 0, pulled: false });
  }

  collect(pickup, sound = true) {
    if (pickup.kind === 'charge') this.charge += pickup.amount;
    if (pickup.kind === 'ore') this.ore += pickup.amount;
    if (pickup.kind === 'hull') this.heal(pickup.amount);
    if (pickup.kind === 'fuse') {
      this.objective.progress += pickup.amount;
      this.notify(this.objective.progress === this.objective.target ? 'exitOpen' : 'fuse');
    } else if (sound && pickup.kind !== 'charge') this.notify(pickup.kind === 'ore' ? 'orePickup' : 'pickup');
  }

  updatePickups(dt) {
    const p = this.player;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const item = this.pickups[i];
      item.age += dt;
      const gap = distance(item, p);
      if (gap < 18 && item.age > .09) {
        this.collect(item);
        this.pickups.splice(i, 1);
        continue;
      }
      const reach = item.kind === 'fuse' ? 64 : this.stats.pickup;
      if (gap < reach && item.age > .12) item.pulled = true;
      if (!item.pulled || gap < .001) continue;
      item.speed += dt * (850 + 165 * (this.build.ranks.magnet ?? 0));
      const movement = Math.min(gap, item.speed * dt);
      item.x += (p.x - item.x) / gap * movement;
      item.y += (p.y - item.y) / gap * movement;
    }
  }

  updateVisuals(dt) {
    for (const item of this.particles) {
      item.life -= dt;
      item.x += item.vx * dt;
      item.y += item.vy * dt;
      item.vx *= 1 - dt * 3.1;
      item.vy *= 1 - dt * 3.1;
    }
    for (const item of this.labels) {
      item.life -= dt;
      item.y -= dt * 33;
    }
    for (const item of this.arcs) item.life -= dt;
    this.particles = this.particles.filter(item => item.life > 0);
    this.labels = this.labels.filter(item => item.life > 0);
    this.arcs = this.arcs.filter(item => item.life > 0);
  }

  updateEncounter(dt) {
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.roomTime) {
      const next = this.spawnQueue.shift();
      this.spawn(next.kind, next.x, next.y, .18, next.summoned);
    }
    const o = this.objective, player = this.player;
    const reached = o.progress >= o.target;
    const atExit = !o.exit || distance(o.exit, player) < 38;
    if (o.type === 'relay') {
      for (const pad of this.pads) {
        if (pad.complete || distance(pad, player) > 51) continue;
        pad.time = Math.min(2.4, pad.time + dt);
        if (pad.time >= 2.4) {
          pad.complete = true;
          o.progress++;
          this.blast(pad.x, pad.y, 86, '#88e8d7', 'fracture');
          this.hostile = this.hostile.filter(shot => distance(shot, pad) > 86);
          this.notify('relay');
        }
      }
    }

    const empty = this.spawnQueue.length === 0 && this.enemies.length === 0;
    if (o.type === 'crossfire') {
      o.progress = this.wave;
      if (this.wave === 0 && (empty || this.roomTime > this.nextCrew)) {
        this.wave++;
        this.prepareWave();
      } else if (this.wave === 1 && empty) o.progress = 2;
    } else if (o.type === 'guardian') {
      if (this.bossKilled) o.progress = 1;
    } else if ((!reached || !atExit) && this.roomTime > this.nextCrew && this.enemies.length + this.spawnQueue.length < 8) {
      this.wave++;
      this.nextCrew = this.roomTime + (this.zone === 0 ? 5.4 : 4.7);
      this.prepareWave();
    }
    if (o.progress >= o.target && atExit) this.clearRoom();
  }

  clearRoom() {
    this.stage = 'clear';
    this.clearTime = 0;
    this.hostile.length = 0;
    this.shots.length = 0;
    this.hazards.length = 0;
    this.spawnQueue.length = 0;
    this.enemies.length = 0;
    for (const pickup of this.pickups) this.collect(pickup, false);
    this.pickups.length = 0;
    this.earnDrafts();
    this.score += 350 + this.depth * 95;
    this.heal(this.isBoss ? 14 : 7);
    const title = this.depth === DEPTHS - 1 ? 'cavernQuiet' : this.isBoss ? 'guardianDown' : 'chamberClear';
    this.banner = { title, detail: '', life: 1, max: 1 };
    this.notify('clear');
  }

  updateEnemies(dt) {
    const p = this.player;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const boss = enemy.kind === 'boss';
      enemy.age += dt;
      enemy.hit = Math.max(0, enemy.hit - dt);
      enemy.exposed = Math.max(0, enemy.exposed - dt);
      enemy.spawn = Math.max(0, enemy.spawn - dt);
      if (enemy.spawn > 0) continue;
      if (enemy.burn > 0) {
        enemy.burn = Math.max(0, enemy.burn - dt);
        enemy.hp -= (4 + 6 * (this.build.ranks.burn ?? 1)) * dt;
        if (enemy.hp <= 0) {
          this.damage(enemy, 0);
          continue;
        }
      }
      const gap = distance(enemy, p);
      const aim = angleTo(enemy, p);
      enemy.angle = aim;
      let travel = aim, speed = enemy.speed;
      if (boss) {
        travel = angleTo(enemy, {
          x: CENTER.x + Math.cos(enemy.age * (.55 + this.zone * .12)) * (135 + this.zone * 30),
          y: CENTER.y - 59 + Math.sin(enemy.age * .91) * 102
        });
        speed *= enemy.wind > 0 ? enemy.attack === 'beam' ? 0 : .26 : 1;
        if (enemy.rush > 0) {
          enemy.rush -= dt;
          travel = enemy.lock;
          speed = 395 + (enemy.charged ? 55 : 0);
        } else this.updateBoss(enemy, dt);
      } else if (enemy.kind === 'ram') {
        if (enemy.rush > 0) {
          enemy.rush -= dt;
          travel = enemy.lock;
          speed = 392 + 45 * this.zone;
        } else if (enemy.wind > 0) {
          enemy.wind -= dt;
          if (enemy.wind > .24) enemy.lock = aim;
          travel = aim + Math.PI;
          speed = 25;
          if (enemy.wind <= 0) {
            enemy.rush = .36;
            this.sparks(enemy.x, enemy.y, '#ffc190', 6, 90);
          }
        } else {
          enemy.cooldown -= dt;
          if (gap < 270 && enemy.cooldown <= 0 && !coverHit(this.layout.cover, enemy, p)) {
            enemy.cooldown = 2.28;
            enemy.wind = .61;
            enemy.lock = aim;
          }
        }
      } else if (enemy.kind === 'seer' || enemy.kind === 'bloom') {
        const orbit = Math.sin(enemy.age * .8 + enemy.phase) > 0 ? 1 : -1;
        const desired = enemy.kind === 'seer' ? 220 : 172;
        travel = aim + (gap < desired - 24 ? Math.PI * .86 : gap < desired + 34 ? Math.PI / 2 : .21) * orbit;
        if (coverHit(this.layout.cover, enemy, p, 2) && enemy.wind <= 0) travel = aim;
        else this.updateCaster(enemy, dt, aim);
      } else {
        travel += Math.sin(enemy.age * (enemy.kind === 'mite' ? 7.5 : 2.9) + enemy.phase) * .26;
        if (enemy.kind === 'skitter') speed *= 1 + Math.sin(enemy.age * 6 + enemy.phase) * .13;
      }

      let pushX = 0, pushY = 0;
      for (const other of this.enemies) {
        if (other === enemy || other.dead || other.spawn > 0) continue;
        const separation = distance(other, enemy);
        const room = enemy.radius + other.radius + 1;
        if (separation > .1 && separation < room) {
          const push = ((room - separation) / room) * 95;
          pushX += (enemy.x - other.x) / separation * push;
          pushY += (enemy.y - other.y) / separation * push;
        }
      }
      const forward = { x: enemy.x + Math.cos(travel) * 91, y: enemy.y + Math.sin(travel) * 91 };
      const destination = boss ? CENTER : p;
      if (enemy.rush <= 0 && (coverHit(this.layout.cover, enemy, forward, enemy.radius) ||
          coverHit(this.layout.cover, enemy, destination, enemy.radius))) {
        if (!enemy.waypoint || enemy.replanAt < this.roomTime || distance(enemy, enemy.waypoint) < 5) {
          enemy.waypoint = coverWaypoint(this.layout.cover, enemy, destination, enemy.radius);
          enemy.replanAt = this.roomTime + .2;
        }
        travel = angleTo(enemy, enemy.waypoint);
      } else enemy.waypoint = null;
      const resist = boss || enemy.rush > 0 ? .18 : 1;
      const oldX = enemy.x, oldY = enemy.y;
      moveActor(enemy, (Math.cos(travel) * speed + pushX + enemy.shoveX * resist) * dt,
        (Math.sin(travel) * speed + pushY + enemy.shoveY * resist) * dt, enemy.radius, this.layout.cover);
      if (boss && enemy.rush > 0 && Math.hypot(enemy.x - oldX, enemy.y - oldY) < speed * dt * .35) {
        enemy.rush = 0;
        enemy.exposed = 1.24;
        enemy.cooldown = 1.34;
        this.sparks(enemy.x, enemy.y, '#ffde9f', 23, 155, 4);
        this.notify('stagger');
      }
      enemy.shoveX *= Math.exp(-dt * 14);
      enemy.shoveY *= Math.exp(-dt * 14);
      if (distance(enemy, p) < enemy.radius + PLAYER_RADIUS - 4) {
        const source = boss ? 'boss' : enemy.kind;
        this.hurt(boss ? 26 : ENEMIES[enemy.kind].damage, source);
        if (this.mode === 'result') break;
      }
    }
    this.enemies = this.enemies.filter(enemy => !enemy.dead);
  }

  hostileShot(x, y, angle, speed, options = {}) {
    if (this.hostile.length >= 265) return;
    this.hostile.push({
      x, y, px: x, py: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      size: options.size ?? 7, damage: options.damage ?? 12, color: options.color ?? '#ffab8d',
      source: options.source ?? 'shot', life: 5.5
    });
  }

  updateCaster(enemy, dt, aim) {
    if (enemy.wind > 0) {
      enemy.wind -= dt;
      if (enemy.wind <= 0) {
        if (enemy.kind === 'seer') {
          const shots = this.zone > 0 ? [-.105, .105] : [0];
          for (const offset of shots) this.hostileShot(enemy.x, enemy.y, enemy.lock + offset, 234 + this.zone * 21,
            { source: 'seerShot', color: '#f9a7d7' });
        } else {
          const rays = 5 + this.zone;
          for (let i = 0; i < rays; i++) {
            this.hostileShot(enemy.x, enemy.y, aim + i * TAU / rays, 160 + this.zone * 16,
              { source: 'bloomShot', color: '#ffb588', size: 6 });
          }
        }
        this.sparks(enemy.x, enemy.y, '#ffbc9d', 4, 80);
      }
      return;
    }
    enemy.cooldown -= dt;
    if (enemy.cooldown > 0) return;
    enemy.wind = enemy.kind === 'seer' ? .58 : .61;
    enemy.lock = aim;
    enemy.cooldown = enemy.kind === 'seer' ? 1.85 + this.random() * .7 : 2.15;
  }

  updateBoss(enemy, dt) {
    const phase = enemy.hp > enemy.maxHp * .5 ? 1 : 2;
    if (phase === 2 && !enemy.charged) {
      enemy.charged = true;
      enemy.attack = this.zone === 1 ? 'spiral' : 'ring';
      enemy.lock = angleTo(enemy, this.player);
      enemy.wind = .61;
      enemy.cooldown = .8;
      this.blast(enemy.x, enemy.y, 190, this.biome.glow);
      this.sparks(enemy.x, enemy.y, this.biome.glow, 30, 175, 6);
      this.banner = { title: 'guardianRage', detail: '', life: 1.5, max: 1.5, kind: 'boss' };
      this.notify('enrage');
    }
    if (enemy.wind > 0) {
      enemy.wind -= dt;
      if (enemy.wind <= 0) this.bossAttack(enemy, phase);
      return;
    }
    enemy.cooldown -= dt;
    if (enemy.cooldown > 0) return;
    const cycle = BOSS_PATTERNS[this.zone];
    enemy.attack = cycle[enemy.attackIndex++ % cycle.length];
    enemy.wind = enemy.attack === 'beam' || enemy.attack === 'charge' ? .78 : .60 - this.zone * .045;
    enemy.cooldown = (phase === 1 ? 1.24 : .94) - this.zone * .10;
    enemy.lock = angleTo(enemy, this.player);
    if (enemy.attack === 'beam' || enemy.attack === 'charge') this.notify('warning');
  }

  bossAttack(enemy, phase) {
    const { x, y, lock, attack } = enemy;
    const options = { size: 7, damage: 16 + this.zone * 2, source: 'boss', color: '#ffad93' };
    const speed = 171 + this.zone * 22 + (phase - 1) * 27;
    if (attack === 'charge') {
      enemy.rush = .38;
      this.notify('ramCharge');
      return;
    }
    if (attack === 'beam') {
      enemy.exposed = .84;
      for (const angle of phase === 2 ? [lock, lock + Math.PI] : [lock]) {
        const beam = this.beamPreview(enemy, angle);
        this.hazards.push({ ...beam, kind: 'beam', source: options.source, damage: 23, time: 0, fuse: 0, active: .28 });
      }
      this.notify('beam');
      return;
    }
    if (attack === 'ring' || attack === 'spiral') {
      const rays = 12 + this.zone * 2 + phase * 2;
      const gap = 3 + (phase === 1 ? 1 : 0);
      for (let i = gap; i < rays; i++) {
        const angle = lock + (i - gap / 2) * TAU / rays;
        this.hostileShot(x, y, angle, speed, options);
        if (attack === 'spiral') this.hostileShot(x, y, angle + .15, speed * .61, { ...options, size: 5, color: '#ffbcde' });
      }
    } else if (attack === 'fan') {
      for (let i = -3; i <= 3; i++) this.hostileShot(x, y, lock + i * .16, speed * 1.49, options);
      if (phase === 2) {
        for (let i = -2; i <= 2; i++) this.hostileShot(x, y, lock + .11 + i * .20, speed * .92, { ...options, size: 6 });
      }
    } else if (attack === 'pools') {
      const p = this.player;
      for (let i = 0; i < 3 + phase; i++) {
        const angle = this.random() * TAU;
        const range = i === 0 ? 0 : 60 + this.random() * 147;
        this.pool(clamp(p.x + Math.cos(angle) * range, WALL + 28, WIDTH - WALL - 28),
          clamp(p.y + Math.sin(angle) * range, WALL + 28, HEIGHT - WALL - 28),
          36 + this.zone * 7, .79 + i * .075, options);
      }
    } else if (attack === 'sweep') {
      for (let i = -3; i <= 3; i++) {
        const player = this.player;
        const cross = lock + Math.PI / 2;
        this.pool(clamp(player.x + Math.cos(cross) * i * 66, WALL + 22, WIDTH - WALL - 22),
          clamp(player.y + Math.sin(cross) * i * 66, WALL + 22, HEIGHT - WALL - 22),
          29 + this.zone * 4, .77 + (i + 3) * .09, options);
      }
    } else if (enemy.calls < 4) {
      enemy.calls++;
      const available = Math.max(0, 5 - this.enemies.filter(other => !other.dead && other.kind !== 'boss').length);
      for (let i = 0; i < Math.min(phase + 1, available); i++) {
        const angle = lock + Math.PI / 2 + (i - 1) * 1.11;
        this.spawn(this.zone === 0 ? 'skitter' : i === 1 ? 'seer' : 'ram',
          clamp(x + Math.cos(angle) * 102, WALL + 17, WIDTH - WALL - 17),
          clamp(y + Math.sin(angle) * 102, WALL + 17, HEIGHT - WALL - 17), .63, true);
      }
    }
    this.blast(x, y, enemy.radius + 31, options.color);
    this.notify('enemyShot');
  }

  updateVents() {
    if (this.zone === 0 || this.isBoss || this.roomTime < this.nextVent || this.enemies.length === 0) return;
    const p = this.player;
    for (let i = 0; i < this.zone + 1; i++) {
      const angle = this.random() * TAU;
      const step = i ? 72 + this.random() * 108 : 14 + this.random() * 28;
      this.pool(
        clamp(p.x + Math.cos(angle) * step, WALL + 25, WIDTH - WALL - 25),
        clamp(p.y + Math.sin(angle) * step, WALL + 25, HEIGHT - WALL - 25),
        32 + 7 * this.zone, .85 + i * .1,
        { damage: 10 + this.zone * 2, source: this.zone === 1 ? 'glassVent' : 'emberVent' }
      );
    }
    this.nextVent = this.roomTime + (this.zone === 1 ? 7.2 : 5.7);
  }

  beamPreview(origin, angle) {
    const target = { x: origin.x + Math.cos(angle) * 1120, y: origin.y + Math.sin(angle) * 1120 };
    const hit = coverHit(this.layout.cover, origin, target, 3);
    const cut = hit?.time ?? 1;
    return { x: origin.x, y: origin.y, tx: lerp(origin.x, target.x, cut), ty: lerp(origin.y, target.y, cut), radius: 12 };
  }

  pool(x, y, radius, fuse, options) {
    this.hazards.push({ x, y, radius, fuse, time: 0, active: .34, ...options });
  }

  updateHazards(dt) {
    for (const area of this.hazards) {
      area.time += dt;
      if (area.time < area.fuse || area.time > area.fuse + area.active) continue;
      let gap = distance(area, this.player);
      if (area.kind === 'beam') {
        const dx = area.tx - area.x, dy = area.ty - area.y;
        const along = clamp(((this.player.x - area.x) * dx + (this.player.y - area.y) * dy) / Math.max(1, dx * dx + dy * dy), 0, 1);
        gap = Math.hypot(area.x + along * dx - this.player.x, area.y + along * dy - this.player.y);
      }
      if (gap < area.radius + PLAYER_RADIUS * .55) this.hurt(area.damage + 5, area.source);
    }
    this.hazards = this.hazards.filter(area => area.time <= area.fuse + area.active);
  }
}
