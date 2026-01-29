class AudioService {
  private ctx: AudioContext | null = null;
  private gainNode: GainNode | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.gainNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1) {
    this.init();
    if (!this.ctx || !this.gainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.gainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playTick() {
    // Soft metallic tick
    this.playTone(800, 'sine', 0.1, 0.05);
  }

  playWorkStart() {
    // Deep contracting sound (Low frequency swell)
    this.playTone(150, 'triangle', 0.8, 0.2);
    setTimeout(() => this.playTone(300, 'sine', 0.4, 0.1), 100);
  }

  playRestStart() {
    // Release sound (Higher, airy)
    this.playTone(600, 'sine', 0.8, 0.1);
    setTimeout(() => this.playTone(800, 'sine', 0.8, 0.05), 200);
  }

  playComplete() {
    // Success chord
    this.playTone(440, 'sine', 1.0, 0.1);
    setTimeout(() => this.playTone(554, 'sine', 1.0, 0.1), 200); // C#
    setTimeout(() => this.playTone(659, 'sine', 1.5, 0.1), 400); // E
  }

  playCountdown(num: number) {
     this.playTone(400 + (num * 100), 'sine', 0.2, 0.1);
  }
}

export const audioService = new AudioService();
