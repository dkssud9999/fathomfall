import { WEAPONS, RELICS, SCHOOLS, LINKS, ROUTES, FORGE, BIOMES } from './catalog.js';
import { icon } from './scene.js';

const num = new Intl.NumberFormat('en');
export const points = value => num.format(value);
export const clock = seconds => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
export const buttonIcon = (id, label) => icon(id) + '<span>' + label + '</span>';
const roman = ['I', 'II', 'III'];

function heading(eyebrow, title, description = '', closable = false) {
  return '<header class="panel-heading">' +
    (eyebrow ? '<div class="eyebrow">' + eyebrow + '</div>' : '') +
    '<h2 id="panel-title">' + title + '</h2>' +
    (description ? '<p>' + description + '</p>' : '') +
    (closable ? '<button class="icon-button panel-close" data-action="close" aria-label="Close">' + icon('cross') + '</button>' : '') +
    '</header>';
}

function weaponCard([id, weapon], current) {
  const stats = id === 'spindle' ? ['Fast', 'Focused'] : id === 'flarebell' ? ['Mid-range', 'Spread'] : ['Heavy', 'Piercing'];
  return '<button class="option-card weapon-card" style="--item:' + weapon.color + '" data-action="weapon" data-id="' + id +
    '" aria-pressed="' + (current === id) + '"><span class="option-glyph">' + icon(weapon.glyph) + '</span>' +
    '<span class="option-detail"><span class="option-meta">' + weapon.type + '</span>' +
    '<strong>' + weapon.name + '</strong><span class="option-description">' + weapon.description + '</span></span>' +
    '<span class="option-traits">' + stats.map(stat => '<span>' + stat + '</span>').join('') + '</span></button>';
}

export function loadoutPanel(config) {
  const { daily, seed, weapon, record } = config;
  return heading(daily ? 'Daily dive' : 'New descent', 'Choose your rig',
    daily ? 'One shared seed. The chambers and route choices reset each day at 00:00 UTC.' : '', true) +
    '<div class="option-grid loadout-grid">' + Object.entries(WEAPONS).map(entry => weaponCard(entry, weapon)).join('') + '</div>' +
    '<div class="panel-actions loadout-actions">' +
    '<label class="seed-input"><span>Run seed</span><input id="run-seed" aria-describedby="seed-error" type="text" value="' + seed +
    '" placeholder="Random" maxlength="12" spellcheck="false" autocomplete="off"' + (daily ? ' readonly' : '') + '></label>' +
    (record ? '<span class="daily-record">Daily best <b>' + points(record.score) + '</b></span>' : '') +
    '<button class="button primary" data-action="start">' + buttonIcon('play', 'Enter the Mosswell') + '<kbd>↵</kbd></button></div>' +
    '<p class="seed-error" id="seed-error" role="status" hidden>Use 4–12 letters or numbers.</p>';
}

export function relicBoard(world, boardSelection = -1, replacement = false) {
  const lines = world.build.edges.map(({ from, to, school }) => {
    const vertical = to - from === 3;
    return '<i style="--link:' + SCHOOLS[school].color + ';--column:' + (from % 3) + ';--row:' + Math.floor(from / 3) +
      '" class="socket-link ' + (vertical ? 'vertical' : 'horizontal') + '"></i>';
  }).join('');
  const cells = world.relics.map((slot, index) => {
    const item = slot ? RELICS[slot.id] : null;
    const color = item ? SCHOOLS[item.school].color : '#56726a';
    const title = item ? item.name + ' · Rank ' + slot.rank + '. ' + item.description : 'Empty socket ' + (index + 1);
    return '<button class="socket ' + (item ? 'occupied' : 'empty') + (boardSelection === index ? ' selected' : '') +
      '" style="--item:' + color + '" data-action="socket" data-index="' + index + '" title="' + title +
      '" aria-label="' + (replacement ? 'Replace ' : '') + title + '">' +
      (item ? icon(item.glyph) + '<small>' + roman[slot.rank - 1] + '</small>' : '<span aria-hidden="true">·</span>') + '</button>';
  }).join('');
  const totals = Object.entries(world.build.counts).filter(([, n]) => n).map(([id, n]) =>
    '<span style="color:' + SCHOOLS[id].color + '">' + SCHOOLS[id].name + ' ×' + n + '</span>').join('');
  const effects = [...world.build.active].map(name => '<span class="fusion">' + icon('fork') + name + '</span>').join('');
  const selected = world.relics[boardSelection];
  return '<div class="circuit"><div class="circuit-graphic"><div class="socket-grid">' + lines + cells + '</div></div>' +
    '<div class="circuit-copy"><h3>Relic circuit</h3>' +
    (replacement ? '<p>Choose a socket to replace.</p>' : selected ?
      '<p><b>' + RELICS[selected.id].name + '</b> · ' + RELICS[selected.id].description + '</p>' :
      '<p>Choose two sockets to move or swap relics.</p>') +
    (totals || effects ? '<div class="circuit-totals">' + totals + effects + '</div>' : '') + '</div></div>';
}

export function draftPanel(world, replacement) {
  const current = replacement ? RELICS[replacement] : null;
  const choices = world.offers.map((id, index) => {
    const item = RELICS[id], school = SCHOOLS[item.school];
    const rank = (world.build.ranks[id] ?? 0) + 1;
    const chosen = id === replacement;
    return '<button class="option-card relic-card' + (chosen ? ' chosen' : '') + '" style="--item:' + school.color +
      '" data-action="relic" data-id="' + id + '"' + (current && !chosen ? ' disabled' : '') + '>' +
      '<span class="option-glyph">' + icon(item.glyph) + '</span><kbd>' + (index + 1) + '</kbd>' +
      '<span class="option-detail"><span class="option-meta">' + school.name + ' · ' + (rank === 1 ? 'New relic' : 'Rank ' + roman[rank - 1]) + '</span>' +
      '<strong>' + item.name + '</strong><span class="option-description">' + item.description + '</span></span></button>';
  }).join('');
  return heading(world.returnFromDraft === 'camp' ? 'Forge' : 'Charge level ' + world.level,
    current ? 'Place ' + current.name : 'Take a relic',
    current ? 'Your circuit is full. Replace an installed relic or go back to the draft.' : 'Matching relics link when their sides touch.') +
    '<div class="option-grid">' + choices + '</div>' +
    '<div class="panel-bottom">' + relicBoard(world, -1, Boolean(current)) +
    (current ? '<button class="button ghost small" data-action="cancel-replace">Back to draft</button>' : '') + '</div>';
}

export function campPanel(world, boardSelection) {
  const zone = BIOMES[Math.floor((world.depth + 1) / 2)];
  const next = zone.rooms[(world.depth + 1) % 2];
  const routeChoices = world.routes.map((id, index) => {
    const route = ROUTES[id];
    const color = id === 'grove' ? '#ade5ad' : id === 'vein' ? '#ffbd8f' : '#c8b6f4';
    return '<button class="route-card" style="--item:' + color + '" data-action="route" data-id="' + id + '">' +
      '<span class="option-glyph">' + icon(route.glyph) + '</span><span><strong>' + route.name + '</strong>' +
      '<small>' + route.description + '</small></span><kbd>' + (index + 1) + '</kbd></button>';
  }).join('');
  const forgeOptions = Object.entries(FORGE).map(([id, item]) => {
    const bought = world.bought.has(id);
    const disabled = bought || world.ore < item.price || (id === 'repair' && world.player.hp === world.player.maxHp);
    return '<button class="forge-option" data-action="forge" data-id="' + id + '"' + (disabled ? ' disabled' : '') + '>' +
      '<span class="forge-name">' + icon(item.glyph) + '<span><strong>' + item.name + '</strong><small>' + item.description + '</small></span></span>' +
      '<span class="forge-price">' + (bought ? icon('check') : icon('prism') + item.price) + '</span></button>';
  }).join('');
  return heading('Chamber ' + (world.depth + 1) + ' cleared', 'The way down', 'Next chamber · ' + next) +
    '<div class="camp-columns"><section><h3>Choose a route</h3><div class="routes">' + routeChoices + '</div></section>' +
    '<section><div class="forge-heading"><h3>Forge</h3><span>' + icon('prism') + world.ore + ' ore</span></div>' +
    '<div class="forge-options">' + forgeOptions + '</div></section></div>' +
    '<div class="panel-bottom">' + relicBoard(world, boardSelection) + '</div>';
}

export function pausePanel(world, boardSelection) {
  return heading('Chamber ' + (world.depth + 1) + ' / 6', 'Descent paused', world.roomName) +
    '<div class="panel-bottom pause-board">' + relicBoard(world, boardSelection) + '</div>' +
    '<div class="pause-actions"><button class="button primary" data-action="resume">' + buttonIcon('play', 'Resume descent') + '</button>' +
    '<button class="button ghost" data-action="controls">Controls</button><button class="button text-button" data-action="quit">End run</button></div>';
}

export function quitPanel() {
  return heading('', 'End this descent?', 'The current run will be discarded.') +
    '<div class="panel-actions"><button class="button ghost" data-action="back-pause">Back</button>' +
    '<button class="button danger" data-action="menu">End run</button></div>';
}

export function resultPanel(world, record) {
  const cause = world.deadBy ? 'Hull lost to ' + world.deadBy + '.' : '';
  const data = [['Score', points(world.score)], ['Chambers', (world.depth + (world.won ? 1 : 0)) + ' / 6'],
    ['Creatures', points(world.kills)], ['Time', clock(world.elapsed)]];
  const stats = data.map(([label, value]) => '<div><span>' + label + '</span><strong>' + value + '</strong></div>').join('');
  const relics = world.relics.filter(Boolean).map(slot => {
    const relic = RELICS[slot.id], school = SCHOOLS[relic.school];
    return '<span style="--item:' + school.color + '" title="' + relic.description + '">' + icon(relic.glyph) + relic.name + ' ' + roman[slot.rank - 1] + '</span>';
  }).join('');
  return heading(record ? 'Personal best' : world.daily ? 'Daily dive' : world.won ? 'Descent complete' : 'Run ended',
    world.won ? 'Heart of the deep' : 'The cavern holds', world.won ? 'All three guardians fell. You made it through ' + BIOMES[2].name + '.' : cause) +
    '<div class="result-stats">' + stats + '</div>' +
    (relics ? '<div class="result-loadout"><h3>' + world.weapon.name + ' build</h3><div>' + relics + '</div></div>' : '') +
    '<div class="result-seed"><span>Seed <b>' + world.seed + '</b></span><button class="text-button" data-action="copy">Copy seed link</button></div>' +
    '<div class="panel-actions result-actions"><button class="button ghost" data-action="menu">Title screen</button>' +
    '<button class="button ghost" data-action="replay">Replay seed</button>' +
    '<button class="button primary" data-action="loadout">' + buttonIcon('play', 'New descent') + '</button></div>';
}

function controlRows(rows) {
  return rows.map(([name, keys]) => '<div class="control-row"><strong>' + name + '</strong><div>' +
    keys.map(value => '<kbd>' + value + '</kbd>').join('') + '</div></div>').join('');
}

export function controlsPanel(audio, reduced) {
  return heading('', 'Controls', '', true) +
    '<div class="control-columns"><section><h3>Mouse &amp; keyboard</h3>' + controlRows([
      ['Move', ['W', 'A', 'S', 'D', 'or', '↑ ↓ ← →']],
      ['Aim & fire', ['Mouse', 'Hold click']],
      ['Dash', ['Shift', 'or', 'Space']],
      ['Auto-fire', ['F']], ['Take the lift', ['E']], ['Pause', ['Esc']]
    ]) + '</section><section><h3>Touch</h3>' + controlRows([
      ['Move', ['Left stick']], ['Aim & fire', ['Automatic']], ['Dash', ['Right button']], ['Pause', ['Top bar']]
    ]) + '<p>Dash through hostile shots. Shoot crystal veins for ore and spend it at the forge.</p></section></div>' +
    '<div class="settings-row"><button class="setting" data-action="sound" aria-pressed="' + audio + '">Audio <span>' + (audio ? 'On' : 'Off') +
    '</span></button><button class="setting" data-action="effects" aria-pressed="' + reduced + '">Reduced effects <span>' +
    (reduced ? 'On' : 'Off') + '</span></button></div>';
}

export function guidePanel(tab) {
  const field = '<div class="guide-zones">' + BIOMES.map((biome, index) =>
    '<article style="--item:' + biome.accent + '"><div class="zone-mark">' + icon(['leaf', 'prism', 'flame'][index]) +
    '</div><div><h3>' + biome.name + '</h3><p>' + biome.rooms.join(' · ') + '</p><span>Guardian · ' + biome.boss + '</span></div></article>').join('') +
    '</div><ul class="field-notes"><li>Move toward the mint charge drops to level up. After combat, drops drift to you.</li>' +
    '<li>Amber ore pays for repairs, permanent weapon tuning within the run, or a fresh relic draft.</li>' +
    '<li>Each lift lets you pick a route for the next chamber. Pick according to your hull, ore, and build.</li></ul>';
  const relics = '<div class="guide-schools">' + Object.entries(SCHOOLS).map(([id, school]) =>
    '<section style="--item:' + school.color + '"><h3>' + icon(school.glyph) + school.name + '</h3><p>' + school.bonus + '</p>' +
    Object.values(RELICS).filter(item => item.school === id).map(item => '<article><strong>' + item.name + '</strong><span>' + item.description + '</span></article>').join('') +
    '</section>').join('') + '</div><div class="guide-links"><h3>Special links</h3>' +
    LINKS.map(link => '<p><strong>' + link.name + '</strong> · ' + link.pair.map(id => RELICS[id].name).join(' + ') + '. ' + link.description + '</p>').join('') + '</div>';
  return heading('', 'Field guide', '', true) +
    '<nav class="panel-tabs" aria-label="Field guide sections"><button data-action="guide-tab" data-id="field" aria-pressed="' + (tab === 'field') + '">Chambers</button>' +
    '<button data-action="guide-tab" data-id="relics" aria-pressed="' + (tab === 'relics') + '">Relics</button></nav>' + (tab === 'field' ? field : relics);
}
