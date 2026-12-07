import { WIDTH, HEIGHT, WEAPONS, RELICS, SCHOOLS, clamp, dailySeed, newSeed, normalizeSeed } from './catalog.js';
import { World } from './world.js';
import { Scene, icon } from './scene.js';
import { Sound } from './audio.js';
import {
  points, clock, loadoutPanel, draftPanel, campPanel, pausePanel, quitPanel, resultPanel,
  controlsPanel, guidePanel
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
  dashQueued = false;
  stickPointer = null;
  stickInput = { x: 0, y: 0 };
  $('stick').style.setProperty('--dx', '0px');
  $('stick').style.setProperty('--dy', '0px');
}

function setAudioButton() {
  const toggle = $('sound-toggle');
  const muted = !sound.enabled;
  const label = muted ? 'Unmute audio' : 'Mute audio';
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
  const label = $('home-record');
  label.hidden = !stored.best;
  if (stored.best) label.textContent = 'Best score  ' + points(stored.best.score) + '  ·  Chamber ' + stored.best.depth + ' / 6';
}

function syncTouch() {
  frame.classList.toggle('touch-portrait', touch && portrait.matches);
  screen.classList.toggle('touch-input', touch);
  $('touch-deck').hidden = !touch;
  scene.layout(touch && portrait.matches);
}

function refreshModal() {
  const pages = {
    loadout: () => loadoutPanel({ ...loadout, record: loadout.daily && stored.daily?.seed === loadout.seed ? stored.daily : null }),
    controls: () => controlsPanel(sound.enabled, reducedEffects()),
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

function startRun() {
  const value = $('run-seed').value.trim();
  const seed = normalizeSeed(value);
  const invalid = Boolean(value && !seed);
  $('seed-error').hidden = !invalid;
  $('run-seed').setAttribute('aria-invalid', String(invalid));
  if (invalid) {
    $('run-seed').focus();
    return;
  }
  stored.weapon = loadout.weapon;
  save();
  auto = touch;
  pointerPosition = null;
  aim = null;
  sound.wake();
  world.start(seed || newSeed(), loadout.weapon, loadout.daily);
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
  home.querySelector('[data-action="loadout"]').focus({ preventScroll: true });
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
  record = current.score > (stored.best?.score ?? 0);
  if (record) stored.best = current;
  if (world.daily && (stored.daily?.seed !== current.seed || stored.daily.score < current.score)) stored.daily = current;
  save();
}

function updateSlots() {
  $('deck-relics').innerHTML = world.relics.map(slot => {
    if (!slot) return '<span class="deck-slot empty"></span>';
    const relic = RELICS[slot.id];
    return '<span class="deck-slot" style="--item:' + SCHOOLS[relic.school].color + '" title="' + relic.name + '">' +
      icon(relic.glyph) + '</span>';
  }).join('');
}

function onWorldEvent(event, id) {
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
      $('depth-label').textContent = 'Chamber ' + (world.depth + 1) + ' / 6  ·  ' + world.biome.name;
      $('room-title').textContent = world.roomName;
      $('weapon-name').innerHTML = icon(world.weapon.glyph) + '<span>' + world.weapon.name + '</span>';
      updateSlots();
      updateHud();
      break;
    case 'draft':
      replacement = null;
      openModal('draft');
      break;
    case 'relic':
      updateSlots();
      if (world.mode === 'camp') openModal('camp');
      else {
        closeModal(true);
        showToast(RELICS[id].name + ' installed');
      }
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
  $('level-text').textContent = 'LV ' + String(world.level).padStart(2, '0');
  $('ore-text').textContent = world.ore;
  $('dash-text').textContent = p.dash > 0 ? p.dash.toFixed(1) + 's' : 'Ready';
  $('touch-dash').style.setProperty('--dash-fraction', (1 - p.dash / world.stats.dash) * 100 + '%');
  $('score-text').textContent = points(world.score);
  $('run-clock').textContent = clock(world.elapsed);
  $('auto-toggle').setAttribute('aria-pressed', String(auto));

  const boss = world.enemies.find(enemy => enemy.kind === 'boss' && !enemy.dead);
  $('boss-hud').hidden = !boss;
  if (boss) {
    $('boss-name').textContent = world.biome.boss;
    $('boss-fill').style.width = Math.max(0, boss.hp / boss.maxHp) * 100 + '%';
  }
  const banner = world.banner;
  $('room-banner').classList.toggle('boss', banner?.kind === 'boss');
  $('room-banner').style.opacity = banner && !boss ? Math.max(0, Math.min(1, banner.life * 3, (banner.max - banner.life) * 6)) :
    banner?.title === 'Guardian enraged' ? Math.max(0, Math.min(1, banner.life * 3)) : 0;
  $('banner-title').textContent = banner?.title ?? '';
  $('banner-detail').textContent = banner?.detail ?? '';
  $('take-lift').hidden = world.stage !== 'clear' || world.depth === 5 || world.clearTime < .45 || world.mode !== 'play';
  $('wave-flag').textContent = world.stage === 'clear' ? 'Clear' : world.isBoss ? 'Guardian' : 'Wave ' + (world.wave + 1) + ' / 3';
  const hint = $('stage-hint');
  const tutorial = world.depth === 0 && world.roomTime < 7;
  const harvest = world.stage === 'clear' && world.clearTime > .45 && world.depth < 5 && world.veins.some(vein => !vein.dead);
  hint.hidden = !((tutorial || harvest) && world.mode === 'play');
  hint.textContent = harvest ? 'Harvest remaining veins or take the lift' :
    touch ? 'Move with the stick · Aim is automatic' : 'WASD move · Hold click to fire · Space dash';
}

function toggleAuto() {
  if (world.mode !== 'play') return;
  auto = !auto;
  updateHud();
  showToast(auto ? 'Auto-fire on' : 'Auto-fire off');
}

async function copySeed() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('seed', world.seed);
  if (world.daily) url.searchParams.set('daily', '1');
  try {
    await navigator.clipboard.writeText(url.href);
    showToast('Seed link copied');
  } catch {
    const field = document.createElement('input');
    field.className = 'copy-field';
    field.setAttribute('aria-label', 'Seed link');
    field.value = url.href;
    field.readOnly = true;
    content.querySelector('.result-seed').replaceWith(field);
    field.select();
  }
}

function chooseRelic(id) {
  if (world.chooseRelic(id)) return;
  replacement = id;
  refreshModal();
  panel.querySelector('[data-action="socket"]')?.focus({ preventScroll: true });
}

function chooseSocket(index) {
  if (kind === 'draft') {
    if (replacement) world.chooseRelic(replacement, index);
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
  if (kind === 'controls' || kind === 'guide') returnFromHelp();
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
    case 'home':
      if (world.mode === 'play') {
        pause();
        openModal('quit');
      } else if (world.mode === 'result') titleScreen();
      else if (world.mode === 'idle') home.querySelector('[data-action="loadout"]').focus();
      break;
    case 'sound':
      stored.audio = !sound.enabled;
      sound.toggle(stored.audio);
      save();
      setAudioButton();
      if (kind === 'controls') refreshModal();
      break;
    case 'effects':
      stored.reduced = !reducedEffects();
      save();
      refreshModal();
      break;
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
    case 'lift': world.openCamp(); break;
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
    openLoadout();
  }
  if (world.mode !== 'play') return;
  if (code === 'Escape' || code === 'KeyP') {
    event.preventDefault();
    if (!repeat) pause();
    return;
  }
  if (code === 'KeyE' && !repeat) world.openCamp();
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
canvas.addEventListener('pointerdown', event => {
  if (world.mode !== 'play' || event.button !== 0 || event.pointerType === 'touch') return;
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
  if (pointerPosition) {
    const bounds = canvas.getBoundingClientRect();
    const camera = scene.camera(world);
    aim = {
      x: clamp((pointerPosition.x - bounds.left) / bounds.width * canvas.width + camera.x, 0, WIDTH),
      y: clamp((pointerPosition.y - bounds.top) / bounds.height * canvas.height - camera.y, 0, HEIGHT)
    };
  }
  return { x: dx || stickInput.x, y: dy || stickInput.y, aim, fire: shooting, auto: auto || touch, dash: dashQueued };
}

const STEP = 1 / 90;
function frameLoop(now) {
  const delta = lastTime ? Math.min(.07, (now - lastTime) / 1000) : 0;
  lastTime = now;
  sound.tick(world.mode === 'play', world.zone);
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
  if (world.mode !== 'idle') {
    if (now - lastHud > 72) {
      updateHud();
      lastHud = now;
    }
    if (world.mode === 'play' || delta === 0 || now - lastHud < 2) scene.draw(world, pointerPosition && aim);
  }
  requestAnimationFrame(frameLoop);
}

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
setAudioButton();
syncTouch();
syncRecord();
const params = new URLSearchParams(location.search);
const sharedSeed = normalizeSeed(params.get('seed'));
if (sharedSeed) openLoadout(params.get('daily') === '1', sharedSeed);
requestAnimationFrame(frameLoop);
