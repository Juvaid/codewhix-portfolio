// Synthesized ambient retro terminal loop using Web Audio API (zero external audio files).
// Respects browser autoplay rules and clean suspend/resume on mute/unmute.

const NOTES_HZ = [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 293.66]; // A minor pentatonic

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
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 680;
      this.filter.Q.value = 1.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.04;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playStep() {
    if (!this.ctx || !this.filter || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freq = NOTES_HZ[this.step % NOTES_HZ.length];
    this.step += 1;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.55, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(env);
    env.connect(this.filter);
    osc.start(now);
    osc.stop(now + 1.2);

    if ((this.step - 1) % 4 === 0) {
      const bass = this.ctx.createOscillator();
      const bassEnv = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(110.0, now);

      bassEnv.gain.setValueAtTime(0.0001, now);
      bassEnv.gain.linearRampToValueAtTime(0.45, now + 0.12);
      bassEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      bass.connect(bassEnv);
      bassEnv.connect(this.filter);
      bass.start(now);
      bass.stop(now + 2.25);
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
      this.playStep();
      this.intervalId = window.setInterval(() => {
        this.playStep();
      }, 650);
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
