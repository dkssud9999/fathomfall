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
  fuse: ['.cc..cc.','.cc..cc.','.cccccc.','...cc...','...cc...','..cccc..','..cccc..','........'],
  relay: ['...cc...','..cccc..','.cc..cc.','cc....cc','cc....cc','.cc..cc.','..cccc..','...cc...'],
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

const glows = new Map();

function glow(ctx, x, y, radius, color) {
  const key = color + '/' + radius;
  if (!glows.has(key)) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = Math.ceil(radius * 2);
    const light = tile.getContext('2d');
    const gradient = light.createRadialGradient(radius, radius, 0, radius, radius, radius);
    gradient.addColorStop(0, color + '45');
    gradient.addColorStop(.45, color + '1d');
    gradient.addColorStop(1, color + '00');
    light.fillStyle = gradient;
    light.fillRect(0, 0, tile.width, tile.height);
    // Most radii repeat each frame. The seeded room decor uses several one-off sizes.
    if (glows.size >= 96) glows.delete(glows.keys().next().value);
    glows.set(key, tile);
  }
  ctx.drawImage(glows.get(key), Math.round(x - radius), Math.round(y - radius));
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

function strata(ctx, biome, random) {
  if (biome.tone === 'moss') {
    for (const [x, y] of [[58, 171], [288, 74], [850, 448], [950, 299], [151, 475]]) {
      const span = 84 + random() * 62;
      poly(ctx, '#202f32', [[x - 21, y - 26], [x + span * .55, y - 17], [x + span, y + 31], [x + 41, y + 45], [x - 13, y + 37]]);
      for (let i = 0; i < 10; i++) {
        const tx = x + random() * span, ty = y + (random() - .5) * 57;
        if (i % 3) tuft(ctx, tx, ty, 9 + random() * 13, biome);
        else fungus(ctx, tx, ty, 14 + random() * 11, biome);
      }
    }
  } else if (biome.tone === 'glass') {
    for (let i = 0; i < 14; i++) {
      const x = 39 + random() * 924, y = 53 + random() * 452;
      const drift = 60 + random() * 139;
      poly(ctx, '#222334', [[x - drift, y + 23], [x - drift * .34, y + 3], [x + drift * .86, y - 24], [x + drift, y - 12],
        [x + drift * .46, y + 5], [x - drift * .52, y + 30]]);
      line(ctx, x - drift * .68, y + 23, x + drift * .83, y - 16, '#67537178', 2.5);
      shard(ctx, x, y + 7, 14 + random() * 12, biome, .64);
    }
  } else {
    for (const [x, y] of [[124, 149], [851, 286], [300, 437], [641, 106], [905, 458]]) {
      const span = 54 + random() * 62;
      poly(ctx, '#211a25', [[x - 8, y + 3], [x + span, y - 7], [x + span + 18, y + 10], [x + span, y + 29], [x - 13, y + 22]]);
      line(ctx, x - 4, y + 2, x + span, y - 3, '#6c4845', 4);
      for (let i = 1; i < span / 10; i++) {
        const px = x + i * 10;
        line(ctx, px, y + 2, px + 6, y + 20, '#805a55', 3);
        if (i % 2) line(ctx, px + 2, y + 13, px + 2, y + 18, '#dc855b', 2);
      }
    }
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
  strata(ctx, biome, random);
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

  for (let i = 0; i < 157; i++) {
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
    const torso = DIVER.slice(0, 15);
    this.hitTextures = Object.fromEntries(Object.entries(this.textures).map(([id, source]) => {
      const tile = document.createElement('canvas');
      tile.width = source.width;
      tile.height = source.height;
      const hit = tile.getContext('2d');
      hit.filter = 'brightness(1.55)';
      hit.drawImage(source, 0, 0);
      return [id, tile];
    }));
    this.steps = [
      this.textures.player,
      spriteImage([...torso, '....oo.ooo.....', '...oda..o......', '...ooo.........'], DIVER_PALETTE),
      this.textures.player,
      spriteImage([...torso, '...ooo.oo......', '.......odo.....', '........ooo....'], DIVER_PALETTE)
    ];
    this.slide = spriteImage([...DIVER.slice(0, 12), '....oaaddooo...', '....ooaaoo.....', '...oooo.oo.....'], DIVER_PALETTE);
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
    for (const pad of world.pads) this.drawRelay(pad, world);
    if (world.objective.exit) this.drawLift(world.objective, world.elapsed);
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
    if (this.canvas.width < WIDTH && world.stage === 'fight') this.drawGuidance(world, camera);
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
    glow(ctx, x, y - 6, 35, vein.fuse ? '#edbc80' : biome.glow);
    if (vein.fuse) {
      const cx = x - 7, cy = y - 43;
      poly(ctx, '#282031', [[cx - 3, cy - 4], [cx + 17, cy - 4], [cx + 17, cy + 12], [cx - 3, cy + 12]]);
      ctx.fillStyle = '#ffda9b';
      ctx.fillRect(cx + 1, cy, 4, 7);
      ctx.fillRect(cx + 9, cy, 4, 7);
      ctx.fillRect(cx + 3, cy + 5, 8, 4);
    }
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

  drawRelay(pad, world) {
    const ctx = this.ctx, { x, y, complete } = pad;
    const near = Math.hypot(x - world.player.x, y - world.player.y) < 51;
    const tint = complete ? '#b9f5d1' : '#ffd18e';
    circle(ctx, x, y, 51, '#0d121b9a');
    ctx.save();
    ctx.setLineDash(complete ? [] : [5, 6]);
    circle(ctx, x, y, 51, tint + (near ? 'aa' : '68'), 2);
    ctx.restore();
    ctx.lineWidth = 4;
    ctx.strokeStyle = tint;
    if (pad.time > 0) {
      ctx.beginPath();
      ctx.arc(x, y, 49, -Math.PI / 2, -Math.PI / 2 + TAU * pad.time / 2.4);
      ctx.stroke();
    }
    poly(ctx, '#3f3540', [[x - 18, y - 9], [x + 18, y - 9], [x + 21, y + 4], [x + 14, y + 12], [x - 13, y + 12], [x - 21, y + 5]]);
    line(ctx, x - 13, y - 5, x + 13, y - 5, tint, 2);
    line(ctx, x - 11, y + 5, x - 2, y + 5, complete ? tint : '#72646d', 3);
    line(ctx, x + 2, y + 5, x + 11, y + 5, complete ? tint : '#72646d', 3);
    if (near || complete) glow(ctx, x, y, 40, tint);
  }

  drawLift(objective, time) {
    const ctx = this.ctx, { x, y } = objective.exit;
    const open = objective.progress >= objective.target;
    const tint = open ? '#ffe0a2' : '#725a55';
    poly(ctx, '#171922', [[x - 35, y - 24], [x + 35, y - 24], [x + 41, y + 23], [x - 41, y + 23]]);
    line(ctx, x - 33, y - 17, x + 33, y - 17, '#7d6159', 3);
    for (const sign of [-1, 1]) {
      line(ctx, x + sign * 26, y - 17, x + sign * 27, y + 17, '#896855', 4);
      const powered = objective.progress >= (sign === -1 ? 1 : 2);
      ctx.fillStyle = powered ? '#ffe5b2' : '#6f5866';
      ctx.fillRect(x + sign * 31 - 3, y - 5, 6, 6);
    }
    if (!open) {
      for (let i = -2; i <= 2; i++) line(ctx, x + i * 9, y - 15, x + i * 10, y + 16, '#524751', 2);
      return;
    }
    glow(ctx, x, y, 55, tint);
    const offset = this.reducedMotion() ? 0 : Math.round(Math.sin(time * 7) * 3);
    for (let i = 0; i < 2; i++) {
      const y1 = y - 5 + i * 9 + offset;
      line(ctx, x - 9, y1 + 5, x, y1 - 2, tint, 4);
      line(ctx, x, y1 - 2, x + 9, y1 + 5, tint, 4);
    }
  }

  drawGuidance(world, camera) {
    const ctx = this.ctx, w = this.canvas.width;
    const goals = world.objective.exit && world.objective.progress >= world.objective.target ? [world.objective.exit] :
      world.objective.type === 'breach' ? [...world.veins.filter(v => v.fuse && !v.dead), ...world.pickups.filter(p => p.kind === 'fuse')] :
      world.pads.filter(pad => !pad.complete);
    for (const goal of goals) {
      const roomX = goal.x - camera.x;
      if (roomX >= 9 && roomX <= w - 9) continue;
      const direction = roomX < 9 ? -1 : 1;
      const x = direction < 0 ? 13 : w - 13, y = clamp(goal.y + camera.y, 55, this.canvas.height - 55);
      poly(ctx, '#201b2a', [[x - 12, y - 11], [x + 12, y - 11], [x + 12, y + 11], [x - 12, y + 11]]);
      poly(ctx, '#ffd28e', [[x + direction * 8, y], [x - direction * 5, y - 6], [x - direction * 5, y + 6]]);
    }
  }

  drawPickup(item, time) {
    const ctx = this.ctx;
    const { x, y, kind } = item;
    const dy = y + (this.reducedMotion() ? 0 : Math.round(Math.sin(time * 5 + x) * 2));
    shadow(ctx, x, y + 6, kind === 'fuse' ? 12 : 7, 3);
    if (kind === 'fuse') {
      glow(ctx, x, dy, 29, '#ffc68c');
      poly(ctx, '#dca067', [[x - 9, dy - 8], [x - 4, dy - 8], [x - 4, dy + 1], [x + 4, dy + 1],
        [x + 4, dy - 8], [x + 9, dy - 8], [x + 9, dy + 4], [x + 5, dy + 8], [x - 5, dy + 8], [x - 9, dy + 4]]);
      line(ctx, x - 5, dy + 2, x + 5, dy + 2, '#fff1bd', 3);
    } else if (kind === 'ore') {
      poly(ctx, '#d38e57', [[x - 9, dy + 4], [x - 5, dy - 3], [x + 1, dy - 3], [x + 4, dy + 4]]);
      poly(ctx, '#ffd197', [[x - 3, dy + 1], [x + 1, dy - 7], [x + 6, dy - 7], [x + 8, dy + 1]]);
      line(ctx, x - 5, dy + 3, x + 7, dy + 3, '#f8b975', 2);
    } else if (kind === 'hull') {
      ctx.fillStyle = '#e5ffde';
      ctx.fillRect(x - 2, dy - 7, 4, 12);
      ctx.fillRect(x - 6, dy - 3, 12, 4);
    } else {
      line(ctx, x - 4, dy + 5, x + 3, dy - 5, '#82d7bc', 3.5);
      line(ctx, x - 1, dy + 4, x + 5, dy - 4, '#e0ffed', 2);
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
      if (area.kind === 'beam') {
        const alpha = Math.max(.2, 1 - time / area.active);
        ctx.globalAlpha = alpha;
        line(ctx, x, y, area.tx, area.ty, '#f080a963', radius * 2.8);
        line(ctx, x, y, area.tx, area.ty, '#ff8cbd', radius * 1.25);
        line(ctx, x, y, area.tx, area.ty, '#fff0e0', 4);
        ctx.globalAlpha = 1;
        continue;
      }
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
    const reduced = this.reducedMotion();
    if (!reduced) {
      for (const trail of p.trails) {
        ctx.save();
        ctx.globalAlpha = .32 * trail.life / .135;
        ctx.translate(Math.round(trail.x), Math.round(trail.y - 2));
        if (trail.left) ctx.scale(-1, 1);
        ctx.drawImage(this.slide, -21, -15, 42, 28);
        ctx.restore();
      }
    }
    const dashed = p.dashLeft > 0;
    shadow(ctx, p.x, p.y + 12, 17, 6);
    if (p.shield > 0) {
      ctx.save();
      ctx.setLineDash(dashed ? [] : [4, 5]);
      circle(ctx, p.x, p.y + 2, 21, dashed ? '#e9ffc895' : '#f3cc8aa5', dashed ? 2 : 1.5);
      ctx.restore();
    }
    const speed = Math.hypot(p.vx, p.vy);
    const frame = !reduced && speed > 32 ? Math.floor(p.stride * 4) % 4 : 0;
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y - 3));
    if ((dashed ? p.dashX : Math.cos(p.angle)) < 0) ctx.scale(-1, 1);
    if (dashed) ctx.drawImage(this.slide, -20, -15, 40, 31);
    else ctx.drawImage(p.hurtFlash > .09 && !reduced ? this.hitTextures.player : this.steps[frame], -16, -22, 32, 38);
    ctx.restore();

    ctx.save();
    const origin = 8 - p.recoil * (world.weaponId === 'aftercoil' ? 7 : 3);
    ctx.translate(Math.round(p.x + Math.cos(p.angle) * origin), Math.round(p.y - 4 + Math.sin(p.angle) * origin));
    ctx.rotate(p.angle - p.recoil * (world.weaponId === 'aftercoil' ? .15 : .055));
    if (world.weaponId === 'flarebell') {
      poly(ctx, '#171c2a', [[0, -6], [17, -6], [23, -9], [27, -9], [27, 8], [17, 7], [0, 5]]);
      ctx.fillStyle = '#a6845e';
      ctx.fillRect(4, -5, 15, 10);
      ctx.fillStyle = '#f5b46e';
      ctx.fillRect(17, -7, 9, 5);
      ctx.fillRect(17, 2, 9, 5);
    } else if (world.weaponId === 'aftercoil') {
      poly(ctx, '#1c1a2a', [[1, -5], [13, -7], [35, -5], [38, -2], [34, 4], [9, 6], [1, 3]]);
      ctx.fillStyle = '#7f6992';
      ctx.fillRect(10, -5, 22, 9);
      line(ctx, 20, -3, 37, -2, '#d6bef3', 2);
      line(ctx, 19, 2, 34, 2, '#ad86d1', 2);
    } else {
      ctx.fillStyle = '#151b24';
      ctx.fillRect(0, -5, 24, 10);
      ctx.fillStyle = '#739a89';
      ctx.fillRect(5, -4, 12, 8);
      ctx.fillStyle = '#d1f8ca';
      ctx.fillRect(12, -2, 12, 3);
      ctx.fillRect(22, -3, 3, 6);
    }
    if (p.recoil > .72) {
      poly(ctx, world.weapon.color, [[24, -4], [31, -7], [31, -2], [38, 0], [31, 2], [33, 5], [24, 4]]);
    }
    ctx.restore();

    if (world.build.ranks.wisp) {
      const { x, y } = p.lantern;
      const hover = !reduced ? Math.round(Math.sin(world.elapsed * 6) * 3) : 0;
      shadow(ctx, x, y + 4, 10, 3);
      circle(ctx, x, y, 238, '#b4e6ba2a', 1);
      glow(ctx, x, y - 10, 28, '#d4f8ba');
      diamond(ctx, x, y - 12 + hover, 8, '#b6eea8');
      diamond(ctx, x, y - 12 + hover, 4, '#fff6ce');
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
      if (kind === 'boss') this.bossWarning(enemy, world);
      else if (kind === 'bloom') {
        for (let i = 0; i < 5 + world.zone; i++) {
          const a = enemy.angle + i * TAU / (5 + world.zone);
          diamond(ctx, x + Math.cos(a) * 24, y + Math.sin(a) * 24, 4, '#ffc9a6');
        }
      }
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
      const sprite = enemy.hit > .032 && !this.reducedMotion() ? this.hitTextures[kind] : this.textures[kind];
      const width = sprite.width * (kind === 'mite' ? 2.5 : 2.22);
      const height = sprite.height * (kind === 'mite' ? 2.5 : 2.22);
      const bob = this.reducedMotion() ? 0 : Math.round(Math.sin(age * (kind === 'skitter' ? 19 : 6.5) + enemy.phase) * 2.3);
      shadow(ctx, x, y + radius * .6, radius * 1.12, radius * .35);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y + bob));
      if (Math.cos(enemy.angle) < 0) ctx.scale(-1, 1);
      const squash = enemy.rush > 0 ? .70 : enemy.wind > 0 ? .85 : enemy.hit > 0 ? .9 : 1;
      ctx.drawImage(sprite, -width / (2 * squash), -height / 2 * squash, width / squash, height * squash);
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

  bossWarning(enemy, world) {
    const ctx = this.ctx;
    if (enemy.attack === 'beam' || enemy.attack === 'charge' || enemy.attack === 'fan') {
      const angles = enemy.attack === 'beam' && enemy.charged ? [enemy.lock, enemy.lock + Math.PI] :
        enemy.attack === 'fan' ? [enemy.lock - .45, enemy.lock, enemy.lock + .45] : [enemy.lock];
      for (const angle of angles) {
        const beam = world.beamPreview(enemy, angle);
        const length = enemy.attack === 'charge' ? Math.min(1, 200 / Math.hypot(beam.tx - beam.x, beam.ty - beam.y)) : 1;
        const tx = beam.x + (beam.tx - beam.x) * length, ty = beam.y + (beam.ty - beam.y) * length;
        ctx.save();
        ctx.setLineDash([8, 9]);
        line(ctx, beam.x, beam.y, tx, ty, '#f3aaadca', enemy.attack === 'charge' ? 5 : 3);
        ctx.restore();
      }
    } else if (enemy.attack === 'ring' || enemy.attack === 'spiral') {
      const rays = 12 + world.zone * 2 + (enemy.charged ? 4 : 2);
      const gap = enemy.charged ? 3 : 4;
      for (let i = gap; i < rays; i++) {
        const a = enemy.lock + (i - gap / 2) * TAU / rays;
        const r = enemy.radius + 17, x = enemy.x + Math.cos(a) * r, y = enemy.y + Math.sin(a) * r;
        line(ctx, x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8, '#ffd0ac', 2);
      }
    } else {
      const side = enemy.radius + 12;
      for (const t of [-1, 1]) {
        line(ctx, enemy.x - side, enemy.y + t * side, enemy.x - side + 14, enemy.y + t * side, '#ffd1a0', 3);
        line(ctx, enemy.x + side - 14, enemy.y + t * side, enemy.x + side, enemy.y + t * side, '#ffd1a0', 3);
      }
    }
  }

  drawBoss(enemy, world) {
    const ctx = this.ctx, { x, y, age, radius } = enemy;
    const biome = world.biome;
    const time = this.reducedMotion() ? 0 : age;
    const bob = Math.round(Math.sin(time * 3.8) * 4);
    shadow(ctx, x, y + 31, radius * 1.35, 13);
    glow(ctx, x, y, 94, enemy.charged ? '#ff9d6c' : biome.glow);
    if (enemy.exposed > 0) {
      for (const offset of [-.68, .9, 2.45, 4.04]) {
        diamond(ctx, x + Math.cos(offset) * (radius + 13), y + Math.sin(offset) * (radius + 13), 5, '#fff0b3');
      }
    } else circle(ctx, x, y, radius + 13, (enemy.charged ? '#f7a17c' : biome.accent) + '66', 2);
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
      } else if (item.kind === 'fracture') {
        const age = 1 - item.life / item.max;
        const radius = item.radius * (.45 + .55 * age);
        for (let side = 0; side < 10; side++) {
          const angle = side * TAU / 10, half = .15 - age * .085;
          const a = angle - half, b = angle + half;
          line(ctx, item.x + Math.cos(a) * radius, item.y + Math.sin(a) * radius,
            item.x + Math.cos(b) * radius, item.y + Math.sin(b) * radius, item.color, 3 - age);
        }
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
