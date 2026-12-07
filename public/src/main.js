import { WIDTH, HEIGHT, WEAPONS, RELICS, SCHOOLS, clamp, dailySeed, newSeed, normalizeSeed, suggestSocket } from './catalog.js';
import { World } from './world.js';
import { Scene, icon } from './scene.js';
import { Sound } from './audio.js';
import { Vista } from './vista.js';
import { t, catalogText, biomeText, getLanguage, languageFor, setLanguage } from './locale.js';
import {
  points, clock, loadoutPanel, draftPanel, campPanel, pausePanel, quitPanel, resultPanel,
  controlsPanel, guidePanel, settingsPanel, weapon, roomName
} from './panels.js';

const $ = id => document.getElementById(id);
const home = $('home');
const screen = $('game-screen');
const canvas = $('arena');
const frame = $('stage-frame');
const panel = $('panel');
const content = $('panel-content');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const coarse = matchMedia('(pointer: coarse)');
const portrait = matchMedia('(orientation: portrait)');
const stored = readSave();
const params = new URLSearchParams(location.search);
setLanguage(languageFor(params.get('lang'), stored.language, navigator.language));
const vista = new Vista($('title-art'));
const sound = new Sound(stored.audio !== false);
const scene = new Scene(canvas, reducedEffects);
const world = new World(onWorldEvent);
const keys = new Set();
let kind = '';
let helpReturn = '';
let guideTab = 'field';
let loadout = { seed: '', daily: false, weapon: 'spindle' };
let replacement = null;
let socket = -1;
let record = false;
let auto = false;
let aim = null;
let shooting = false;
let dashQueued = false;
let touch = coarse.matches;
let stickPointer = null;
let stickInput = { x: 0, y: 0 };
let toastTimer;
let lastTime = 0;
let accumulator = 0;
let lastHud = 0;
let pointerPosition = null;
let touchAim = null;
let lastDrawMode;

function readSave() {
  try {
    const data = JSON.parse(localStorage.getItem('fathomfall.v1') || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

function save() {
  try { localStorage.setItem('fathomfall.v1', JSON.stringify(stored)); } catch { /* Private browsing can disable storage. */ }
}

function reducedEffects() {
  return stored.reduced ?? motionPreference.matches;
}

function resetInput() {
  keys.clear();
  shooting = false;
  touchAim = null;
  dashQueued = false;
  stickPointer = null;
  stickInput = { x: 0, y: 0 };
  $('stick').style.setProperty('--dx', '0px');
  $('stick').style.setProperty('--dy', '0px');
}

function setAudioButton() {
  const toggle = $('sound-toggle');
  const muted = !sound.enabled;
  const label = t(muted ? 'unmute' : 'mute');
  toggle.innerHTML = icon(muted ? 'mute' : 'sound');
  toggle.setAttribute('aria-label', label);
  toggle.setAttribute('aria-pressed', String(muted));
  toggle.title = label;
}

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2350);
}

function syncRecord() {
  const label = $('home-record'), best = stored.expeditionBest;
  label.hidden = !best;
  if (best) label.textContent = t('bestScore', { score: points(best.score), depth: best.depth });
}

function syncEquipment() {
  const equipped = weapon(WEAPONS[stored.weapon] ? stored.weapon : 'spindle');
  $('equipped-name').textContent = equipped.name;
  $('equipped-glyph').innerHTML = icon(equipped.glyph);
}

function applyLocale() {
  const language = getLanguage();
  document.documentElement.lang = language;
  document.title = t('game');
  document.querySelector('meta[name="description"]').content = t('metaDescription');
  document.querySelectorAll('[data-text]').forEach(node => { node.textContent = t(node.dataset.text); });
  document.querySelectorAll('[data-aria]').forEach(node => node.setAttribute('aria-label', t(node.dataset.aria)));
  document.querySelectorAll('[data-title]').forEach(node => { node.title = t(node.dataset.title); });
  const label = $('language-label');
  label.textContent = language === 'ko' ? '한국어' : 'EN';
  label.lang = language;
  canvas.setAttribute('aria-label', t(touch ? 'arenaTouch' : 'arena'));
  setAudioButton();
  syncRecord();
  syncEquipment();
  if (world.mode !== 'idle') {
    updateRoomLabel();
    updateSlots();
    updateHud();
  }
}

function syncTouch() {
  frame.classList.toggle('touch-portrait', touch && portrait.matches);
  screen.classList.toggle('touch-input', touch);
  $('touch-deck').hidden = !touch;
  canvas.setAttribute('aria-label', t(touch ? 'arenaTouch' : 'arena'));
  scene.layout(touch && portrait.matches);
}

function refreshModal() {
  const pages = {
    loadout: () => loadoutPanel({ ...loadout, record: loadout.daily ? stored.expeditionDaily?.[loadout.seed] : null }),
    controls: controlsPanel,
    settings: () => settingsPanel(sound.enabled, reducedEffects()),
    guide: () => guidePanel(guideTab),
    pause: () => pausePanel(world, socket),
    camp: () => campPanel(world, socket),
    draft: () => draftPanel(world, replacement),
    quit: quitPanel,
    result: () => resultPanel(world, record)
  };
  const previous = document.activeElement;
  const action = previous?.dataset?.action;
  const id = previous?.dataset?.id;
  const index = previous?.dataset?.index;
  content.innerHTML = pages[kind]();
  const focused = [...content.querySelectorAll('button')].find(button =>
    button.dataset.action === action && button.dataset.id === id && button.dataset.index === index && !button.disabled);
  if (focused) focused.focus({ preventScroll: true });
}

function openModal(next) {
  const changed = kind !== next;
  kind = next;
  panel.dataset.kind = next;
  resetInput();
  refreshModal();
  if (!panel.open) panel.showModal();
  if (changed) {
    panel.scrollTop = 0;
    const first = kind === 'loadout' ? panel.querySelector('[data-action="start"]') :
      panel.querySelector('button:not([disabled])');
    first?.focus({ preventScroll: true });
  }
}

function closeModal(focusArena = false) {
  kind = '';
  if (panel.open) panel.close();
  if (focusArena) canvas.focus({ preventScroll: true });
}

function openHelp(name) {
  helpReturn = kind || (world.mode === 'play' ? 'play' : '');
  if (helpReturn === 'play') world.mode = 'pause';
  if (name === 'guide') guideTab = 'field';
  openModal(name);
}

function returnFromHelp() {
  if (helpReturn === 'play') {
    world.mode = 'play';
    closeModal(true);
  } else if (helpReturn) openModal(helpReturn);
  else closeModal();
  helpReturn = '';
}

function openLoadout(daily = false, seed = '', weapon = stored.weapon) {
  loadout = { daily, seed: daily ? seed || dailySeed() : seed, weapon: WEAPONS[weapon] ? weapon : 'spindle' };
  openModal('loadout');
}

function startRun(fromPanel = true) {
  const input = fromPanel ? $('run-seed') : null;
  const value = input?.value.trim() ?? '';
  const seed = normalizeSeed(value);
  if (input) {
    const invalid = Boolean(value && !seed);
    $('seed-error').hidden = !invalid;
    input.setAttribute('aria-invalid', String(invalid));
    if (invalid) {
      input.focus();
      return;
    }
  }
  const rig = fromPanel ? loadout.weapon : WEAPONS[stored.weapon] ? stored.weapon : 'spindle';
  stored.weapon = rig;
  save();
  auto = touch;
  pointerPosition = null;
  aim = null;
  sound.wake();
  world.start(seed || newSeed(), rig, fromPanel && loadout.daily);
}

function titleScreen() {
  world.mode = 'idle';
  resetInput();
  closeModal();
  screen.hidden = true;
  home.hidden = false;
  document.body.classList.remove('in-run');
  window.scrollTo(0, 0);
  syncRecord();
  $('dive').focus({ preventScroll: true });
}

function pause() {
  if (world.mode !== 'play') return;
  world.mode = 'pause';
  socket = -1;
  openModal('pause');
}

function resume() {
  world.mode = 'play';
  closeModal(true);
}

function updateRecord() {
  const current = { score: world.score, depth: world.depth + 1, time: world.elapsed, seed: world.seed, won: world.won };
  record = current.score > (stored.expeditionBest?.score ?? 0);
  if (record) stored.expeditionBest = current;
  if (world.daily) {
    const daily = stored.expeditionDaily ?? {};
    if (current.score > (daily[current.seed]?.score ?? 0)) daily[current.seed] = current;
    stored.expeditionDaily = Object.fromEntries(Object.entries(daily).sort(([a], [b]) => b.localeCompare(a)).slice(0, 21));
  }
  save();
}

function updateSlots() {
  $('deck-relics').innerHTML = world.relics.map(slot => {
    if (!slot) return '<span class="deck-slot empty"></span>';
    const relic = RELICS[slot.id];
    return '<span class="deck-slot" style="--item:' + SCHOOLS[relic.school].color + '" title="' + catalogText('relic', slot.id, relic).name + '">' +
      icon(relic.glyph) + '</span>';
  }).join('');
}

function updateRoomLabel() {
  const zone = biomeText(world.zone);
  $('depth-label').textContent = t('depth', { depth: world.depth + 1 }) + ' · ' + zone.name;
  $('room-title').textContent = roomName(world);
  $('weapon-name').innerHTML = icon(world.weapon.glyph) + '<span>' + weapon(world.weaponId).name + '</span>' +
    (world.tempers ? '<span class="tuned" title="' + t('tuned') + '">' + icon('check') + '</span>' : '');
  const mission = { breach: 'fuse', relay: 'relay', crossfire: 'split', guardian: 'shield' };
  $('objective-icon').innerHTML = icon(mission[world.objective.type]);
  $('chamber-track').innerHTML = Array.from({ length: 6 }, (_, i) =>
    '<i class="' + (i < world.depth ? 'cleared' : i === world.depth ? 'current' : '') + '"></i>').join('');
}

function onWorldEvent(event) {
  sound.play(event, world.weaponId);
  switch (event) {
    case 'room':
      home.hidden = true;
      screen.hidden = false;
      document.body.classList.add('in-run');
      document.body.style.setProperty('--biome', world.biome.accent);
      syncTouch();
      scene.room(world);
      closeModal(true);
      window.scrollTo(0, 0);
      updateRoomLabel();
      updateSlots();
      updateHud();
      break;
    case 'draft':
      replacement = null;
      openModal('draft');
      break;
    case 'relic':
      updateSlots();
      openModal('camp');
      break;
    case 'cache':
      showToast(t('cacheFound'));
      break;
    case 'camp':
      socket = -1;
      openModal('camp');
      break;
    case 'moveRelic':
      updateSlots();
      refreshModal();
      break;
    case 'forge':
      refreshModal();
      updateRoomLabel();
      updateHud();
      break;
    case 'finish':
      updateRecord();
      openModal('result');
      updateHud();
      break;
  }
}

function updateHud() {
  const p = world.player;
  $('hull-text').textContent = Math.ceil(p.hp) + ' / ' + p.maxHp;
  $('hull-fill').style.width = p.hp / p.maxHp * 100 + '%';
  $('hull-meter').classList.toggle('critical', p.hp <= p.maxHp * .25);
  $('charge-fill').style.width = Math.min(1, world.charge / world.chargeTarget) * 100 + '%';
  const draftCount = world.draftTokens;
  $('level-text').textContent = draftCount ? t('relicReady', { count: draftCount }) : t('level', { level: world.level });
  $('level-text').classList.toggle('relic-ready', draftCount > 0);
  $('ore-text').textContent = world.ore;
  $('dash-text').textContent = p.dash > 0 ? t('remaining', { time: p.dash.toFixed(1) }) : t('ready');
  $('touch-dash').style.setProperty('--dash-fraction', (1 - p.dash / world.stats.dash) * 100 + '%');
  $('score-text').textContent = points(world.score);
  $('run-clock').textContent = clock(world.elapsed);
  $('auto-toggle').setAttribute('aria-pressed', String(auto));

  const boss = world.enemies.find(enemy => enemy.kind === 'boss' && !enemy.dead);
  $('boss-hud').hidden = !boss;
  if (boss) {
    $('boss-name').textContent = biomeText(world.zone).boss;
    $('boss-fill').style.width = Math.max(0, boss.hp / boss.maxHp) * 100 + '%';
  }
  const banner = world.banner;
  $('room-banner').classList.toggle('boss', banner?.kind === 'boss');
  $('room-banner').style.opacity = banner && banner.title !== 'room' && (!boss || banner.title === 'guardianRage') ?
    Math.max(0, Math.min(1, banner.life * 3, (banner.max - banner.life) * 6)) : 0;
  const zone = biomeText(world.zone);
  $('banner-title').textContent = !banner ? '' : banner.title === 'room' ? zone.rooms[world.depth % 2] :
    banner.title === 'guardian' ? zone.boss : t(banner.title, { wave: world.wave + 1 });
  $('banner-detail').textContent = !banner?.detail ? '' : banner.detail === 'biome' ? zone.name : t(banner.detail);
  const objective = world.objective;
  const openExit = objective.exit && objective.progress >= objective.target;
  const progress = objective.type === 'guardian' ? t('guardian') : openExit ? t('reachLift') :
    t('objectiveCount', { label: t(objective.type), count: objective.progress, target: objective.target });
  const progressLabel = $('objective-progress');
  const status = world.stage === 'clear' ? t('sealed') : progress;
  if (progressLabel.textContent !== status) progressLabel.textContent = status;
  const notes = { breach: 'huntFuses', relay: 'powerRelays', crossfire: 'fightCrews' };
  const objectiveNote = $('objective-note');
  const showNote = world.stage === 'fight' && notes[objective.type] && (openExit || world.roomTime < 12);
  objectiveNote.hidden = !showNote;
  if (showNote) objectiveNote.textContent = t(openExit ? 'goToLift' : notes[objective.type]);
  const hint = $('stage-hint');
  hint.hidden = !(world.stage === 'fight' && world.depth === 0 && world.roomTime < 8);
  hint.textContent = t(touch ? 'touchAimTip' : 'hintKeys');
}

function toggleAuto() {
  if (world.mode !== 'play') return;
  auto = !auto;
  updateHud();
  showToast(t(auto ? 'autoFireOn' : 'autoFireOff'));
}

async function copySeed() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('seed', world.seed);
  if (world.daily) url.searchParams.set('daily', '1');
  if (getLanguage() === 'ko') url.searchParams.set('lang', 'ko');
  try {
    await navigator.clipboard.writeText(url.href);
    showToast(t('seedCopied'));
  } catch {
    const field = document.createElement('input');
    field.className = 'copy-field';
    field.setAttribute('aria-label', t('seedLink'));
    field.value = url.href;
    field.readOnly = true;
    const row = kind === 'result' ? content.querySelector('.result-seed') : null;
    if (row) {
      row.replaceWith(field);
      field.select();
    }
  }
}

function chooseRelic(id) {
  if (world.build.ranks[id] && world.chooseRelic(id)) return;
  if (replacement === id) return;
  replacement = id;
  refreshModal();
  const index = suggestSocket(world.relics, id);
  panel.querySelector('[data-action="socket"][data-index="' + Math.max(0, index) + '"]')?.focus({ preventScroll: true });
}

function chooseSocket(index) {
  if (kind === 'draft') {
    if (replacement && (world.relics.every(Boolean) || !world.relics[index])) world.chooseRelic(replacement, index);
    return;
  }
  if (socket < 0 || socket === index) {
    socket = socket === index || !world.relics[index] ? -1 : index;
    refreshModal();
  } else {
    const from = socket;
    socket = -1;
    world.moveRelic(from, index);
  }
}

function closeAction() {
  if (kind === 'controls' || kind === 'guide' || kind === 'settings') returnFromHelp();
  else if (kind === 'loadout') {
    if (world.mode === 'result') openModal('result');
    else closeModal();
  } else if (kind === 'pause') resume();
  else if (kind === 'quit') openModal('pause');
  else if (kind === 'draft' && replacement) {
    replacement = null;
    refreshModal();
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  sound.wake();
  const { action, id, index } = button.dataset;
  switch (action) {
    case 'dive': startRun(false); break;
    case 'sound':
      stored.audio = !sound.enabled;
      sound.toggle(stored.audio);
      save();
      setAudioButton();
      if (kind === 'settings') refreshModal();
      break;
    case 'effects':
      stored.reduced = !reducedEffects();
      save();
      refreshModal();
      break;
    case 'settings': openHelp('settings'); break;
    case 'language': {
      stored.language = id;
      setLanguage(id);
      save();
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', id);
        history.replaceState(null, '', url);
      }
      $('toast').hidden = true;
      applyLocale();
      refreshModal();
      break;
    }
    case 'controls': openHelp('controls'); break;
    case 'guide': openHelp('guide'); break;
    case 'guide-tab': guideTab = id; refreshModal(); break;
    case 'close': closeAction(); break;
    case 'loadout': openLoadout(false); break;
    case 'daily': openLoadout(true); break;
    case 'weapon': {
      const oldSeed = $('run-seed').value.trim();
      loadout.seed = normalizeSeed(oldSeed);
      loadout.weapon = id;
      stored.weapon = id;
      save();
      syncEquipment();
      refreshModal();
      $('run-seed').value = oldSeed;
      break;
    }
    case 'start': startRun(); break;
    case 'pause': pause(); break;
    case 'resume': resume(); break;
    case 'quit': openModal('quit'); break;
    case 'back-pause': openModal('pause'); break;
    case 'menu': titleScreen(); break;
    case 'autofire': toggleAuto(); break;
    case 'draft': world.openDraft(); break;
    case 'route': world.descend(id); break;
    case 'forge': world.forge(id); break;
    case 'relic': chooseRelic(id); break;
    case 'socket': chooseSocket(Number(index)); break;
    case 'cancel-replace': closeAction(); break;
    case 'replay': openLoadout(world.daily, world.seed, world.weaponId); break;
    case 'copy': copySeed(); break;
  }
});

panel.addEventListener('cancel', event => {
  event.preventDefault();
  closeAction();
});

function previewSlot(target) {
  const card = target.closest('[data-preview-slot]');
  const index = Number(card?.dataset.previewSlot ?? -1);
  for (const cell of content.querySelectorAll('.socket')) {
    cell.classList.toggle('in-preview', index >= 0 && Number(cell.dataset.index) === index);
  }
}

content.addEventListener('pointerover', event => previewSlot(event.target));
content.addEventListener('pointerleave', () => previewSlot(content));
content.addEventListener('focusin', event => previewSlot(event.target));

document.addEventListener('keydown', event => {
  const { code, repeat, target } = event;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (kind === 'loadout' && target.id === 'run-seed' && code === 'Enter') {
    event.preventDefault();
    startRun();
    return;
  }
  if (target.matches('input, textarea')) return;
  if (kind === 'draft' && /^Digit[1-6]$/.test(code) && !repeat) {
    const index = Number(code.at(-1)) - 1;
    if (replacement) chooseSocket(index);
    else if (world.offers[index]) chooseRelic(world.offers[index]);
    return;
  }
  if (kind === 'camp' && (code === 'Digit1' || code === 'Digit2') && !repeat) {
    world.descend(world.routes[Number(code.at(-1)) - 1]);
    return;
  }
  if (kind) return;
  if (world.mode === 'idle' && code === 'Enter' && !target.closest('button')) {
    event.preventDefault();
    startRun(false);
  }
  if (world.mode !== 'play') return;
  if (code === 'Escape' || code === 'KeyP') {
    event.preventDefault();
    if (!repeat) pause();
    return;
  }
  if (code === 'KeyF' && !repeat) toggleAuto();
  if (['Space', 'ShiftLeft', 'ShiftRight'].includes(code)) {
    if (code === 'Space' && target.closest('button') && target !== canvas) return;
    event.preventDefault();
    if (!repeat) dashQueued = true;
  }
  if (code.startsWith('Arrow')) event.preventDefault();
  keys.add(code);
});

document.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', resetInput);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
  lastTime = 0;
  accumulator = 0;
});

function pointer(event) {
  if (event.pointerType === 'touch') return;
  pointerPosition = { x: event.clientX, y: event.clientY };
}

canvas.addEventListener('pointermove', pointer);
canvas.addEventListener('pointerleave', () => { pointerPosition = null; });
function aimAt(clientX, clientY) {
  const bounds = canvas.getBoundingClientRect();
  const camera = scene.camera(world);
  return {
    x: clamp((clientX - bounds.left) / bounds.width * canvas.width + camera.x, 0, WIDTH),
    y: clamp((clientY - bounds.top) / bounds.height * canvas.height - camera.y, 0, HEIGHT)
  };
}

canvas.addEventListener('pointerdown', event => {
  if (world.mode !== 'play' || event.button !== 0) return;
  if (event.pointerType === 'touch') {
    touchAim = { ...aimAt(event.clientX, event.clientY), until: world.elapsed + 1.25 };
    return;
  }
  pointer(event);
  shooting = true;
  canvas.focus({ preventScroll: true });
  sound.wake();
});
window.addEventListener('pointerup', () => { shooting = false; });
window.addEventListener('pointercancel', () => { shooting = false; });
canvas.addEventListener('contextmenu', event => event.preventDefault());

function moveStick(event) {
  const stick = $('stick');
  const bounds = stick.getBoundingClientRect();
  const x = event.clientX - bounds.left - bounds.width / 2;
  const y = event.clientY - bounds.top - bounds.height / 2;
  const radius = bounds.width * .34;
  const magnitude = Math.hypot(x, y);
  const scale = Math.min(1, radius / Math.max(magnitude, 1));
  stickInput = { x: x * scale / radius, y: y * scale / radius };
  stick.style.setProperty('--dx', x * scale + 'px');
  stick.style.setProperty('--dy', y * scale + 'px');
}

$('stick').addEventListener('pointerdown', event => {
  if (world.mode !== 'play' || stickPointer !== null) return;
  event.currentTarget.setPointerCapture(event.pointerId);
  stickPointer = event.pointerId;
  moveStick(event);
});
$('stick').addEventListener('pointermove', event => {
  if (event.pointerId === stickPointer) moveStick(event);
});
$('stick').addEventListener('lostpointercapture', event => {
  if (event.pointerId !== stickPointer) return;
  stickPointer = null;
  stickInput = { x: 0, y: 0 };
  $('stick').style.setProperty('--dx', '0px');
  $('stick').style.setProperty('--dy', '0px');
});
$('touch-dash').addEventListener('pointerdown', event => {
  event.preventDefault();
  if (world.mode === 'play') dashQueued = true;
});
$('touch-dash').addEventListener('click', event => {
  if (!event.detail && world.mode === 'play') dashQueued = true;
});
coarse.addEventListener('change', event => {
  touch = event.matches;
  if (touch) auto = true;
  syncTouch();
});
portrait.addEventListener('change', syncTouch);

function playerInput() {
  const direction = codes => codes.some(code => keys.has(code));
  const dx = Number(direction(['KeyD', 'ArrowRight'])) - Number(direction(['KeyA', 'ArrowLeft']));
  const dy = Number(direction(['KeyS', 'ArrowDown'])) - Number(direction(['KeyW', 'ArrowUp']));
  if (pointerPosition) aim = aimAt(pointerPosition.x, pointerPosition.y);
  if (touchAim && world.elapsed >= touchAim.until) touchAim = null;
  return { x: dx || stickInput.x, y: dy || stickInput.y, aim: touchAim ?? aim, fire: shooting || Boolean(touchAim),
    auto: auto || touch, dash: dashQueued };
}

const STEP = 1 / 90;
function frameLoop(now) {
  const delta = lastTime ? Math.min(.145, (now - lastTime) / 1000) : 0;
  lastTime = now;
  const soundMode = world.mode === 'play' && world.stage === 'fight' ? world.isBoss ? 'boss' : 'combat' :
    world.mode === 'camp' || world.mode === 'draft' || world.mode === 'idle' ? 'quiet' : 'silence';
  sound.tick(soundMode, world.zone);
  if (world.mode === 'play') {
    accumulator += delta;
    const input = playerInput();
    while (accumulator >= STEP && world.mode === 'play') {
      world.setInput(input);
      world.step(STEP);
      input.dash = false;
      dashQueued = false;
      accumulator -= STEP;
    }
  } else accumulator = 0;
  if (!home.hidden) vista.draw(now, reducedEffects());
  if (world.mode !== 'idle') {
    if (lastDrawMode !== world.mode || (world.mode === 'play' && now - lastHud > 72)) {
      updateHud();
      lastHud = now;
    }
    if (world.mode === 'play' || lastDrawMode !== world.mode) scene.draw(world, touchAim ?? (pointerPosition && aim));
  }
  lastDrawMode = world.mode;
  requestAnimationFrame(frameLoop);
}

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
applyLocale();
syncTouch();
const sharedSeed = normalizeSeed(params.get('seed'));
if (sharedSeed) openLoadout(params.get('daily') === '1', sharedSeed);
requestAnimationFrame(frameLoop);
