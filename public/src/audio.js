const TRACKS = [
  {
    tempo: 122, roots: [45, 45, 41, 43], notes: [0, 7, 12, 10, 3, 7, 10, 14],
    phrase: [0, -1, 1, -1, 2, 3, -1, 1, 4, -1, -1, 5, 2, -1, 3, -1], kicks: [0, 6, 10], hat: [2, 5, 8, 13]
  },
  {
    tempo: 130, roots: [42, 46, 38, 40], notes: [0, 7, 12, 15, 19, 5, 10, 14],
    phrase: [2, -1, 3, 4, -1, 1, -1, 7, 2, 4, -1, 6, 3, -1, 5, -1], kicks: [0, 7, 12], hat: [2, 4, 9, 14, 15]
  },
  {
    tempo: 139, roots: [40, 40, 36, 35], notes: [0, 7, 12, 15, 10, 5, 17, 3],
    phrase: [0, 1, -1, 1, 2, -1, 4, -1, 3, 2, -1, 2, 1, -1, 7, -1], kicks: [0, 3, 8, 12], hat: [2, 6, 9, 11, 14]
  }
];
const BOSS = [0, -1, 0, 1, -1, 0, -1, 4, 2, -1, 0, 5, -1, 2, 7, -1];
const NOTES = midi => 440 * 2 ** ((midi - 69) / 12);

export class Sound {
  constructor(enabled) {
    this.enabled = enabled;
    this.last = {};
    this.step = 0;
    this.next = 0;
  }

  wake() {
    if (!this.enabled) return;
    const Audio = window.AudioContext ?? window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!this.context) {
        const context = new Audio();
        this.context = context;
        this.bus = context.createGain();
        this.bus.gain.value = .76;
        this.limiter = context.createDynamicsCompressor();
        this.limiter.threshold.value = -12;
        this.bus.connect(this.limiter).connect(context.destination);
        this.music = context.createGain();
        this.music.gain.value = 0;
        this.music.connect(this.bus);
        this.noise = context.createBuffer(1, Math.round(context.sampleRate * .16), context.sampleRate);
        const buffer = this.noise.getChannelData(0);
        for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1;
      }
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch {
      this.context = null;
    }
  }

  toggle(enabled) {
    this.enabled = enabled;
    if (enabled) this.wake();
    if (this.context) this.bus.gain.setTargetAtTime(enabled ? .76 : 0, this.context.currentTime, .035);
  }

  tone(type, from, to, volume, length, at = this.context.currentTime, output = this.bus, attack = .006) {
    const ctx = this.context;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(16, to), at + length);
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    osc.connect(gain).connect(output);
    osc.start(at);
    osc.stop(at + length + .012);
  }

  noiseBurst(volume, length, cutoff, at = this.context.currentTime, output = this.bus) {
    const ctx = this.context;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    source.buffer = this.noise;
    filter.type = 'bandpass';
    filter.Q.value = .65;
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(cutoff * .25, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.connect(filter).connect(gain).connect(output);
    source.start(at);
    source.stop(at + length);
  }

  chime(notes, at, interval = .08, volume = .054, output = this.bus) {
    notes.forEach((note, i) => {
      const frequency = NOTES(note);
      this.tone('sine', frequency, frequency, volume, .29, at + i * interval, output);
    });
  }

  play(event, weapon) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const at = this.context.currentTime;
    const spacing = event === 'shot' ? .065 : event === 'hit' || event === 'armorHit' ? .095 : .062;
    if (at - (this.last[event] ?? -2) < spacing) return;
    this.last[event] = at;
    switch (event) {
      case 'shot':
        if (weapon === 'spindle') {
          this.tone('square', 307, 119, .035, .057);
          this.noiseBurst(.043, .05, 1560);
        } else if (weapon === 'flarebell') {
          this.tone('triangle', 149, 44, .17, .14);
          this.noiseBurst(.19, .085, 2300);
          this.noiseBurst(.09, .05, 1040, at + .042);
        } else {
          this.tone('sawtooth', 481, 93, .07, .14);
          this.tone('sine', 118, 42, .189, .18);
          this.tone('triangle', 941, 292, .045, .1);
        }
        break;
      case 'hit':
        this.tone('triangle', 460, 105, .042, .049);
        break;
      case 'armorHit':
        this.tone('triangle', 644, 490, .039, .044);
        this.tone('sine', 1075, 421, .031, .081);
        break;
      case 'dash':
        this.noiseBurst(.115, .09, 2860);
        this.tone('triangle', 123, 311, .063, .115);
        break;
      case 'dashCatch':
        this.tone('sine', 1594, 801, .085, .112);
        this.tone('triangle', 814, 1332, .038, .065);
        break;
      case 'dashBurst':
      case 'fracture':
        this.tone('sine', event === 'dashBurst' ? 147 : 97, 36, .22, .23);
        this.noiseBurst(.124, .11, 2550);
        break;
      case 'mine':
      case 'seam':
        this.tone('triangle', 769, 433, .11, .13);
        this.tone('sine', 1791, 1180, .13, .14, at + .024);
        this.noiseBurst(.17, .11, 3590);
        if (event === 'seam') this.tone('sine', 92, 37, .16, .29);
        break;
      case 'kill':
        this.noiseBurst(.04, .07, 570);
        break;
      case 'hurt':
        this.tone('sawtooth', 154, 41, .099, .2);
        this.noiseBurst(.12, .1, 1130);
        break;
      case 'orePickup':
      case 'cache':
        this.tone('triangle', 731, 463, .07, .092);
        this.tone('sine', 890, 1052, .045, .13, at + .055);
        break;
      case 'pickup':
        this.chime([69, 74], at, .043, .049);
        break;
      case 'fuse':
        this.chime([64, 71, 76], at, .056, .078);
        break;
      case 'exitOpen':
        this.chime([60, 67, 72, 79], at, .081, .084);
        break;
      case 'stagger':
        this.tone('triangle', 333, 46, .107, .232);
        this.noiseBurst(.112, .115, 760);
        break;
      case 'relay':
        this.tone('triangle', 87, 248, .103, .28);
        this.chime([57, 64, 69], at + .08, .065);
        break;
      case 'ramCharge':
        this.noiseBurst(.132, .12, 344);
        this.tone('triangle', 104, 49, .105, .22);
        break;
      case 'beam':
        this.noiseBurst(.093, .12, 2480);
        this.tone('sawtooth', 597, 147, .085, .25);
        break;
      case 'warning':
        this.chime([67, 67], at, .145, .067);
        break;
      case 'enrage':
        this.tone('triangle', 134, 42, .162, .8);
        this.noiseBurst(.1, .12, 910);
        break;
      case 'bossDown':
        this.tone('sine', 146, 30, .19, .88);
        this.chime([52, 59, 64], at + .15, .095, .059);
        break;
      case 'charge':
        this.chime([72, 76], at, .076, .043);
        break;
      case 'relic':
        this.chime([64, 76], at, .12, .08);
        break;
      case 'forge':
        this.tone('triangle', 449, 171, .07, .11);
        this.tone('triangle', 644, 351, .059, .09, at + .13);
        break;
      case 'clear':
        this.chime([52, 59, 64, 68], at, .08, .065);
        break;
      case 'finish':
        this.chime([48, 55, 59, 64], at, .13, .068);
        break;
      case 'enemyShot':
        this.tone('triangle', 291, 92, .065, .17);
        break;
    }
  }

  tick(mode, zone = 0) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running') return;
    const active = mode !== 'silence';
    const combat = mode === 'combat' || mode === 'boss';
    const boss = mode === 'boss';
    if (mode !== this.mode || zone !== this.zone) {
      this.music.gain.setTargetAtTime(active ? combat ? .63 : .29 : 0, ctx.currentTime, .19);
      if (zone !== this.zone || (boss && this.mode !== 'boss')) this.step = 0;
      this.mode = mode;
      this.zone = zone;
      this.next = ctx.currentTime + .036;
    }
    if (!active) return;
    if (this.next < ctx.currentTime - .2) this.next = ctx.currentTime + .018;
    const track = TRACKS[zone];
    const beat = 60 / (combat ? track.tempo + (boss ? 13 : 0) : 78) / 4;
    while (this.next < ctx.currentTime + .083) {
      const s = this.step % 16, root = track.roots[Math.floor(this.step / 16) % 4];
      const kicks = boss ? [0, 3, 6, 8, 11, 14] : track.kicks;
      if (combat && kicks.includes(s)) {
        this.tone('sine', 111, 39, boss ? .23 : .175, .15, this.next, this.music);
        this.tone('triangle', NOTES(root - 12), NOTES(root - 12), boss ? .13 : .107, .29, this.next, this.music, .018);
      } else if (!combat && s === 0) this.tone('sine', NOTES(root), NOTES(root), .09, .98, this.next, this.music, .11);
      if (combat && (track.hat.includes(s) || (boss && s % 2 === 1))) {
        this.noiseBurst(s === 4 || s === 12 ? .069 : .036, .055, s % 2 ? 4200 : 2500, this.next, this.music);
      }
      const note = (boss ? BOSS : track.phrase)[s];
      if (note !== -1 && (combat || s % 4 === 0)) {
        const hz = NOTES(root + track.notes[note] + (combat ? 12 : 17));
        this.tone(zone === 1 ? 'sine' : 'triangle', hz, hz * .997, combat ? .046 : .071, zone === 1 ? .46 : .24,
          this.next, this.music, zone === 1 ? .026 : .008);
      }
      this.next += beat;
      this.step++;
    }
  }
}
