import { WIDTH, HEIGHT, WALL, TAU, clamp, distance, rng } from './catalog.js';

const LAYOUTS = [
  {
    cover: [[220, 169, 148, 59], [688, 320, 142, 66], [400, 446, 101, 49]],
    tracks: [[79, 119], [228, 119], [385, 257], [665, 257], [813, 432], [928, 432]],
    ore: [[143, 189], [282, 145], [758, 114], [883, 316], [655, 459], [315, 462], [110, 391]],
    cache: [280, 263]
  },
  {
    cover: [[258, 112, 70, 100], [684, 137, 119, 54], [202, 371, 123, 64], [681, 415, 89, 53]],
    tracks: [[87, 144], [229, 144], [385, 272], [566, 321], [721, 287], [916, 287]],
    ore: [[148, 288], [390, 130], [826, 122], [858, 405], [593, 470], [347, 377], [120, 467]],
    cache: [719, 236]
  },
  {
    cover: [[225, 283, 136, 60], [625, 140, 171, 58], [594, 404, 71, 82], [807, 354, 103, 48]],
    tracks: [[100, 429], [338, 429], [480, 360], [480, 224], [562, 122], [907, 122]],
    ore: [[155, 250], [389, 140], [850, 172], [868, 448], [721, 437], [386, 476], [130, 398]],
    cache: [711, 236]
  }
];

export function roomLayout(seed, zone, boss, objective = 'breach') {
  const random = rng(seed + '/landmarks');
  const layout = LAYOUTS[zone];
  const mirrored = random() < .5;
  const xy = ([x, y]) => ({ x: mirrored ? WIDTH - x : x, y });
  const alternates = {
    relay: [[160, 204, 144, 53], [692, 310, 141, 55], [468, 116, 100, 56]],
    crossfire: [[282, 106, 99, 62], [627, 391, 96, 64], [179, 377, 79, 53], [762, 126, 76, 55]]
  };
  const guardianCover = zone === 0 ? [[150, 257, 113, 66], [733, 334, 113, 66]] :
    zone === 1 ? [[274, 225, 70, 116], [690, 231, 74, 119]] : [[193, 332, 122, 56], [701, 367, 108, 59]];
  const cover = (boss ? guardianCover : alternates[objective] ?? layout.cover).map(([x, y, w, h]) => ({
    x: mirrored ? WIDTH - x - w : x, y, w, h
  }));
  const ore = (boss ? [[99, 179], [481, 112], [890, 187], [861, 465], [628, 452], [326, 475], [104, 424]] : layout.ore).map(xy);
  const fusePoints = [[176 + random() * 42, 337 + random() * 70], [809 - random() * 45, 142 + random() * 63]].map(xy);
  const pads = [[232, 340], [770, 218]].map(xy);
  const rails = boss ? [[81, 489], [330, 489], [500, 511], [668, 489], [921, 489]] : objective === 'crossfire' ?
    [[64, 177], [282, 177], [403, 305], [588, 305], [726, 192], [932, 192]] : layout.tracks;
  return {
    cover, ore, fusePoints, pads, rails: rails.map(xy),
    cache: boss ? null : { ...spawnPoint(cover, xy(layout.cache), 20), open: false, amount: 2 }
  };
}

function axisInterval(start, delta, min, max) {
  if (Math.abs(delta) < .0001) return start > min && start < max ? [-Infinity, Infinity] : null;
  const a = (min - start) / delta, b = (max - start) / delta;
  return a < b ? [a, b] : [b, a];
}

export function coverHit(cover, from, to, pad = 0) {
  let impact = null;
  for (const rock of cover) {
    const x = axisInterval(from.x, to.x - from.x, rock.x - pad, rock.x + rock.w + pad);
    if (!x) continue;
    const y = axisInterval(from.y, to.y - from.y, rock.y - pad, rock.y + rock.h + pad);
    if (!y) continue;
    const begin = Math.max(0, x[0], y[0]), end = Math.min(1, x[1], y[1]);
    if (end > begin && (impact === null || begin < impact.time)) impact = { time: begin, rock };
  }
  return impact;
}

export function moveActor(actor, dx, dy, radius, cover) {
  const boundary = WALL + radius;
  const nx = clamp(actor.x + dx, boundary, WIDTH - boundary);
  const ny = clamp(actor.y + dy, boundary, HEIGHT - boundary);
  const x = coverHit(cover, actor, { x: nx, y: actor.y }, radius);
  actor.x += (nx - actor.x) * (x ? Math.max(0, x.time - .015) : 1);
  const y = coverHit(cover, actor, { x: actor.x, y: ny }, radius);
  actor.y += (ny - actor.y) * (y ? Math.max(0, y.time - .015) : 1);
}

const graphs = new WeakMap();

function coverGraph(cover, radius) {
  let byRadius = graphs.get(cover);
  if (!byRadius) {
    byRadius = new Map();
    graphs.set(cover, byRadius);
  }
  if (byRadius.has(radius)) return byRadius.get(radius);
  const vertices = [];
  const margin = radius + 10;
  const boundary = WALL + radius;
  for (const { x, y, w, h } of cover) {
    for (const cx of [x - margin, x + w + margin]) {
      for (const cy of [y - margin, y + h + margin]) {
        const point = { x: cx, y: cy };
        if (cx < boundary || cx > WIDTH - boundary || cy < boundary || cy > HEIGHT - boundary) continue;
        if (!coverHit(cover, point, point, radius + 1)) vertices.push(point);
      }
    }
  }
  const edges = vertices.map(from => vertices.map(to => coverHit(cover, from, to, radius) ? Infinity : distance(from, to)));
  const graph = { vertices, edges };
  byRadius.set(radius, graph);
  return graph;
}

export function coverWaypoint(cover, from, to, radius) {
  if (!coverHit(cover, from, to, radius)) return to;
  const { vertices, edges } = coverGraph(cover, radius);
  const lengths = vertices.map(point => coverHit(cover, point, to, radius) ? Infinity : distance(point, to));
  const visited = new Set();
  for (let n = 0; n < vertices.length; n++) {
    let next = -1;
    for (let i = 0; i < vertices.length; i++) {
      if (!visited.has(i) && Number.isFinite(lengths[i]) && (next < 0 || lengths[i] < lengths[next])) next = i;
    }
    if (next < 0) break;
    visited.add(next);
    for (let i = 0; i < vertices.length; i++) lengths[i] = Math.min(lengths[i], lengths[next] + edges[next][i]);
  }

  let best = to, bestCost = Infinity;
  vertices.forEach((point, i) => {
    const gap = distance(from, point);
    const cost = gap + lengths[i];
    if (gap <= 4 || cost >= bestCost || coverHit(cover, from, point, radius)) return;
    best = point;
    bestCost = cost;
  });
  return best;
}

export function spawnPoint(cover, point, radius, player, safeDistance = 0) {
  const edge = WALL + radius + 11;
  const validate = (x, y) => {
    const next = { x: clamp(x, edge, WIDTH - edge), y: clamp(y, edge, HEIGHT - edge) };
    const touchesCover = cover.some(r => next.x > r.x - radius && next.x < r.x + r.w + radius &&
      next.y > r.y - radius && next.y < r.y + r.h + radius);
    return !touchesCover && (!player || distance(next, player) >= safeDistance) ? next : null;
  };
  const exact = validate(point.x, point.y);
  if (exact) return exact;
  for (let ring = 1; ring < 7; ring++) {
    for (let side = 0; side < 8; side++) {
      const a = side * TAU / 8;
      const next = validate(point.x + Math.cos(a) * ring * 47, point.y + Math.sin(a) * ring * 47);
      if (next) return next;
    }
  }
  return { x: WIDTH / 2, y: HEIGHT / 2 };
}
