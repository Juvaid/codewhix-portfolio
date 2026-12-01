// Deep-space ambient Web Audio synthesizer (detuned cosmic pads + feedback delay + sub drone).
// Respects browser autoplay rules and clean suspend/resume on mute/unmute.

// Lush cosmic voicings (Hz): Asus2 -> Fmaj7#11 -> Dm9 -> Em7
const SPACE_CHORDS: number[][] = [
  [110.0, 164.81, 246.94, 329.63], // A2, E3, B3, E4
  [87.31, 130.81, 220.0, 329.63],  // F2, C3, A3, E4
  [73.42, 146.83, 220.0, 261.63],  // D2, D3, A3, C4
  [82.41, 164.81, 246.94, 293.66], // E2, E3, B3, D4
];

const SHIMMER_NOTES = [659.25, 880.0, 987.77, 1318.51];

class AmbientTerminalSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private intervalId: number | null = null;
  private step = 0;
  private running = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();

      // Warm low-pass filter for cosmic pad
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 540;
      this.filter.Q.value = 0.8;

      // Spacious feedback delay for orbital depth
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.42;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.36;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 900;

      delay.connect(delayFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.055;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.filter.connect(this.masterGain);
      this.filter.connect(delay);
      delayFilter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playPadChord() {
    if (!this.ctx || !this.filter || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const chord = SPACE_CHORDS[this.step % SPACE_CHORDS.length];
    this.step += 1;

    // Slow filter breathing
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setValueAtTime(380, now);
    this.filter.frequency.linearRampToValueAtTime(760, now + 2.0);
    this.filter.frequency.linearRampToValueAtTime(400, now + 4.2);

    // Detuned dual-oscillator pad voices per chord tone
    chord.forEach((freq, idx) => {
      if (!this.ctx || !this.filter) return;
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      oscA.type = idx === 0 ? 'sine' : 'triangle';
      oscB.type = 'sine';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.003, now); // gentle +5 cent shimmer

      const peak = idx === 0 ? 0.42 : 0.2;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + 1.4);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      oscA.connect(env);
      oscB.connect(env);
      env.connect(this.filter);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + 4.5);
      oscB.stop(now + 4.5);
    });

    // Distant orbital bell harmonic every other chord
    if (this.step % 2 === 1) {
      const shimmerFreq =
        SHIMMER_NOTES[(this.step >> 1) % SHIMMER_NOTES.length];
      const bell = this.ctx.createOscillator();
      const bellEnv = this.ctx.createGain();
      bell.type = 'sine';
      bell.frequency.setValueAtTime(shimmerFreq, now + 0.6);

      bellEnv.gain.setValueAtTime(0.0001, now + 0.6);
      bellEnv.gain.linearRampToValueAtTime(0.09, now + 0.9);
      bellEnv.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      bell.connect(bellEnv);
      bellEnv.connect(this.filter);
      bell.start(now + 0.6);
      bell.stop(now + 3.5);
    }
  }

  async start(): Promise<'playing' | 'armed' | 'unsupported'> {
    const ctx = this.ensureContext();
    if (!ctx) return 'unsupported';

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      // Autoplay blocked until user gesture
    }

    if (ctx.state !== 'running') {
      return 'armed';
    }

    if (!this.running) {
      this.running = true;
      this.playPadChord();
      this.intervalId = window.setInterval(() => {
        this.playPadChord();
      }, 3600);
    }

    return 'playing';
  }

  stop(): void {
    this.running = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  getEnergy(): number {
    if (
      !this.running ||
      !this.analyser ||
      !this.freqData ||
      this.ctx?.state !== 'running'
    ) {
      return 0;
    }
    this.analyser.getByteFrequencyData(this.freqData);
    let sum = 0;
    const count = Math.min(12, this.freqData.length);
    for (let i = 0; i < count; i += 1) {
      sum += this.freqData[i];
    }
    return Math.min(1, sum / (count * 180));
  }

  isRunning(): boolean {
    return this.running && this.ctx?.state === 'running';
  }
}

export const ambientSynth = new AmbientTerminalSynth();
