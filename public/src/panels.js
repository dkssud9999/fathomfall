import { WEAPONS, RELICS, SCHOOLS, LINKS, ROUTES, FORGE, BIOMES, circuit, suggestSocket } from './catalog.js';
import { t, catalogText, biomeText, getLanguage, defeatText } from './locale.js';
import { icon } from './scene.js';

const numberFormats = { en: new Intl.NumberFormat('en'), ko: new Intl.NumberFormat('ko') };
export const points = value => numberFormats[getLanguage()].format(value);
export const clock = seconds => String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
const buttonIcon = (id, label) => icon(id) + '<span>' + label + '</span>';
const roman = ['I', 'II', 'III'];
const relic = id => catalogText('relic', id, RELICS[id]);
const school = id => catalogText('school', id, SCHOOLS[id]);
export const weapon = id => catalogText('weapon', id, WEAPONS[id]);
export const roomName = world => world.route ?
  catalogText('route', world.routeId, world.route).name : biomeText(world.zone).rooms[world.depth % 2];

function heading(eyebrow, title, description = '', closable = false) {
  return '<header class="panel-heading">' +
    (eyebrow ? '<div class="eyebrow">' + eyebrow + '</div>' : '') +
    '<h2 id="panel-title">' + title + '</h2>' +
    (description ? '<p>' + description + '</p>' : '') +
    (closable ? '<button class="icon-button panel-close" data-action="close" aria-label="' + t('close') + '">' + icon('cross') + '</button>' : '') +
    '</header>';
}

function weaponCard(id, current) {
  const item = weapon(id);
  return '<button class="option-card weapon-card" style="--item:' + item.color + '" data-action="weapon" data-id="' + id +
    '" aria-pressed="' + (current === id) + '"><span class="option-glyph">' + icon(item.glyph) + '</span>' +
    '<span class="option-detail"><span class="option-meta">' + item.type + '</span>' +
    '<strong>' + item.name + '</strong><span class="option-description">' + item.description + '</span></span></button>';
}

export function loadoutPanel(config) {
  const { daily, seed, weapon: current, record } = config;
  return heading(daily ? t('daily') : '', t('chooseRig'), daily ? t('dailyRules') : '', true) +
    '<div class="option-grid loadout-grid">' + Object.keys(WEAPONS).map(id => weaponCard(id, current)).join('') + '</div>' +
    '<div class="panel-actions loadout-actions">' +
    '<label class="seed-input"><span>' + t('seed') + '</span><input id="run-seed" aria-describedby="seed-error" type="text" value="' + seed +
    '" placeholder="' + t('seedRandom') + '" maxlength="12" spellcheck="false" autocomplete="off"' + (daily ? ' readonly' : '') + '></label>' +
    (record ? '<span class="daily-record">' + t('dailyBest') + ' <b>' + points(record.score) + '</b></span>' : '') +
    '<button class="button primary" data-action="start">' + buttonIcon('play', t('enter')) + '<kbd>↵</kbd></button></div>' +
    '<p class="seed-error" id="seed-error" role="status" hidden>' + t('seedError') + '</p>';
}

export function relicBoard(world, boardSelection = -1, pending = null) {
  const full = world.relics.every(Boolean);
  const suggested = pending ? suggestSocket(world.relics, pending) : -1;
  const lines = world.build.edges.map(({ from, to, school: group, fusion }) => {
    const vertical = to - from === 3;
    return '<i style="--link:' + (fusion ? '#ffcf87' : SCHOOLS[group].color) + ';--column:' + (from % 3) + ';--row:' + Math.floor(from / 3) +
      '" class="socket-link ' + (vertical ? 'vertical' : 'horizontal') + (fusion ? ' fused' : '') + '"></i>';
  }).join('');
  const cells = world.relics.map((slot, index) => {
    const item = slot ? relic(slot.id) : null;
    const color = item ? SCHOOLS[item.school].color : '#505966';
    const title = item ? item.name + ' · ' + t('rank', { rank: slot.rank }) + '. ' + item.description : t('emptySocket', { slot: index + 1 });
    const label = pending && item ? t('circuitReplacement', { name: title }) : title;
    return '<button class="socket ' + (item ? 'occupied' : 'empty') + (boardSelection === index ? ' selected' : '') +
      (suggested === index ? ' suggested' : '') + '" style="--item:' + color + '" data-action="socket" data-index="' + index +
      '" title="' + label + '" aria-label="' + label + '"' + (pending && item && !full ? ' disabled' : '') + '>' +
      (item ? icon(item.glyph) + '<small>' + roman[slot.rank - 1] + '</small>' : '<span aria-hidden="true">·</span>') + '</button>';
  }).join('');
  const totals = Object.entries(world.build.counts).filter(([, n]) => n).map(([id, n]) =>
    '<span style="color:' + SCHOOLS[id].color + '">' + school(id).name + ' ×' + n + '</span>').join('');
  const effects = [...world.build.active].map(id => '<span class="fusion">' + icon('fork') + catalogText('fusion', id, { name: id }).name + '</span>').join('');
  const selected = world.relics[boardSelection];
  return '<div class="circuit"><div class="circuit-graphic"><div class="socket-grid">' + lines + cells + '</div></div>' +
    '<div class="circuit-copy"><h3>' + t('circuit') + '</h3>' +
    (pending ? '<p>' + t(full ? 'circuitChooseReplace' : 'fitSocket') + '</p>' : selected ?
      '<p><b>' + relic(selected.id).name + '</b> · ' + relic(selected.id).description + '</p>' :
      '<p>' + t('circuitMove') + '</p>') +
    (totals || effects ? '<div class="circuit-totals">' + totals + effects + '</div>' : '') + '</div></div>';
}

function placementPreview(world, id) {
  const index = suggestSocket(world.relics, id);
  if (index === -1 || world.build.ranks[id]) return { index: -1, label: '' };
  const group = RELICS[id].school;
  const projected = [...world.relics];
  projected[index] = { id, rank: 1 };
  const next = circuit(projected);
  const newFusion = [...next.active].find(name => !world.build.active.has(name));
  const count = next.counts[group] - world.build.counts[group];
  if (!newFusion && !count) return { index, label: '' };
  const effect = newFusion ? catalogText('fusion', newFusion, { name: newFusion }).name : school(group).name + ' +' + count;
  return { index, label: t('circuitPreview', { slot: index + 1, effect }) };
}

export function draftPanel(world, replacement) {
  const current = replacement ? relic(replacement) : null;
  const choices = world.offers.map((id, index) => {
    const item = relic(id), family = school(item.school);
    const rank = (world.build.ranks[id] ?? 0) + 1;
    const chosen = id === replacement;
    const preview = placementPreview(world, id);
    return '<button class="option-card relic-card' + (chosen ? ' chosen' : '') + '" style="--item:' + family.color +
      '" data-action="relic" data-id="' + id + '" data-preview-slot="' + preview.index + '"' + (current && !chosen ? ' disabled' : '') + '>' +
      '<span class="option-glyph">' + icon(item.glyph) + '</span><kbd>' + (index + 1) + '</kbd>' +
      '<span class="option-detail"><span class="option-meta">' + family.name + ' · ' + (rank === 1 ? t('newRelic') : t('rank', { rank })) + '</span>' +
      '<strong>' + item.name + '</strong><span class="option-description">' + item.description + '</span></span>' +
      (preview.label ? '<span class="placement-preview">' + preview.label + '</span>' : '') + '</button>';
  }).join('');
  return heading('', current ? t('fitRelic', { name: current.name }) : t('takeRelic'),
    current && world.relics.every(Boolean) ? t('circuitFull') : current ? '' : t('circuitTight')) +
    '<div class="draft-workbench"><div class="option-grid">' + choices + '</div>' +
    '<div class="draft-circuit">' + relicBoard(world, -1, replacement) +
    (current ? '<button class="button ghost small" data-action="cancel-replace">' + t('returnDraft') + '</button>' : '') + '</div></div>';
}

export function campPanel(world, boardSelection) {
  const zone = biomeText(Math.floor((world.depth + 1) / 2));
  const guardian = world.routes[0] === 'guardian';
  const next = guardian ? zone.rooms[1] : zone.name;
  const routeChoices = guardian ?
    '<button class="route-card guardian-route" data-action="route" data-id="guardian">' + icon('down') +
    '<strong>' + t('challengeGuardian', { name: zone.boss }) + '</strong><kbd>1</kbd></button>' :
    world.routes.map((id, index) => {
      const route = catalogText('route', id, ROUTES[id]);
      return '<button class="route-card" data-action="route" data-id="' + id + '">' + icon(route.glyph) +
        '<span><strong>' + route.name + '</strong><small>' + route.description + '</small></span><kbd>' + (index + 1) + '</kbd></button>';
    }).join('');
  const forgeOptions = Object.entries(FORGE).map(([id, entry]) => {
    const item = catalogText('forge', id, entry);
    const bought = world.bought.has(id) || (id === 'temper' && world.tempers);
    const disabled = bought || world.bought.size > 0 || world.ore < item.price || (id === 'repair' && world.player.hp === world.player.maxHp);
    const detail = id === 'temper' ? weapon(world.weaponId).tuning : item.description;
    return '<button class="forge-option" data-action="forge" data-id="' + id + '"' + (disabled ? ' disabled' : '') + '>' +
      '<span class="forge-name">' + icon(item.glyph) + '<span><strong>' + item.name + '</strong><small>' + detail + '</small></span></span>' +
      '<span class="forge-price">' + (bought ? icon('check') : icon('prism') + item.price) + '</span></button>';
  }).join('');
  const draft = world.draftTokens > 0 ? '<button class="button primary" data-action="draft">' +
    buttonIcon('prism', t('pendingDraft', { count: world.draftTokens })) + '</button>' : '';
  return heading('', t('wayDown'), t('nextChamber', { name: next })) +
    '<div class="camp-columns"><section><h3>' + (guardian ? t('guardian') : t('chooseRoute')) + '</h3><div class="routes">' + routeChoices + '</div></section>' +
    '<section><div class="forge-heading"><h3>' + t('forge') + '</h3><span>' + icon('prism') + t('oreCount', { ore: world.ore }) + '</span></div>' +
    '<div class="forge-options">' + forgeOptions + '</div><p class="forge-limit">' + t('forgeLimit') + '</p></section></div>' +
    '<div class="panel-bottom">' + relicBoard(world, boardSelection) + draft + '</div>';
}

export function pausePanel(world, boardSelection) {
  return heading(t('depth', { depth: world.depth + 1 }), t('paused'), roomName(world)) +
    '<div class="panel-bottom pause-board">' + relicBoard(world, boardSelection) + '</div>' +
    '<div class="pause-actions"><button class="button primary" data-action="resume">' + buttonIcon('play', t('resume')) + '</button>' +
    '<button class="button ghost" data-action="settings">' + t('settings') + '</button>' +
    '<button class="button ghost" data-action="controls">' + t('controls') + '</button>' +
    '<button class="button ghost" data-action="guide">' + t('guide') + '</button>' +
    '<button class="button text-button" data-action="quit">' + t('endRun') + '</button></div>';
}

export function quitPanel() {
  return heading('', t('confirmEnd'), t('discardRun')) +
    '<div class="panel-actions"><button class="button ghost" data-action="back-pause">' + t('back') + '</button>' +
    '<button class="button danger" data-action="menu">' + t('endRun') + '</button></div>';
}

export function resultPanel(world, record) {
  const detail = world.won ? t('victory') : world.deadBy ? defeatText(world.deadBy, world.zone) : '';
  const data = [[t('score'), points(world.score)], [t('chambers'), (world.depth + (world.won ? 1 : 0)) + ' / 6'],
    [t('creatures'), points(world.kills)], [t('time'), clock(world.elapsed)]];
  const stats = data.map(([label, value]) => '<div><span>' + label + '</span><strong>' + value + '</strong></div>').join('');
  const relics = world.relics.filter(Boolean).map(slot => {
    const item = relic(slot.id), family = school(item.school);
    return '<span style="--item:' + family.color + '" title="' + item.description + '">' + icon(item.glyph) + item.name + ' ' + roman[slot.rank - 1] + '</span>';
  }).join('');
  const routeGlyphs = { breach: 'fuse', relay: 'relay', crossfire: 'split', guardian: 'shield' };
  const routeLine = '<div class="result-route" aria-label="' + t('endingRoutes') + '">' + world.routeHistory.map(type =>
    '<span title="' + t(type) + '">' + icon(routeGlyphs[type]) + '</span>').join('') + '</div>';
  return heading(record ? t('personalBest') : '', t(world.won ? 'won' : 'lost'), detail) + routeLine +
    '<div class="result-stats">' + stats + '</div>' +
    (relics ? '<div class="result-loadout"><h3>' + t('weaponBuild', { weapon: weapon(world.weaponId).name }) + '</h3><div>' + relics + '</div></div>' : '') +
    '<div class="result-seed"><span>' + t('seedShort') + ' <b>' + world.seed + '</b></span><button class="text-button" data-action="copy">' +
    t('copySeed') + '</button></div>' +
    '<div class="panel-actions result-actions"><button class="button ghost" data-action="menu">' + t('titleScreen') + '</button>' +
    '<button class="button ghost" data-action="replay">' + t('replay') + '</button>' +
    '<button class="button primary" data-action="loadout">' + buttonIcon('play', t('newRun')) + '</button></div>';
}

function controlRows(rows) {
  return rows.map(([name, keys]) => '<div class="control-row"><strong>' + t(name) + '</strong><div>' +
    keys.map(value => '<kbd>' + t(value) + '</kbd>').join('') + '</div></div>').join('');
}

export function settingsPanel(audio, reduced) {
  const options = [['en', 'English'], ['ko', '한국어']];
  return heading('', t('settings'), '', true) +
    '<section class="language-setting"><h3>' + t('language') + '</h3><div>' + options.map(([code, name]) =>
      '<button class="language-option" lang="' + code + '" data-action="language" data-id="' + code + '" aria-pressed="' +
      (getLanguage() === code) + '">' + name + (getLanguage() === code ? icon('check') : '') + '</button>').join('') + '</div></section>' +
    '<div class="settings-row"><button class="setting" data-action="sound" aria-pressed="' + audio + '">' + t('audio') + ' <span>' + t(audio ? 'on' : 'off') +
    '</span></button><button class="setting" data-action="effects" aria-pressed="' + reduced + '">' + t('reduced') + ' <span>' +
    t(reduced ? 'on' : 'off') + '</span></button></div>';
}

export function controlsPanel() {
  return heading('', t('controls'), '', true) +
    '<div class="control-columns"><section><h3>' + t('keyboard') + '</h3>' + controlRows([
      ['move', ['W', 'A', 'S', 'D', 'or', '↑ ↓ ← →']],
      ['aimFire', ['mouse', 'holdClick']],
      ['dash', ['Shift', 'or', 'Space']],
      ['autoFire', ['F']], ['pause', ['Esc']]
    ]) + '</section><section><h3>' + t('touch') + '</h3>' + controlRows([
      ['move', ['stick']], ['aimFire', ['touchAim']], ['dash', ['rightButton']], ['pause', ['topBar']]
    ]) + '<p>' + t('controlTip') + '</p></section></div>';
}

export function guidePanel(tab) {
  const field = '<div class="guide-zones">' + BIOMES.map((biome, index) => {
    const area = biomeText(index);
    return '<article style="--item:' + biome.accent + '"><div class="zone-mark">' + icon(['leaf', 'prism', 'flame'][index]) +
      '</div><div><h3>' + area.name + '</h3><p>' + area.rooms.join(' · ') + '</p><span>' + t('guardian') + ' · ' + area.boss + '</span></div></article>';
  }).join('') + '</div><ul class="field-notes">' + ['fieldObjects', 'fieldBench', 'fieldStops', 'fieldJobs'].map(key => '<li>' + t(key) + '</li>').join('') + '</ul>';
  const relics = '<div class="guide-schools">' + Object.keys(SCHOOLS).map(id => {
    const family = school(id);
    return '<section style="--item:' + family.color + '"><h3>' + icon(family.glyph) + family.name + '</h3><p>' + family.bonus + '</p>' +
      Object.keys(RELICS).filter(key => RELICS[key].school === id).map(key => {
        const item = relic(key);
        return '<article><strong>' + item.name + '</strong><span>' + item.description + '</span></article>';
      }).join('') + '</section>';
  }).join('') + '</div><div class="guide-links"><h3>' + t('specialLinks') + '</h3>' +
    LINKS.map(entry => {
      const link = catalogText('fusion', entry.name, entry);
      return '<p><strong>' + link.name + '</strong> · ' + entry.pair.map(id => relic(id).name).join(' + ') + '. ' + link.description + '</p>';
    }).join('') + '</div>';
  return heading('', t('guide'), '', true) +
    '<nav class="panel-tabs" aria-label="' + t('guideSections') + '"><button data-action="guide-tab" data-id="field" aria-pressed="' + (tab === 'field') +
    '">' + t('chambers') + '</button><button data-action="guide-tab" data-id="relics" aria-pressed="' + (tab === 'relics') + '">' +
    t('relics') + '</button></nav>' + (tab === 'field' ? field : relics);
}
