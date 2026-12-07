import { rng } from './catalog.js';

const W = 472;
const H = 344;
const S = {
  void: '#111321', deep: '#191b2c', blue: '#252c42', mid: '#333c50',
  top: '#434b5a', rim: '#56606b', light: '#767e7a', face: '#272b3b',
  iron: '#624439', ironLight: '#a26b46', copper: '#d69158', lamp: '#ffd283',
  gold: '#eeae5f', bright: '#fff0bc', kelp: '#42756f', teal: '#69b29a',
  mint: '#9fe3c0', water: '#1c3541', ripple: '#365c62'
};

function polygon(ctx, color, coords) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(coords[0], coords[1]);
  for (let i = 2; i < coords.length; i += 2) ctx.lineTo(coords[i], coords[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function box(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}

function crystal(ctx, x, y, size, reverse = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 18 * reverse, size / 18);
  polygon(ctx, '#233e4c', [-9, 1, -12, -12, -8, -20, -1, -14, 4, -8, 2, 0]);
  polygon(ctx, S.kelp, [-10, -11, -8, -20, -4, -14, -3, -3, -7, -4]);
  polygon(ctx, S.teal, [-5, -4, -8, -20, 2, -28, 9, -20, 7, -3, 2, 1]);
  polygon(ctx, '#38716f', [2, 1, 3, -18, 9, -20, 7, -3]);
  polygon(ctx, S.mint, [-8, -20, 2, -28, 4, -19, 3, -16, -1, -21]);
  box(ctx, '#bce9cb', -1, -20, 1, 10);
  ctx.restore();
}

function veins(ctx, x, y, scale, facing = 1) {
  crystal(ctx, x, y, scale, facing);
  crystal(ctx, x + 14 * scale / 18, y + 2, scale * .57, -facing);
  crystal(ctx, x - 12 * scale / 18, y + 3, scale * .44, facing);
}

function ledge(ctx, x, y, w, depth, seed, colors = S) {
  const r = rng(seed);
  const depthStep = depth * .32 | 0;
  const tip = 7 + (r() * 15 | 0);
  polygon(ctx, colors.deep, [
    x, y + 5, x + w, y, x + w, y + depthStep, x + w - 9, y + depthStep + 12,
    x + w - 16, y + depth - 5, x + w * .73, y + depth, x + w * .5, y + depth - 8,
    x + w * .3, y + depth - 13, x + tip, y + depth - 2, x + 5, y + depth - 13
  ]);
  polygon(ctx, colors.face, [
    x, y + 2, x + w, y + 3, x + w - 9, y + depthStep, x + w * .75, y + depthStep + 5,
    x + w * .53, y + depthStep, x + w * .3, y + depthStep - 5, x + tip, y + depthStep + 4
  ]);
  polygon(ctx, colors.top, [
    x - 3, y + 2, x + 12, y - 8, x + w * .36, y - 8, x + w * .48, y - 14,
    x + w - 18, y - 14, x + w, y - 4, x + w - 9, y + 3, x + w * .67, y + 4, x + w * .39, y + 1, x + 13, y + 7
  ]);
  for (let i = 0; i < w / 5; i++) {
    const offset = 2 + r() * (w - 4);
    const crack = y + depthStep * (.1 + r() * .72);
    box(ctx, i % 2 ? colors.mid : colors.deep, x + offset, crack, 2 + r() * 9, 1 + (i % 6 === 0 ? 2 : 0));
    if (i % 3 === 0) box(ctx, colors.rim, x + offset, y - 5 + r() * 5, 4 + r() * 8, 1);
  }
  box(ctx, colors.mid, x + 10, y + depthStep + 7, tip * .8, 2);
  box(ctx, colors.mid, x + w * .37, y + depthStep - 4, 9, 2);
}

function pine(ctx, x, y, height, palette) {
  const bend = height / 6 | 0;
  polygon(ctx, palette[0], [x - 3, y, x + 2, y - height * .66, x + bend, y - height, x + bend + 3, y - height, x + 6, y]);
  for (let branch = 1; branch <= 4; branch++) {
    const top = y - height * (.17 + branch * .13);
    const width = Math.max(6, height * (.52 - .075 * branch));
    polygon(ctx, branch % 3 ? palette[0] : palette[1], [
      x - width, top + 4, x - width * .83, top - 6, x - width * .22, top - 10, x + 5, top - 13,
      x + width * .66, top - 7, x + width, top, x + width * .4, top + 5, x + 1, top + 3, x - width * .4, top + 7
    ]);
    box(ctx, palette[1], x - width * .6, top - 7, width * .62, 2);
  }
}

function lift(ctx) {
  // A counterweighted gate, with the shaft opening behind it.
  const x = 304, y = 96;
  polygon(ctx, '#171927', [x - 31, y + 140, x - 28, y + 33, x - 3, y + 3, x + 63, y + 3, x + 83, y + 24, x + 83, y + 139]);
  polygon(ctx, '#4c4144', [x - 26, y + 134, x - 24, y + 32, x, y + 7, x + 65, y + 9, x + 80, y + 27, x + 77, y + 138]);
  polygon(ctx, '#776054', [x - 23, y + 30, x, y + 7, x + 65, y + 9, x + 65, y + 15, x + 5, y + 15, x - 19, y + 37]);
  polygon(ctx, '#262437', [x - 7, y + 130, x - 6, y + 47, x + 14, y + 23, x + 53, y + 23, x + 69, y + 43, x + 70, y + 131]);
  polygon(ctx, '#3c333c', [x - 4, y + 127, x - 2, y + 48, x + 16, y + 26, x + 50, y + 26, x + 65, y + 45, x + 67, y + 127]);
  polygon(ctx, '#1c1d2d', [x + 2, y + 125, x + 2, y + 54, x + 19, y + 34, x + 44, y + 34, x + 57, y + 54, x + 58, y + 123]);
  box(ctx, '#302733', x + 5, y + 86, 51, 33);
  for (let i = 0; i < 5; i++) {
    box(ctx, '#534044', x + 6 + i * 10, y + 46, 2, 76);
    box(ctx, '#1b1b24', x + 8 + i * 10, y + 52, 1, 66);
  }
  box(ctx, S.iron, x - 3, y + 53, 65, 7);
  box(ctx, S.ironLight, x - 1, y + 53, 62, 2);
  box(ctx, S.iron, x - 3, y + 104, 65, 8);
  box(ctx, S.copper, x, y + 105, 59, 2);
  box(ctx, S.iron, x + 24, y + 43, 14, 13);
  box(ctx, S.copper, x + 26, y + 45, 10, 8);
  box(ctx, S.lamp, x + 30, y + 47, 2, 4);
  box(ctx, S.iron, x - 25, y + 25, 8, 103);
  box(ctx, '#241d27', x - 25, y + 28, 3, 99);
  box(ctx, S.ironLight, x - 20, y + 25, 2, 103);
  box(ctx, S.iron, x + 78, y + 28, 7, 102);
  box(ctx, S.ironLight, x + 78, y + 28, 2, 100);
  box(ctx, '#3c3036', x - 33, y + 126, 117, 12);
  box(ctx, '#8f644f', x - 31, y + 126, 114, 3);
  box(ctx, '#271f2d', x - 33, y + 135, 117, 3);
  box(ctx, S.iron, x + 7, y + 19, 45, 3);
  box(ctx, S.copper, x + 30, y + 18, 8, 2);
  for (const n of [x - 18, x - 1, x + 66, x + 79]) {
    box(ctx, S.ironLight, n, y + 127, 3, 2);
    box(ctx, '#262231', n, y + 132, 2, 2);
  }
}

export const DIVER = [
  '......ooo......','.....offfo.....','....offfffo....','....offfffdo...','...offgccgdo...',
  '...odgcccgo....','....ooocggo....','..ooaaoooo.....','..oaAafaAoo....','..oaAAaAadooo..',
  '...oaAAaadoop..','....oaadddgppo.','....oaddapoopo.','...oaaodoo.oo..','...oaoooo......',
  '...oao.odo.....','...ooo.ooo.....','..ooo..ooo.....'
];
export const DIVER_PALETTE = { o: '#121421', a: '#855442', A: '#b07551', d: '#9d6847', f: '#e2ac65', g: '#52837e', c: '#afe0bf', p: '#566871' };

function diver(ctx, x, y, size) {
  box(ctx, '#1d1c2a', x + 1, y + 17 * size, 16 * size, size * 2);
  DIVER.forEach((row, ry) => [...row].forEach((pixel, rx) => {
    if (DIVER_PALETTE[pixel]) box(ctx, DIVER_PALETTE[pixel], x + rx * size, y + ry * size, size, size);
  }));
}

function cable(ctx, color, from, to, slack = 10) {
  const [x, y] = from;
  const [tx, ty] = to;
  for (let i = 0; i <= Math.abs(tx - x); i++) {
    const t = i / Math.max(1, Math.abs(tx - x));
    box(ctx, color, x + (tx - x) * t, y + (ty - y) * t + Math.sin(t * Math.PI) * slack, 1, 2);
  }
}

function lamp(ctx, x, y, lit = true) {
  box(ctx, '#241e28', x - 2, y - 6, 16, 5);
  box(ctx, S.ironLight, x, y - 5, 12, 3);
  box(ctx, S.iron, x + 1, y - 2, 10, 15);
  box(ctx, '#604336', x - 1, y + 10, 14, 3);
  box(ctx, lit ? S.gold : '#a66e50', x + 3, y - 1, 6, 10);
  box(ctx, lit ? S.bright : S.gold, x + 4, y, 3, 7);
  box(ctx, S.gold, x + 2, y + 10, 8, 2);
}

function drawVista(ctx) {
  const random = rng('the-lift');
  box(ctx, S.void, 0, 0, W, H);
  polygon(ctx, '#1d2032', [0, 72, 34, 62, 77, 66, 112, 43, 148, 46, 165, 29, 214, 29, 226, 45,
    270, 50, 291, 62, 330, 67, 372, 82, 472, 74, 472, 267, 0, 267]);
  polygon(ctx, '#292f44', [0, 127, 34, 135, 47, 106, 66, 102, 87, 115, 95, 110, 114, 81, 133, 114,
    166, 115, 185, 137, 197, 122, 223, 121, 257, 140, 272, 133, 290, 158, 316, 144, 345, 113,
    377, 104, 400, 118, 430, 105, 455, 119, 472, 115, 472, 250, 0, 250]);
  polygon(ctx, '#343a50', [0, 157, 28, 161, 32, 183, 30, 215, 64, 218, 82, 185, 94, 178, 101, 165, 119, 166, 123, 210,
    166, 195, 173, 173, 189, 168, 195, 191, 244, 198, 267, 174, 284, 178, 295, 216, 472, 216, 472, 259, 0, 260]);
  for (let i = 0; i < 44; i++) {
    const x = random() * W, y = 41 + random() * 181;
    box(ctx, i % 4 ? '#3c4257' : '#4c5966', x, y, 2 + random() * 11, i % 4 ? 1 : 2);
  }
  for (const [x, y, h] of [[37, 222, 43], [92, 232, 54], [139, 221, 67], [181, 221, 39], [217, 218, 48], [260, 220, 57]]) {
    pine(ctx, x, y, h, ['#29353f', '#3a484d']);
  }
  box(ctx, S.water, 0, 216, W, 128);
  for (let i = 0; i < 113; i++) {
    const x = random() * W, y = 222 + random() * 119;
    box(ctx, i % 5 === 0 ? '#416a70' : '#2b4855', x, y, 2 + random() * (3 + (y - 206) * .17), 1);
  }
  ledge(ctx, -38, 178, 147, 54, 'left');
  ledge(ctx, 41, 200, 86, 32, 'low ledge');
  ledge(ctx, 371, 156, 130, 65, 'high ledge');
  ledge(ctx, 242, 226, 230, 68, 'lift ledge');
  ledge(ctx, 186, 258, 134, 58, 'ramp');
  ledge(ctx, 137, 282, 131, 45, 'low ramp');
  ledge(ctx, 94, 309, 110, 46, 'lower shelf');
  ledge(ctx, -31, 296, 116, 74, 'fore left');
  ledge(ctx, 365, 308, 111, 43, 'fore right');
  ledge(ctx, 402, 266, 78, 60, 'right bump');

  for (const [x, y, n, dir] of [[30,169,11,1],[91,200,10,-1],[52,292,30,-1],[10,304,15,1],[414,150,26,1],[439,172,15,-1],[437,269,25,-1],[396,303,18,1],[267,222,10,-1],[206,270,9,-1]]) {
    veins(ctx, x, y, n, dir);
  }

  lift(ctx);
  cable(ctx, '#151623', [197, 0], [411, 76], 41);
  cable(ctx, '#483b48', [198, 2], [409, 78], 41);
  cable(ctx, '#171523', [284, 16], [471, 72], 30);
  cable(ctx, '#4b454d', [285, 16], [471, 73], 30);
  box(ctx, '#5e4241', 407, 75, 5, 61);
  box(ctx, S.ironLight, 407, 75, 1, 61);
  cable(ctx, '#6c5146', [414, 129], [464, 158], 7);

  // Rails and sleepers follow the ledges toward the entrance.
  for (let i = 0; i < 15; i++) {
    const y = 211 + i * 7;
    const x = 334 - i * 14;
    const spread = 14 + i * 2.1;
    polygon(ctx, '#393138', [x - 6, y, x + spread + 5, y + 2, x + spread + 2, y + 6, x - 11, y + 4]);
    box(ctx, '#785b4d', x - 2, y, spread + 3, 1);
  }
  for (let rail = 0; rail < 2; rail++) {
    const sx = 339 + rail * 14, sy = 211;
    const ex = 134 + rail * 46, ey = 315;
    polygon(ctx, '#675451', [sx - 2, sy, sx + 1, sy, ex + 1, ey, ex - 4, ey + 1]);
    polygon(ctx, '#aa7a58', [sx - 1, sy, sx + 1, sy, ex + 1, ey - 1, ex - 1, ey - 1]);
  }
  polygon(ctx, '#32374a', [317, 210, 355, 210, 369, 234, 334, 241, 305, 234]);
  for (let i = 0; i < 9; i++) box(ctx, i % 2 ? '#44464e' : '#554e51', 320 + i * 4, 226, 2, 8);

  box(ctx, '#1b1c2b', 294, 177, 9, 46);
  box(ctx, '#785950', 295, 175, 3, 47);
  box(ctx, S.copper, 296, 174, 16, 2);
  box(ctx, '#302331', 298, 180, 12, 3);
  lamp(ctx, 304, 180);
  lamp(ctx, 387, 177);
  box(ctx, '#4c3b3d', 388, 190, 4, 34);
  for (const [x, y] of [[157, 274], [259, 237], [416, 231]]) {
    box(ctx, '#1a1c2a', x - 2, y + 7, 21, 3);
    box(ctx, '#77514b', x, y, 16, 8);
    box(ctx, '#af7455', x, y - 1, 16, 3);
    box(ctx, '#3c2e35', x + 3, y, 2, 8);
    box(ctx, '#3c2e35', x + 12, y, 2, 8);
    box(ctx, S.copper, x + 8, y + 3, 2, 2);
  }

  diver(ctx, 229, 239, 2);

  // Overhead rock masks separate the entry light from the open cavern.
  polygon(ctx, '#10121e', [0, 0, 472, 0, 472, 68, 442, 75, 428, 64, 391, 53, 374, 30, 352, 33,
    329, 20, 282, 30, 261, 21, 237, 18, 217, 30, 200, 12, 151, 27, 137, 20, 112, 36, 93, 28,
    77, 51, 49, 40, 26, 62, 0, 47]);
  polygon(ctx, '#171a2a', [0, 14, 38, 5, 73, 12, 64, 27, 49, 32, 37, 49, 11, 42, 0, 51]);
  polygon(ctx, '#1b1f32', [455, 12, 472, 7, 472, 70, 451, 66, 425, 44, 393, 34, 387, 24, 429, 32]);
  polygon(ctx, '#131727', [0, 303, 22, 315, 48, 310, 65, 319, 90, 325, 103, 344, 0, 344]);
  polygon(ctx, '#151928', [472, 298, 456, 299, 437, 319, 414, 317, 394, 331, 376, 344, 472, 344]);
}

export class Vista {
  constructor(canvas) {
    canvas.width = W;
    canvas.height = H;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.base = document.createElement('canvas');
    this.base.width = W;
    this.base.height = H;
    drawVista(this.base.getContext('2d'));
    this.time = -1;
    this.draw(0, true);
  }

  draw(now, reduced) {
    const tick = reduced ? 0 : Math.floor(now / 140);
    if (tick === this.time) return;
    this.time = tick;
    const ctx = this.ctx;
    ctx.drawImage(this.base, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const [x, y, r, color] of [[310, 183, 71, '#64371c'], [393, 181, 51, '#5c351f'], [57, 285, 53, '#154b49'], [245, 250, 35, '#3d2b13']]) {
      const bloom = ctx.createRadialGradient(x, y, 1, x, y, r);
      bloom.addColorStop(0, color);
      bloom.addColorStop(1, color + '00');
      ctx.globalAlpha = .73 + .12 * Math.sin(tick * .31 + x);
      box(ctx, bloom, x - r, y - r, r * 2, r * 2);
    }
    ctx.restore();
    const r = rng('spores');
    for (let i = 0; i < 31; i++) {
      const x = r() * W, y = 54 + r() * 254, phase = r() * 9;
      const x2 = x + Math.sin(tick * .1 + phase) * 5, y2 = y + Math.sin(tick * .09 + phase) * 13;
      if (Math.sin(tick * .15 + phase * 2) < .05) continue;
      box(ctx, i % 3 ? '#778b7b' : '#d69559', x2, y2, i % 3 ? 1 : 2, 1);
    }
    if (tick % 7 > 3) box(ctx, '#fbd084', 338, 138, 1, 2);
  }
}
