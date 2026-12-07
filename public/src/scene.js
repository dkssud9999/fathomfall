import { WIDTH, HEIGHT, TAU, rng, pick, clamp } from './catalog.js';
import { DIVER, DIVER_PALETTE } from './vista.js';
import { coverHit } from './rooms.js';

const PIXELS = {
  spindle: ['.....b..','....bbb.','...bccb.','..bccb..','.bccb...','bbcb....','bbba....','.aa.....'],
  flarebell: ['.....cc.','....cbbc','..abbcbc','.abbcbc.','abbbbc..','abba....','aaa.....','.a......'],
  aftercoil: ['......cc','.....cbc','....cbc.','...cbc..','..cbc...','.aba....','abab....','aa......'],
  bolt: ['....cc..','...ccb..','..ccb...','.ccbbb..','.bbcc...','...cb...','..cb....','..b.....'],
  fork: ['.cc..cc.','..c..c..','..bbbb..','...cb...','...cb...','..bbb...','..c.c...','.cc.cc..'],
  prism: ['...cc...','..cbac..','.cbabac.','cbabbabc','cbabbabc','.cbabac.','..cbac..','...cc...'],
  echo: ['..cccc..','.c....c.','c..bb..c','c.b..b.c','c.b..b.c','c..bb..c','.c....c.','..cccc..'],
  split: ['....cc..','...ccb..','..ccb.cc','.ccb.ccb','.bb.ccb.','...ccb..','..ccb...','..bb....'],
  shield: ['.cccccc.','cbbbbbbc','cbccbbbc','cbccbbbc','.cbbbbc.','.cbbbc..','..cbc...','...c....'],
  magnet: ['.cc..cc.','cbb..bbc','cbb..bbc','cbb..bbc','cbbaabbc','cbbbbbbc','.cbbbbc.','..cccc..'],
  leaf: ['.....ccc','...ccbbc','..cbbcbc','.cbbcbcc','.cbcbcc.','.cbbcc..','.ccb....','cb......'],
  dash: ['......c.','...ccbbc','....cbb.','cccccbbb','.bbbbcc.','..bccb..','..cc....','........'],
  heart: ['........','.cc..cc.','cbbcbbbc','ccbbbbbc','.cbbbbc.','..cbbc..','...cc...','........'],
  sun: ['...cc...','c......c','.c.cc.c.','..cbbc..','..cbbc..','.c.cc.c.','c......c','...cc...'],
  flame: ['...c....','...bc...','..cbbc..','.cbbbc..','.cbabbc.','cbaabbc.','cbaabbc.','.ccccc..'],
  burst: ['c..c...c','.c.cc.c.','..cbbc..','ccbbbbcc','..bbbb..','.c.cbc..','c..c..c.','........'],
  pick: ['....ccc.','..ccbbc.','..b..bbc','....cbbc','...cb..c','..cb....','.cb.....','cb......'],
  route: ['...cc...','.ccbbc..','.cb..cc.','.b.c..c.','...c..b.','..cc....','.cc.....','cc......'],
  play: ['.c......','.ccc....','.cbcc...','.cbbccc.','.cbbccc.','.cbcc...','.ccc....','.c......'],
  book: ['.cc..cc.','cbbcbbbc','cbcccbcc','cbbcbbbc','cbcccbcc','cbbcbbbc','.cc..cc.','...cc...'],
  sound: ['....c...','...cc.c.','ccccbc.c','cbbbcb.c','cbbbcb.c','ccccbc.c','...cc.c.','....c...'],
  mute: ['....c...','...cc...','ccccbc.c','cbbbcbc.','cbbbcbc.','ccccbc.c','...cc...','....c...'],
  pause: ['........','.cc..cc.','.cc..cc.','.cc..cc.','.cc..cc.','.cc..cc.','.cc..cc.','........'],
  cross: ['........','.cc..cc.','..cccc..','...cc...','...cc...','..cccc..','.cc..cc.','........'],
  down: ['........','...cc...','...cc...','...cc...','cc.cc.cc','.cccccc.','..cccc..','...cc...'],
  check: ['........','......cc','.....cc.','....cc..','.c.cc...','.ccc....','..c.....','........'],
  gear: ['..c..c..','.cbccbc.','cbccccbc','.cc..cc.','.cc..cc.','cbccccbc','.cbccbc.','..c..c..'],
  globe: ['..cccc..','.cc..cc.','c.c..c.c','cccccccc','cccccccc','c.c..c.c','.cc..cc.','..cccc..'],
  arrow: ['...c....','....cc..','.....cc.','.ccccccc','.ccccccc','.....cc.','....cc..','...c....']
};

const SPRITES = {
  player: DIVER,
  skitter: [
    '................','....d......d....','...dDd....dDd...','...dDd....dDd...','....dddddddd....','..ddmmmmmmmmdd..',
    '.dmmMMmmMMmmMmd.','.dmmMFFmmFFmMmd.','ddmmFFfmmfFFmmdd','dmdmMmmmmmmMdmmd','dmddmmmmmMmd.dmd',
    '.d..ddmmdd...d..','.....dddd.......','....dd..dd......','...dd....dd.....','................'
  ],
  seer: [
    '.......dd.......','.....ddppdd.....','....dpPPPPpd....','...dppPffPppd...','..dpPPfFFfPPpd..','.dpPPfFSSfFPPpd.',
    'dppPffFSSFffPppd','dppPPfFFFFfPPppd','.dppPPffffPPppd.','..ddppPPPPppdd..','.dmddddddddddmd.',
    'dmdddmd..dmdddmd','dd..dd....dd..dd','................','................','................'
  ],
  ram: [
    'd..............d','dD............Dd','dDD..........DDd','.dDDddddddddDDd.','..dDppppppppDd..','..dpPPppppPPpd..',
    '.dpPPPpPPpPPPpd.','dpPFFpPffPpFFPpd','dpFSSpffffpSSfpd','dppFFppffppFFppd','.dppppddddppppd.',
    '.ddppdmmmmDppdd.','dd.dDddddddDd.dd','dDdd.d....d.ddDd','ddd..........ddd','................'
  ],
  bloom: [
    '.......dd.......','...dd.dMMd.dd...','..dMMdMSSMdMMd..','..dMSMMSSMMSMd..','...dMSMffMSMd...','.ddMMMfFFfMMMdd.',
    'dMSSMfFSSFfMSSMd','dMSSMfFSSFfMSSMd','.ddMMMfFFfMMMdd.','...dMSMffMSMd...','..dMSMMSSMMSMd..',
    '..dMMdMSSMdMMd..','...dd.dMMd.dd...','.......dd.......','................','................'
  ],
  split: [
    '......dddd......','....ddmmmmdd....','...dmMMmmMMmd...','..dmMmmFFmmMmd..','.dmMmmFSSfmmMmd.','.dmMmfFSfFfmMmd.',
    'dmMmmfFffFfmmMmd','dmMmmfFfsFfmmMmd','dmMmmmffffmmmMmd','dmMmmmmmmmmmMMmd','.dmMMmmmmmmMMmd.',
    '.ddmmMMMMMMmmdd.','..ddddmmmddddd..','....dddddddd....','.....dd..dd.....','................'
  ],
  mite: ['...d....','..dMd...','.dmmMd..','dmFfMmd.','dmFmFmd.','.dmmdd..','..dd....','........']
};

const PALETTES = {
  player: DIVER_PALETTE,
  skitter: { d: '#242029', D: '#866851', m: '#a57954', M: '#d5ae77', f: '#df7f53', F: '#ffe5a1' },
  seer: { d: '#2c1836', p: '#805e9b', P: '#c391d6', m: '#58365e', f: '#542a64', F: '#f5a9d0', S: '#fff0cf' },
  ram: { d: '#302326', D: '#bd9170', p: '#985b62', P: '#d88a71', f: '#51283d', F: '#ffb96e', S: '#ffebb2', m: '#574139' },
  bloom: { d: '#163d37', M: '#67a986', S: '#a8f3a9', f: '#896360', F: '#fac08b' },
  split: { d: '#481f2e', m: '#985364', M: '#e39680', f: '#6f323c', F: '#ffc085', s: '#f17d79', S: '#fff1b1' },
  mite: { d: '#442636', m: '#b97771', M: '#d99a85', F: '#ffd5a3', f: '#ec927a' }
};

function spriteImage(rows, palette, size = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length * size;
  canvas.height = rows.length * size;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    const color = palette[pixel];
    if (!color) return;
    ctx.fillStyle = color;
    ctx.fillRect(x * size, y * size, size, size);
  }));
  return canvas;
}

const iconImages = new Map();
export function icon(name, className = '') {
  if (!iconImages.has(name)) {
    const texture = spriteImage(PIXELS[name] ?? PIXELS.prism, { a: '#fff8', b: '#fffd', c: '#fff' }, 2);
    iconImages.set(name, texture.toDataURL());
  }
  return '<span aria-hidden="true" class="glyph ' + className + '" style="--glyph:url(' + iconImages.get(name) + ')"></span>';
}

function poly(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  ctx.closePath();
  ctx.fill();
}

function circle(ctx, x, y, radius, fill, line = 0) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  if (line) {
    ctx.lineWidth = line;
    ctx.strokeStyle = fill;
    ctx.stroke();
  } else {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function line(ctx, x, y, tx, ty, color, weight = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx, ty);
  ctx.stroke();
}

function diamond(ctx, x, y, r, fill) {
  poly(ctx, fill, [[x, y - r], [x + r * .77, y], [x, y + r], [x - r * .77, y]]);
}

function shadow(ctx, x, y, width, height = width * .3) {
  ctx.fillStyle = '#060b16a6';
  ctx.beginPath();
  ctx.ellipse(x, y, width, height, 0, 0, TAU);
  ctx.fill();
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color + '45');
  gradient.addColorStop(.45, color + '1d');
  gradient.addColorStop(1, color + '00');
  circle(ctx, x, y, radius, gradient);
}

function shard(ctx, x, y, size, biome, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const s = size;
  poly(ctx, biome.dark, [[-s * .69, 2], [-s * .55, -s * .65], [-s * .21, -s], [s * .39, -s * .81], [s * .63, -.18 * s], [s * .44, 3]]);
  poly(ctx, biome.glow, [[-s * .52, -s * .66], [-s * .22, -s], [s * .03, -s * .64], [s * .1, -2], [-s * .25, -1]]);
  poly(ctx, biome.ore, [[-s * .52, -s * .66], [-s * .22, -s], [s * .4, -s * .8], [s * .03, -s * .64]]);
  poly(ctx, biome.edge, [[s * .03, -s * .64], [s * .4, -s * .8], [s * .63, -s * .18], [s * .44, 2], [s * .1, -2]]);
  ctx.fillStyle = '#ebfff2aa';
  ctx.fillRect(-s * .26, -s * .86, 2, Math.max(2, s * .38));
  ctx.restore();
}

function stone(ctx, x, y, w, h, biome) {
  poly(ctx, biome.shadow, [[x, y + h / 2], [x + w * .18, y], [x + w * .81, y + 1], [x + w, y + h / 2], [x + w * .88, y + h], [x + w * .13, y + h]]);
  poly(ctx, biome.stone, [[x, y + h / 2], [x + w * .18, y], [x + w * .81, y + 1], [x + w, y + h / 2], [x + w * .63, y + h * .64], [x + w * .13, y + h * .63]]);
  line(ctx, x + w * .18, y + 1, x + w * .69, y + 2, biome.trim, 1.5);
}

function tuft(ctx, x, y, size, biome) {
  for (let i = -2; i <= 2; i++) {
    const height = size * (1 - Math.abs(i) * .21);
    line(ctx, x, y, x + i * size * .48, y - height, i % 2 ? biome.trim : biome.edge, 2);
    ctx.fillStyle = biome.edge;
    ctx.fillRect(x + i * size * .37, y - height + 3, 4, 2);
  }
}

function fungus(ctx, x, y, size, biome) {
  ctx.fillStyle = biome.trim;
  ctx.fillRect(x - 1, y - size * .45, 3, size * .49);
  poly(ctx, biome.edge, [[x - size * .64, y - 4], [x - size * .46, y - size * .64], [x + size * .25, y - size * .73], [x + size * .58, y - 5]]);
  ctx.fillStyle = biome.glow + 'aa';
  ctx.fillRect(x - size * .31, y - size * .57, 3, 2);
}

function layRails(ctx, points, biome) {
  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1], end = points[i];
    const dx = end.x - start.x, dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const sx = dy / length * 7, sy = -dx / length * 7;
    line(ctx, start.x, start.y, end.x, end.y, biome.shadow, 23);
    for (let t = .03; t < 1; t += 15 / length) {
      const x = start.x + dx * t, y = start.y + dy * t;
      line(ctx, x - 1.5 * sx, y - 1.5 * sy, x + 1.4 * sx, y + 1.4 * sy, '#665251', 3.5);
    }
    for (const side of [-1, 1]) {
      line(ctx, start.x + sx * side, start.y + sy * side, end.x + sx * side, end.y + sy * side, '#8b705e', 2);
    }
  }
}

function caveCover(ctx, rock, biome, random) {
  const { x, y, w, h } = rock;
  const v = (a, b) => [x + w * a, y + h * b];
  poly(ctx, '#10131bc4', [v(.04,.94), v(.83,.85), v(1.1,.98), v(.99,1.16), v(.38,1.17)]);
  poly(ctx, biome.shadow, [v(0,.18), v(.11,.05), v(.65,0), v(.92,.08), v(1,.29), v(1,.85), v(.88,1), v(.22,1), v(0,.83)]);
  poly(ctx, biome.stone, [v(0,.3), v(.13,.04), v(.62,0), v(.93,.1), v(1,.31), v(.87,.64), v(.75,.65), v(.64,.76), v(.2,.71), v(.08,.55)]);
  poly(ctx, biome.trim, [v(.07,.18), v(.23,.02), v(.6,.02), v(.77,.065), v(.60,.13), v(.27,.14), v(.19,.28)]);
  poly(ctx, biome.dark, [v(.79,.59), v(1,.31), v(.97,.86), v(.88,.98), v(.74,.96)]);
  poly(ctx, biome.shadow, [v(.02,.48), v(.12,.51), v(.22,.7), v(.37,.7), v(.49,.88), v(.16,.87), v(.06,.77)]);
  poly(ctx, biome.trim + '75', [v(.19,.4), v(.36,.28), v(.53,.31), v(.65,.52), v(.5,.59), v(.36,.51)]);
  for (let i = 0; i < w / 7; i++) {
    const px = x + 10 + random() * (w - 20), py = y + 7 + random() * (h * .67);
    ctx.fillStyle = i % 3 ? biome.shadow + 'a5' : biome.trim + 'ad';
    ctx.fillRect(px, py, 3 + random() * 10, 2);
  }
  if (biome.tone === 'glass') {
    shard(ctx, x + w * .61, y + h * .46, 31, biome, .26);
    shard(ctx, x + w * .47, y + h * .50, 22, biome, -.25);
  } else if (biome.tone === 'ember') {
    const rail = y + h * .58;
    line(ctx, x + w * .15, rail, x + w * .86, rail + 2, '#956556', 5);
    for (const part of [.22, .69, .81]) {
      ctx.fillStyle = '#efb174';
      ctx.fillRect(x + w * part, rail, 3, 2);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const j = i / 7, px = x + 9 + j * w;
      tuft(ctx, px, y + h * .23 + Math.sin(j * Math.PI) * 9, 6 + random() * 7, biome);
    }
    fungus(ctx, x + w * .7, y + h * .47, 15, biome);
  }
}

function environment(seed, biome, boss, layout) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH / 2;
  canvas.height = HEIGHT / 2;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(.5, .5);
  const random = rng(seed + '/art');
  ctx.fillStyle = biome.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y += 16) {
    for (let x = 0; x < WIDTH; x += 16) {
      const color = pick(biome.floor, random);
      const detail = random();
      if (detail > .32) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 16, 16);
      }
      if (detail > .44) {
        ctx.fillStyle = detail > .93 ? biome.trim + '4d' : biome.shadow + '64';
        ctx.fillRect(x + Math.floor(random() * 12 / 2) * 2, y + Math.floor(random() * 12 / 2) * 2, detail > .93 ? 2 : 4, 2);
      }
      if (detail < .24) {
        ctx.fillStyle = biome.edge + '36';
        ctx.fillRect(x + 4, y + 8, 7, 2);
        ctx.fillRect(x + 6, y + 10, 5, 2);
      }
    }
  }
  for (let i = 0; i < 29; i++) {
    const x = 62 + random() * 878, y = 63 + random() * 454;
    const w = 28 + random() * 89, h = 11 + random() * 38;
    poly(ctx, (i % 3 === 0 ? biome.edge : biome.shadow) + '3a',
      [[x - w, y], [x - w * .83, y - h], [x + w * .17, y - h * 1.45], [x + w, y - h * .18], [x + w * .66, y + h], [x - w * .54, y + h]]);
  }
  layRails(ctx, layout.rails, biome);
  if (boss) {
    const midY = HEIGHT * .44;
    for (const radius of [112, 135, 174]) {
      circle(ctx, WIDTH / 2, midY, radius, biome.trim + '55', radius === 135 ? 4 : 2);
    }
    for (let i = 0; i < 12; i++) {
      const a = i * TAU / 12;
      const x = WIDTH / 2 + Math.cos(a) * 135, y = midY + Math.sin(a) * 135;
      diamond(ctx, x, y, i % 3 === 0 ? 10 : 5, biome.glow + '64');
    }
  }

  for (let i = 0; i < 218; i++) {
    const x = 33 + random() * 934, y = 40 + random() * 493, size = 4 + random() * 8;
    if (i % 9 === 0) stone(ctx, x, y, size * 1.55, size * .67, biome);
    else if (biome.tone === 'moss' && i % 3 === 0) tuft(ctx, x, y, size, biome);
    else if (biome.tone === 'moss' && i % 7 === 0) fungus(ctx, x, y, size, biome);
    else {
      ctx.fillStyle = biome.trim + '53';
      ctx.fillRect(x, y, 2, 2);
    }
  }

  for (let i = 0; i < 12; i++) {
    const x = 48 + random() * 904, y = random() > .5 ? 20 + random() * 18 : HEIGHT - 9 - random() * 24;
    glow(ctx, x, y, 56 + random() * 26, biome.glow);
  }
  ctx.fillStyle = biome.shadow;
  ctx.fillRect(0, 0, WIDTH, 23);
  ctx.fillRect(0, HEIGHT - 19, WIDTH, 19);
  ctx.fillRect(0, 0, 23, HEIGHT);
  ctx.fillRect(WIDTH - 23, 0, 23, HEIGHT);
  for (let x = -8; x < WIDTH; x += 27 + random() * 16) {
    stone(ctx, x, -3 + random() * 12, 42 + random() * 18, 27 + random() * 13, biome);
    stone(ctx, x - 14, HEIGHT - 18 - random() * 13, 41 + random() * 16, 29 + random() * 18, biome);
  }
  for (let y = 19; y < HEIGHT - 28; y += 22 + random() * 16) {
    stone(ctx, -9 + random() * 9, y, 43, 35, biome);
    stone(ctx, WIDTH - 36 + random() * 12, y, 42, 35, biome);
  }
  for (let i = 0; i < 47; i++) {
    const side = i % 4;
    const x = side < 2 ? 15 + random() * (WIDTH - 30) : side === 2 ? 16 + random() * 18 : WIDTH - 16 - random() * 18;
    const y = side >= 2 ? 23 + random() * (HEIGHT - 46) : side === 0 ? 30 + random() * 13 : HEIGHT - 12 - random() * 15;
    const size = 6 + random() * 21;
    if (i % 3 === 0 || biome.tone !== 'moss') {
      shard(ctx, x, y, size, biome, (random() - .5) * .79);
      if (i % 3 === 0) shard(ctx, x + 13, y + 2, size * .67, biome, .25);
    } else if (i % 5 === 0) fungus(ctx, x, y, size, biome);
    else tuft(ctx, x, y, size, biome);
  }

  for (const rock of layout.cover) caveCover(ctx, rock, biome, random);
  const vignette = ctx.createRadialGradient(WIDTH / 2, HEIGHT / 2, 120, WIDTH / 2, HEIGHT / 2, 560);
  vignette.addColorStop(0, '#01070a00');
  vignette.addColorStop(.73, '#01070a13');
  vignette.addColorStop(1, '#01070ab8');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  return canvas;
}

export class Scene {
  constructor(canvas, reducedMotion) {
    this.canvas = canvas;
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.reducedMotion = reducedMotion;
    this.textures = Object.fromEntries(Object.entries(SPRITES).map(([id, rows]) => [id, spriteImage(rows, PALETTES[id])]));
  }

  layout(portrait) {
    this.canvas.width = portrait ? 650 : WIDTH;
    this.canvas.height = portrait ? 625 : HEIGHT;
  }

  camera(world) {
    return {
      x: clamp(world.player.x - this.canvas.width / 2, 0, WIDTH - this.canvas.width),
      y: (this.canvas.height - HEIGHT) / 2
    };
  }

  room(world) {
    this.floor = environment(world.roomSeed, world.biome, world.isBoss, world.layout);
    const random = rng(world.roomSeed + '/motes');
    this.motes = Array.from({ length: 55 }, () => ({
      x: 25 + random() * (WIDTH - 50), y: 25 + random() * (HEIGHT - 50),
      size: 1 + Math.floor(random() * 3), phase: random() * TAU, speed: .1 + random() * .6
    }));
  }

  draw(world, pointer) {
    if (!this.floor || world.mode === 'idle') return;
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = world.biome.shadow;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const camera = this.camera(world);
    ctx.translate(-Math.round(camera.x), camera.y);
    if (!this.reducedMotion()) {
      const shake = world.shake;
      ctx.translate(Math.round((Math.random() - .5) * shake), Math.round((Math.random() - .5) * shake));
    }
    ctx.drawImage(this.floor, 0, 0, WIDTH, HEIGHT);
    this.drawMotes(world);
    this.drawGroundEffects(world);
    if (world.layout.cache) this.drawCache(world.layout.cache, world.elapsed);
    for (const vein of world.veins) this.drawVein(vein, world);
    for (const item of world.pickups) this.drawPickup(item, world.elapsed);
    const entities = [...world.enemies.filter(enemy => !enemy.dead), world.player].sort((a, b) => a.y - b.y);
    for (const entity of entities) {
      if (entity === world.player) this.drawPlayer(world);
      else this.drawEnemy(entity, world);
    }
    for (const shot of world.shots) this.drawShot(shot, false);
    for (const shot of world.hostile) this.drawShot(shot, true);
    this.drawEffects(world);
    ctx.restore();
    if (world.mode === 'play' && pointer) {
      this.crosshair({ x: pointer.x - camera.x, y: pointer.y + camera.y }, world.weapon.color);
    }
  }

  drawMotes(world) {
    const ctx = this.ctx;
    const time = this.reducedMotion() ? 0 : world.elapsed;
    for (const mote of this.motes) {
      const angle = time * mote.speed + mote.phase;
      ctx.globalAlpha = .14 + (Math.sin(angle) + 1) * .16;
      ctx.fillStyle = mote.phase > 5 ? '#f6b378' : world.biome.accent;
      ctx.fillRect(Math.round(mote.x + Math.cos(angle) * 13), Math.round(mote.y + Math.sin(angle) * 10), mote.size, mote.size);
    }
    ctx.globalAlpha = 1;
  }

  drawVein(vein, world) {
    const { x, y, seed, dead, flash } = vein;
    const ctx = this.ctx, biome = world.biome;
    if (dead) {
      stone(ctx, x - 14, y - 6, 25, 11, biome);
      ctx.fillStyle = biome.ore + '8a';
      ctx.fillRect(x - 4, y, 3, 2);
      return;
    }
    glow(ctx, x, y - 6, 39, biome.glow);
    shadow(ctx, x, y + 7, 24, 7);
    stone(ctx, x - 18, y + 1, 36, 11, biome);
    shard(ctx, x - 10, y + 5, 18, biome, -.42);
    shard(ctx, x + 3, y + 5, 31 + seed * 6, biome, .12);
    shard(ctx, x + 15, y + 7, 18, biome, .48);
    if (flash > 0) diamond(ctx, x + 2, y - 14, 12, '#dbffe1bc');
    ctx.fillStyle = '#f3fff2c0';
    const flicker = Math.floor(world.elapsed * 3 + seed * 15) % 3;
    if (!flicker) ctx.fillRect(x + 7, y - 25, 2, 2);
  }

  drawCache(cache, time) {
    const ctx = this.ctx, { x, y, open } = cache;
    shadow(ctx, x, y + 9, 19, 7);
    if (!open) glow(ctx, x, y - 5, 32, '#f4b56f');
    poly(ctx, '#3f2b36', [[x - 17, y - 2], [x + 16, y - 2], [x + 16, y + 10], [x - 17, y + 10]]);
    poly(ctx, open ? '#5d484a' : '#bd7e50', [[x - 17, y - 2], [x - 11, y - 11], [x + 11, y - 11], [x + 16, y - 2]]);
    ctx.fillStyle = open ? '#241e2c' : '#eab171';
    ctx.fillRect(x - 12, y - 7, 23, 3);
    ctx.fillStyle = '#86644e';
    ctx.fillRect(x - 13, y - 1, 4, 12);
    ctx.fillRect(x + 9, y - 1, 4, 12);
    ctx.fillStyle = open ? '#69524a' : '#fbd69a';
    ctx.fillRect(x - 3, y + 1, 6, 5);
    if (!open && Math.floor(time * 3) % 3 !== 2) diamond(ctx, x, y - 22, 4, '#edbd7e');
  }

  drawPickup(item, time) {
    const ctx = this.ctx;
    const { x, y, kind } = item;
    const bob = Math.sin(time * 6 + x) * 2;
    shadow(ctx, x, y + 6, 7, 2.7);
    const color = kind === 'ore' ? '#ffc38e' : kind === 'hull' ? '#91eda3' : '#b8f4d3';
    glow(ctx, x, y - 2, 15, color);
    if (kind === 'hull') {
      ctx.fillStyle = color;
      ctx.fillRect(x - 2, y - 7 + bob, 4, 12);
      ctx.fillRect(x - 6, y - 3 + bob, 12, 4);
    } else {
      diamond(ctx, x, y + bob, kind === 'ore' ? 7 : 5.5, color);
      ctx.fillStyle = '#fff3d9';
      ctx.fillRect(Math.round(x), Math.round(y + bob - 3), 2, 3);
    }
  }

  drawGroundEffects(world) {
    const ctx = this.ctx;
    for (const next of world.spawnQueue) {
      const remaining = next.at - world.roomTime;
      if (remaining > .7) break;
      const radius = next.kind === 'boss' ? 45 : 22;
      const color = next.kind === 'boss' ? '#f5bb8d' : '#f1a582';
      ctx.globalAlpha = clamp((.7 - remaining) * 1.5, 0, 1);
      circle(ctx, next.x, next.y, radius + remaining * 9, color, 2);
      circle(ctx, next.x, next.y, radius, color + '26');
      diamond(ctx, next.x, next.y, Math.max(2, (1 - remaining) * 9), color + 'a2');
      ctx.globalAlpha = 1;
    }
    for (const area of world.hazards) {
      const { x, y, radius, time, fuse } = area;
      if (time < fuse) {
        circle(ctx, x, y, radius, '#f5a16a1e');
        circle(ctx, x, y, radius, '#fcb180b0', 2);
        circle(ctx, x, y, Math.max(1, radius * time / fuse), '#ffc390bd', 2);
        diamond(ctx, x, y, 5, '#ffcb9d');
      } else {
        circle(ctx, x, y, radius, '#f69463ad');
        circle(ctx, x, y, Math.max(1, radius - (time - fuse) * 78), '#fff1bd', 3);
      }
    }
  }

  drawPlayer(world) {
    const ctx = this.ctx, p = world.player;
    const feet = p.y + 12;
    shadow(ctx, p.x, feet, 17, 6);
    circle(ctx, p.x, p.y + 7, 18, '#a4ebc067', 1.5);
    if (p.dashLeft > 0) circle(ctx, p.x, p.y, 25, '#b8ffdfad', 2.3);
    else if (p.shield > 0) circle(ctx, p.x, p.y, 23, '#fff1bca4', 1.5);
    const step = Math.hypot(p.vx, p.vy) > 50 && !this.reducedMotion() ? Math.round(Math.sin(world.elapsed * 27) * 2) : 0;
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y - 3 + step));
    if (Math.cos(p.angle) < 0) ctx.scale(-1, 1);
    ctx.drawImage(this.textures.player, -16, -22, 32, 38);
    ctx.restore();

    ctx.save();
    ctx.translate(Math.round(p.x + Math.cos(p.angle) * (8 - p.recoil * 3)), Math.round(p.y - 2 + Math.sin(p.angle) * 7));
    ctx.rotate(p.angle);
    ctx.fillStyle = '#0b1c20';
    ctx.fillRect(0, -5, 24, 10);
    ctx.fillStyle = '#4f7b78';
    ctx.fillRect(2, -4, 18, 7);
    ctx.fillStyle = world.weapon.color;
    ctx.fillRect(10, -3, 13, 2);
    ctx.fillRect(23, -4, 3, 8);
    ctx.fillStyle = '#fff8d4';
    ctx.fillRect(23, -1, 3, 2);
    if (p.recoil > .8) {
      poly(ctx, world.weapon.color, [[25, -3], [30, -7], [28, -2], [36, 0], [29, 2], [30, 6], [25, 3]]);
    }
    ctx.restore();
    if (world.build.ranks.wisp) {
      const x = p.x + Math.cos(world.elapsed * 2.7) * 31;
      const y = p.y + Math.sin(world.elapsed * 2.7) * 23;
      glow(ctx, x, y, 23, '#b1ff9a');
      diamond(ctx, x, y, 7, '#a8e89c');
      diamond(ctx, x, y, 3, '#fff2cc');
    }
  }

  drawEnemy(enemy, world) {
    const ctx = this.ctx;
    const { x, y, radius, kind, age } = enemy;
    if (enemy.spawn > 0) {
      circle(ctx, x, y, radius + 11, '#f1a985b3', 2);
      ctx.globalAlpha = .52;
    }
    if (enemy.wind > 0) {
      circle(ctx, x, y, radius + 9, '#ffb483a8', 2);
      if (kind === 'ram') {
        const aim = enemy.lock, len = 155;
        poly(ctx, '#ffae6929', [[x, y], [x + Math.cos(aim - .16) * len, y + Math.sin(aim - .16) * len],
          [x + Math.cos(aim + .16) * len, y + Math.sin(aim + .16) * len]]);
        line(ctx, x, y, x + Math.cos(aim) * len, y + Math.sin(aim) * len, '#ffc491a5', 2);
      } else if (kind === 'seer') {
        const target = { x: x + Math.cos(enemy.lock) * 420, y: y + Math.sin(enemy.lock) * 420 };
        const hit = coverHit(world.layout.cover, enemy, target);
        const reach = hit?.time ?? 1;
        ctx.save();
        ctx.setLineDash([4, 8]);
        line(ctx, x, y, x + (target.x - x) * reach, y + (target.y - y) * reach, '#f5a8c6ae', 2);
        ctx.restore();
      }
    }
    if (enemy.burn > 0) glow(ctx, x, y, radius + 14, '#fb8f4c');
    if (kind === 'boss') this.drawBoss(enemy, world);
    else {
      const sprite = this.textures[kind];
      const width = sprite.width * (kind === 'mite' ? 2.5 : 2.22);
      const height = sprite.height * (kind === 'mite' ? 2.5 : 2.22);
      const bob = this.reducedMotion() ? 0 : Math.round(Math.sin(age * (kind === 'skitter' ? 19 : 6.5) + enemy.phase) * 2.3);
      shadow(ctx, x, y + radius * .6, radius * 1.12, radius * .35);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y + bob));
      if (Math.cos(enemy.angle) < 0) ctx.scale(-1, 1);
      if (enemy.hit > 0) ctx.filter = 'brightness(1.7)';
      ctx.drawImage(sprite, -width / 2, -height / 2, width, height);
      ctx.restore();
      if (enemy.hp < enemy.maxHp) {
        ctx.fillStyle = '#14111b';
        ctx.fillRect(x - radius, y - radius - 11, radius * 2, 4);
        ctx.fillStyle = enemy.color;
        ctx.fillRect(x - radius + 1, y - radius - 10, (radius * 2 - 2) * enemy.hp / enemy.maxHp, 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  drawBoss(enemy, world) {
    const ctx = this.ctx, { x, y, age, radius } = enemy;
    const biome = world.biome;
    const time = this.reducedMotion() ? 0 : age;
    const bob = Math.round(Math.sin(time * 3.8) * 4);
    shadow(ctx, x, y + 31, radius * 1.35, 13);
    glow(ctx, x, y, 94, enemy.charged ? '#ff9d6c' : biome.glow);
    circle(ctx, x, y, radius + 13, (enemy.charged ? '#f7a17c' : biome.accent) + '66', 2);
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y + bob));
    if (enemy.hit > 0) ctx.filter = 'brightness(1.38)';

    if (world.zone === 0) {
      for (const sign of [-1, 1]) {
        const arm = Math.round(Math.sin(time * 4 + sign * 1.4) * 6);
        poly(ctx, '#233a32', [[0, -12], [sign * 23, -9], [sign * 34, -27 + arm], [sign * 49, -29 + arm],
          [sign * 56, -15 + arm], [sign * 52, 3 + arm], [sign * 32, 12], [sign * 20, 25]]);
        poly(ctx, '#6a8362', [[sign * 22, 2], [sign * 37, -21 + arm], [sign * 48, -24 + arm],
          [sign * 51, -16 + arm], [sign * 43, -8 + arm], [sign * 30, 7]]);
        tuft(ctx, sign * 42, -20 + arm, 13, biome);
      }
      poly(ctx, '#1b3029', [[-30, -14], [-24, -33], [-10, -42], [20, -40], [29, -19],
        [27, 18], [38, 33], [17, 28], [0, 39], [-12, 28], [-37, 34], [-25, 17]]);
      poly(ctx, '#5e7358', [[-28, -14], [-22, -31], [-6, -39], [20, -36], [25, -17],
        [19, 19], [2, 29], [-15, 23], [-21, 7]]);
      poly(ctx, '#a6ae75', [[-22, -26], [-8, -38], [18, -34], [22, -23], [4, -29], [-6, -19]]);
      poly(ctx, '#2d453a', [[-19, -11], [-10, -20], [14, -18], [23, -6], [10, 17], [-10, 16]]);
      ctx.fillStyle = enemy.charged ? '#ffbc86' : '#cbffaa';
      ctx.fillRect(-15, -8, 12, 6);
      ctx.fillRect(4, -8, 12, 6);
      diamond(ctx, 0, 8, 7, '#e3efb5');
      for (const position of [-17, 2, 14]) tuft(ctx, position, -33, 15, biome);
    } else if (world.zone === 1) {
      for (let i = 0; i < 6; i++) {
        const angle = time * 1.42 + i * TAU / 6;
        const x = Math.cos(angle) * 44, y = Math.sin(angle) * 34;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle + Math.PI / 2);
        shard(ctx, 0, 0, 24, biome);
        ctx.restore();
      }
      poly(ctx, '#34254d', [[0, -49], [33, -15], [29, 25], [0, 43], [-28, 24], [-33, -15]]);
      poly(ctx, '#7f5eaa', [[0, -44], [30, -14], [4, 0], [-31, -15]]);
      poly(ctx, '#9d7dce', [[-31, -15], [4, 0], [0, 39], [-26, 23]]);
      poly(ctx, '#5c427e', [[30, -14], [4, 0], [0, 39], [26, 23]]);
      diamond(ctx, 0, -2, 21, '#eecaff');
      diamond(ctx, 0, -2, 12, '#fff0fc');
      diamond(ctx, 0, -2, 5, '#af69e3');
    } else {
      const lobes = 9;
      for (let i = 0; i < lobes; i++) {
        const a = time * .42 + i * TAU / lobes;
        ctx.save();
        ctx.rotate(a);
        poly(ctx, '#34242c', [[15, -17], [34, -23], [46, -16], [49, 12], [32, 22], [17, 15]]);
        poly(ctx, '#93594f', [[28, -17], [38, -20], [47, -13], [47, 10], [38, 12], [30, 5]]);
        line(ctx, 27, -7, 41, -10, '#ffad6f', 3);
        ctx.restore();
      }
      circle(ctx, 0, 0, 31, '#6a3135');
      circle(ctx, 0, 0, 26, '#c16551');
      circle(ctx, 0, 0, 21, '#ffa167');
      poly(ctx, '#ffe6a6', [[-17, 7], [-14, -9], [-2, -20], [14, -11], [12, 9], [1, 18]]);
      diamond(ctx, 0, 0, 11 + Math.cos(time * 4) * 4, '#fff7cc');
    }
    ctx.restore();
  }

  drawShot(shot, hostile) {
    const ctx = this.ctx;
    const angle = Math.atan2(shot.vy, shot.vx);
    const length = hostile ? shot.size * 1.5 : shot.kind === 'aftercoil' ? 39 : shot.kind === 'flarebell' ? 13 : 20;
    const x = shot.x - Math.cos(angle) * length, y = shot.y - Math.sin(angle) * length;
    line(ctx, x, y, shot.x, shot.y, shot.color + '43', shot.size * (hostile ? 2.2 : 2));
    line(ctx, x, y, shot.x, shot.y, shot.color + 'bd', shot.size * (hostile ? 1 : .84));
    if (hostile) {
      circle(ctx, shot.x, shot.y, shot.size, '#552c3b');
      circle(ctx, shot.x, shot.y, shot.size * .82, shot.color);
      circle(ctx, shot.x, shot.y, shot.size * .41, '#fff1cf');
    } else {
      line(ctx, shot.x - Math.cos(angle) * length * .52, shot.y - Math.sin(angle) * length * .52, shot.x, shot.y, '#effff3', shot.size * .46);
      diamond(ctx, shot.x, shot.y, shot.size * .86, shot.color);
    }
  }

  drawEffects(world) {
    const ctx = this.ctx;
    for (const item of world.arcs) {
      ctx.globalAlpha = item.life / item.max;
      if (item.kind === 'ring') {
        circle(ctx, item.x, item.y, item.radius * (1.15 - .64 * ctx.globalAlpha), item.color, 2.4);
      } else {
        const dx = (item.tx - item.x) / 6, dy = (item.ty - item.y) / 6;
        let x = item.x, y = item.y;
        for (let i = 1; i <= 6; i++) {
          const zig = i === 6 ? 0 : (i % 2 ? .32 : -.32);
          const tx = item.x + dx * i + dy * zig, ty = item.y + dy * i - dx * zig;
          line(ctx, x, y, tx, ty, '#7d63b7', 7);
          line(ctx, x, y, tx, ty, item.color, 2.5);
          x = tx;
          y = ty;
        }
      }
    }
    for (const part of world.particles) {
      ctx.globalAlpha = clamp(part.life / part.max * 1.35, 0, 1);
      ctx.fillStyle = part.color;
      ctx.fillRect(Math.round(part.x), Math.round(part.y), part.size, part.size);
    }
    if (world.labels.length) {
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      for (const label of world.labels) {
        ctx.globalAlpha = clamp(label.life / label.max * 1.7, 0, 1);
        ctx.fillStyle = '#151b23';
        ctx.fillText(label.text, label.x + 1, label.y + 2);
        ctx.fillStyle = label.color;
        ctx.fillText(label.text, label.x, label.y);
      }
    }
    ctx.globalAlpha = 1;
    if (world.hitFlash > 0 && !this.reducedMotion()) {
      ctx.strokeStyle = '#ff716b' + Math.floor(world.hitFlash * 635).toString(16).padStart(2, '0');
      ctx.lineWidth = 19;
      ctx.strokeRect(0, 0, WIDTH, HEIGHT);
    }
  }

  crosshair(pointer, color) {
    const ctx = this.ctx, { x, y } = pointer;
    ctx.save();
    ctx.lineWidth = 2;
    circle(ctx, x, y, 11, '#172927dd', 4);
    circle(ctx, x, y, 11, color + 'a8', 1.5);
    ctx.fillStyle = '#fcffe7';
    ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      line(ctx, x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + Math.cos(a) * 15, y + Math.sin(a) * 15, color, 2);
    }
    ctx.restore();
  }
}
