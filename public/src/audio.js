const NOTES = [
  [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 55]],
  [[42, 49, 54, 57], [38, 45, 50, 54], [40, 47, 52, 56], [45, 52, 57, 61]],
  [[40, 47, 52, 55], [36, 43, 48, 52], [38, 45, 50, 53], [35, 42, 47, 50]]
];

const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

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
        this.bus.gain.value = .7;
        const limiter = context.createDynamicsCompressor();
        this.bus.connect(limiter).connect(context.destination);
        this.music = context.createGain();
        this.music.gain.value = .45;
        this.music.connect(this.bus);
        const noise = context.createBuffer(1, Math.round(context.sampleRate * .12), context.sampleRate);
        const buffer = noise.getChannelData(0);
        for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1;
        this.noise = noise;
      }
      this.context.resume().catch(() => {});
    } catch {
      this.context = null;
    }
  }

  toggle(enabled) {
    this.enabled = enabled;
    if (enabled) this.wake();
    if (this.context) this.bus.gain.setTargetAtTime(enabled ? .7 : 0, this.context.currentTime, .028);
  }

  tone(type, from, to, volume, length, at = this.context.currentTime, output = this.bus, attack = .007) {
    const ctx = this.context;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(15, to), at + length);
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    osc.connect(gain).connect(output);
    osc.start(at);
    osc.stop(at + length + .012);
  }

  noiseBurst(volume, length, cutoff) {
    const ctx = this.context, at = ctx.currentTime;
    const source = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    source.buffer = this.noise;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, at);
    filter.frequency.exponentialRampToValueAtTime(cutoff * .18, at + length);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    source.connect(filter).connect(gain).connect(this.bus);
    source.start(at);
    source.stop(at + length);
  }

  play(event, weapon) {
    if (!this.enabled || !this.context || this.context.state !== 'running') return;
    const at = this.context.currentTime;
    if (at - (this.last[event] ?? -2) < (event === 'shot' ? .083 : .065)) return;
    this.last[event] = at;
    switch (event) {
      case 'shot':
        if (weapon === 'spindle') {
          this.tone('triangle', 510, 174, .066, .085);
          this.noiseBurst(.043, .05, 1400);
        } else if (weapon === 'flarebell') {
          this.tone('triangle', 177, 49, .122, .14);
          this.noiseBurst(.11, .1, 2900);
        } else {
          this.tone('sawtooth', 254, 58, .085, .17);
          this.tone('triangle', 698, 172, .054, .12);
        }
        break;
      case 'dash':
        this.noiseBurst(.11, .11, 3670);
        this.tone('sine', 196, 423, .084, .15);
        break;
      case 'mine':
        this.tone('triangle', 760, 510, .08, .14);
        this.tone('sine', 1340, 890, .035, .21);
        this.noiseBurst(.09, .08, 4100);
        break;
      case 'kill':
        this.tone('square', 145, 53, .033, .066);
        break;
      case 'hurt':
        this.tone('sawtooth', 150, 42, .096, .24);
        this.noiseBurst(.12, .11, 1400);
        break;
      case 'cache':
        this.tone('triangle', 340, 690, .061, .22);
        this.tone('sine', 680, 816, .048, .29, at + .08);
        break;
      case 'pickup':
        this.tone('sine', 647, 941, .047, .095);
        break;
      case 'bossDown':
      case 'enrage':
        this.tone('triangle', event === 'enrage' ? 77 : 220, 33, .23, .91);
        this.noiseBurst(.1, .11, 1500);
        break;
      case 'draft':
      case 'relic':
      case 'forge':
      case 'clear':
      case 'finish': {
        const notes = event === 'finish' ? [50, 57, 60, 62] : event === 'clear' ? [57, 62, 66, 69] : [69, 74, 78];
        notes.forEach((note, i) => this.tone('sine', frequency(note), frequency(note), .068, .35, at + i * .08));
        break;
      }
      case 'enemyShot':
        this.tone('triangle', 481, 87, .066, .23);
        break;
    }
  }

  tick(playing, zone = 0) {
    const ctx = this.context;
    if (!this.enabled || !ctx || ctx.state !== 'running') return;
    if (playing !== this.playing) {
      this.playing = playing;
      this.music.gain.setTargetAtTime(playing ? .54 : 0, ctx.currentTime, .13);
      this.next = ctx.currentTime + .035;
    }
    if (!playing) return;
    if (this.next < ctx.currentTime - .3) this.next = ctx.currentTime + .025;
    const beat = 60 / (104 + zone * 8) / 2;
    while (this.next < ctx.currentTime + .11) {
      const s = this.step % 8;
      const chord = NOTES[zone][Math.floor(this.step / 8) % 4];
      if (s === 0 || s === 4) {
        const bass = frequency(chord[0] - 12);
        this.tone('triangle', bass, bass * .995, s === 0 ? .125 : .082, .52, this.next, this.music, .036);
      }
      const arp = frequency(chord[[2, 1, 3, 1, 2, 1, 3, 2][s]] + (s === 7 ? 12 : 0));
      this.tone('sine', arp, arp, s % 2 ? .037 : .057, .36, this.next, this.music, .016);
      if (s === 0) {
        for (const note of chord.slice(1)) this.tone('sine', frequency(note), frequency(note), .039, 1.93, this.next, this.music, .28);
      }
      this.next += beat;
      this.step++;
    }
  }
}
