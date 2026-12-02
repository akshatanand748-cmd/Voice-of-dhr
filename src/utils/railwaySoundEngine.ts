import {AcousticProfile, EmotionMood} from '../types/railway';

export type AmbientSoundMode = 'off' | 'steam' | 'monsoon' | 'breeze' | 'birds';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as {webkitAudioContext?: typeof AudioContext})
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay resume rejections before user gesture
    });
  }
  return sharedAudioCtx;
}

export async function unlockRailwayAudio(): Promise<void> {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Ignore
    }
  }
}

function createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

/**
 * Synthesizes a realistic two-chime Darjeeling B-Class brass steam whistle
 * with steam valve hiss and a mountain valley echo.
 */
export function playSteamWhistle(variant: 'departure' | 'short' = 'departure') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  const duration = variant === 'short' ? 0.85 : 1.55;

  const triggerBlast = (
    startTime: number,
    blastDur: number,
    gainPeak: number,
  ) => {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, startTime);
    master.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.08);
    master.gain.setValueAtTime(gainPeak * 0.92, startTime + blastDur - 0.16);
    master.gain.exponentialRampToValueAtTime(0.0001, startTime + blastDur);
    master.connect(ctx.destination);

    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.985, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.09);
      osc.frequency.setValueAtTime(freq * 0.996, startTime + blastDur);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2100;

      oscGain.gain.value = idx === 0 ? 0.34 : idx === 1 ? 0.28 : 0.16;

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(master);

      osc.start(startTime);
      osc.stop(startTime + blastDur + 0.05);
    });

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = createNoiseBuffer(ctx, blastDur + 0.1);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 2400;
    band.Q.value = 1.6;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.14;

    noiseSrc.connect(band);
    band.connect(noiseGain);
    noiseGain.connect(master);
    noiseSrc.start(startTime);
    noiseSrc.stop(startTime + blastDur + 0.05);
  };

  if (variant === 'short') {
    triggerBlast(now, duration, 0.22);
    triggerBlast(now + 0.26, duration * 0.85, 0.06);
  } else {
    triggerBlast(now, 0.65, 0.22);
    triggerBlast(now + 0.78, 1.05, 0.24);
    triggerBlast(now + 1.08, 0.95, 0.065);
  }
}

/**
 * Synthesizes a metallic heritage platform bell chime (Ghum Est. 1881).
 */
export function playStationBell() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  const partials = [
    {freq: 698.46, gain: 0.22, decay: 1.6},
    {freq: 1396.91, gain: 0.12, decay: 1.1},
    {freq: 2093.0, gain: 0.07, decay: 0.75},
    {freq: 2793.83, gain: 0.04, decay: 0.5},
  ];

  partials.forEach((p) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(p.gain, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.decay + 0.05);
  });
}

/**
 * Synthesizes a compressed-air & cylinder steam brake release hiss on platform arrival.
 */
export function playBrakeRelease() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, 1.5);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(3400, now);
  filter.frequency.exponentialRampToValueAtTime(1100, now + 1.3);
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.24, now + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(now);
  src.stop(now + 1.4);
}

/**
 * Synthesizes a station guard's classic twin-tone brass pea-whistle signal.
 */
export function playGuardWhistle() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
  master.gain.setValueAtTime(0.13, now + 0.55);
  master.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
  master.connect(ctx.destination);

  // Rapid pea-trill LFO
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 28;
  lfoGain.gain.value = 110;
  lfo.connect(lfoGain);

  [2640, 2810].forEach((freq) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    lfoGain.connect(osc.frequency);
    osc.connect(master);
    osc.start(now);
    osc.stop(now + 0.75);
  });

  lfo.start(now);
  lfo.stop(now + 0.75);
}

interface AcousticRig {
  source: MediaElementAudioSourceNode;
  dryGain: GainNode;
  wetGain: GainNode;
  highPass: BiquadFilterNode;
  lowPass: BiquadFilterNode;
  warmShelf: BiquadFilterNode;
  presencePeak: BiquadFilterNode;
  airShelf: BiquadFilterNode;
  delay: DelayNode;
  feedback: GainNode;
}

const audioElementRigs = new WeakMap<HTMLAudioElement, AcousticRig>();

/**
 * Routes a same-origin/blob HTMLAudioElement through real-time Web Audio EQ,
 * emotion tonal shaping, & Valley Echo.
 * Uses a WeakMap so createMediaElementSource is safely constructed at most once per element.
 */
export function applyVoiceAcousticProfile(
  audioEl: HTMLAudioElement | null,
  profile: AcousticProfile,
  emotion: EmotionMood = 'nostalgic',
) {
  if (!audioEl) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  let rig = audioElementRigs.get(audioEl);
  if (!rig) {
    try {
      const source = ctx.createMediaElementSource(audioEl);
      const highPass = ctx.createBiquadFilter();
      highPass.type = 'highpass';
      highPass.frequency.value = 20;

      const warmShelf = ctx.createBiquadFilter();
      warmShelf.type = 'lowshelf';
      warmShelf.frequency.value = 240;
      warmShelf.gain.value = 0;

      const presencePeak = ctx.createBiquadFilter();
      presencePeak.type = 'peaking';
      presencePeak.frequency.value = 2400;
      presencePeak.Q.value = 1.1;
      presencePeak.gain.value = 0;

      const airShelf = ctx.createBiquadFilter();
      airShelf.type = 'highshelf';
      airShelf.frequency.value = 4200;
      airShelf.gain.value = 0;

      const lowPass = ctx.createBiquadFilter();
      lowPass.type = 'lowpass';
      lowPass.frequency.value = 18000;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 1;

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0;

      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.21;

      const echoFilter = ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1750;

      const feedback = ctx.createGain();
      feedback.gain.value = 0.28;

      source.connect(highPass);
      highPass.connect(warmShelf);
      warmShelf.connect(presencePeak);
      presencePeak.connect(airShelf);
      airShelf.connect(lowPass);

      lowPass.connect(dryGain);
      dryGain.connect(ctx.destination);

      lowPass.connect(delay);
      delay.connect(echoFilter);
      echoFilter.connect(feedback);
      feedback.connect(delay);
      echoFilter.connect(wetGain);
      wetGain.connect(ctx.destination);

      rig = {
        source,
        dryGain,
        wetGain,
        highPass,
        lowPass,
        warmShelf,
        presencePeak,
        airShelf,
        delay,
        feedback,
      };
      audioElementRigs.set(audioEl, rig);
    } catch {
      return;
    }
  }

  const t = ctx.currentTime;

  // Emotion tonal shaping (stacked gently beneath acoustic profile)
  let warmDb = 0;
  let presenceDb = 0;
  let airDb = 0;
  let emotionEcho = 0;

  if (emotion === 'fireside') {
    warmDb = 4.5;
    presenceDb = -1.5;
    airDb = -3.5;
  } else if (emotion === 'dramatic') {
    warmDb = 2.0;
    presenceDb = 4.0;
    airDb = 1.5;
    emotionEcho = 0.1;
  } else if (emotion === 'joyful') {
    warmDb = -1.0;
    presenceDb = 2.5;
    airDb = 4.0;
  } else {
    // nostalgic
    warmDb = 2.2;
    presenceDb = 0.5;
    airDb = -1.5;
  }

  rig.warmShelf.gain.setTargetAtTime(warmDb, t, 0.05);
  rig.presencePeak.gain.setTargetAtTime(presenceDb, t, 0.05);
  rig.airShelf.gain.setTargetAtTime(airDb, t, 0.05);

  if (profile === 'echo') {
    rig.highPass.frequency.setTargetAtTime(60, t, 0.05);
    rig.lowPass.frequency.setTargetAtTime(16000, t, 0.05);
    rig.dryGain.gain.setTargetAtTime(0.95, t, 0.05);
    rig.wetGain.gain.setTargetAtTime(0.34, t, 0.05);
    rig.feedback.gain.setTargetAtTime(0.28, t, 0.05);
  } else if (profile === 'gramophone') {
    rig.highPass.frequency.setTargetAtTime(360, t, 0.05);
    rig.lowPass.frequency.setTargetAtTime(2800, t, 0.05);
    rig.dryGain.gain.setTargetAtTime(1.15, t, 0.05);
    rig.wetGain.gain.setTargetAtTime(0.08, t, 0.05);
    rig.feedback.gain.setTargetAtTime(0.12, t, 0.05);
  } else {
    rig.highPass.frequency.setTargetAtTime(20, t, 0.05);
    rig.lowPass.frequency.setTargetAtTime(18000, t, 0.05);
    rig.dryGain.gain.setTargetAtTime(1, t, 0.05);
    rig.wetGain.gain.setTargetAtTime(emotionEcho, t, 0.05);
    rig.feedback.gain.setTargetAtTime(emotionEcho > 0 ? 0.16 : 0, t, 0.05);
  }
}

export class AmbientRailwayMixer {
  private mode: AmbientSoundMode = 'off';
  private volume = 0.35;
  private masterGain: GainNode | null = null;
  private loopSource: AudioBufferSourceNode | null = null;
  private chugTimer: number | null = null;
  private chirpTimer: number | null = null;
  private beatIndex = 0;

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.masterGain && sharedAudioCtx) {
      this.masterGain.gain.setTargetAtTime(
        this.volume * 0.45,
        sharedAudioCtx.currentTime,
        0.08,
      );
    }
  }

  public start(mode: AmbientSoundMode) {
    this.stop();
    this.mode = mode;
    if (mode === 'off') return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.value = this.volume * 0.45;
    master.connect(ctx.destination);
    this.masterGain = master;

    const noiseBuffer = createNoiseBuffer(ctx, 4);
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    if (mode === 'monsoon') {
      filter.type = 'bandpass';
      filter.frequency.value = 1150;
      filter.Q.value = 0.65;
    } else if (mode === 'breeze') {
      filter.type = 'lowpass';
      filter.frequency.value = 460;
    } else if (mode === 'birds') {
      filter.type = 'bandpass';
      filter.frequency.value = 740;
      filter.Q.value = 0.45;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 340;
    }

    const bedGain = ctx.createGain();
    bedGain.gain.value =
      mode === 'monsoon'
        ? 0.36
        : mode === 'breeze'
          ? 0.25
          : mode === 'birds'
            ? 0.14
            : 0.16;

    src.connect(filter);
    filter.connect(bedGain);
    bedGain.connect(master);
    src.start();
    this.loopSource = src;

    if (mode === 'steam') {
      this.beatIndex = 0;
      const triggerChugBeat = () => {
        if (!this.masterGain || this.mode !== 'steam') return;
        const c = getAudioContext();
        if (!c) return;
        const t = c.currentTime;

        const chuff = c.createBufferSource();
        chuff.buffer = createNoiseBuffer(c, 0.18);
        const lp = c.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = this.beatIndex % 4 === 0 ? 520 : 380;

        const g = c.createGain();
        const peak = this.beatIndex % 4 === 0 ? 0.42 : 0.28;
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

        chuff.connect(lp);
        lp.connect(g);
        g.connect(this.masterGain);
        chuff.start(t);
        chuff.stop(t + 0.17);

        if (this.beatIndex % 8 === 6 || this.beatIndex % 8 === 7) {
          const clack = c.createOscillator();
          const clackGain = c.createGain();
          clack.type = 'triangle';
          clack.frequency.setValueAtTime(160, t);
          clack.frequency.exponentialRampToValueAtTime(65, t + 0.045);
          clackGain.gain.setValueAtTime(0.18, t);
          clackGain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
          clack.connect(clackGain);
          clackGain.connect(this.masterGain);
          clack.start(t);
          clack.stop(t + 0.06);
        }

        this.beatIndex += 1;
      };

      triggerChugBeat();
      this.chugTimer = window.setInterval(triggerChugBeat, 260);
    }

    if (mode === 'birds') {
      const triggerBirdChirp = () => {
        if (!this.masterGain || this.mode !== 'birds') return;
        const c = getAudioContext();
        if (!c) return;
        const t = c.currentTime;
        const baseFreq = 1950 + Math.random() * 1400;
        const notes = Math.random() > 0.4 ? 3 : 2;
        for (let i = 0; i < notes; i++) {
          const start = t + i * 0.11;
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(baseFreq + i * 240, start);
          osc.frequency.exponentialRampToValueAtTime(
            baseFreq + 580 + i * 160,
            start + 0.08,
          );
          g.gain.setValueAtTime(0.0001, start);
          g.gain.exponentialRampToValueAtTime(0.11, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(start);
          osc.stop(start + 0.1);
        }
      };

      triggerBirdChirp();
      this.chirpTimer = window.setInterval(triggerBirdChirp, 2100);
    }
  }

  public stop() {
    if (this.chugTimer !== null) {
      window.clearInterval(this.chugTimer);
      this.chugTimer = null;
    }
    if (this.chirpTimer !== null) {
      window.clearInterval(this.chirpTimer);
      this.chirpTimer = null;
    }
    if (this.loopSource) {
      try {
        this.loopSource.stop();
        this.loopSource.disconnect();
      } catch {
        // Ignore already stopped source
      }
      this.loopSource = null;
    }
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore
      }
      this.masterGain = null;
    }
    this.mode = 'off';
  }
}
