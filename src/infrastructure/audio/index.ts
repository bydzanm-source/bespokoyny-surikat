// Аудио инфраструктура (§17.3 — выключение звука, приостановка невидимых сцен)

export class AudioController {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private music: HTMLAudioElement | null = null;
  private musicVolume = 0.5;
  private sfxVolume = 0.7;
  private muted = false;

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      this.ctx = new window.AudioContext();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxVolume;
      this.sfxGain.connect(this.ctx.destination);
    }
  }

  resume() {
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain) this.musicGain.gain.value = this.musicVolume;
    if (this.music) this.music.volume = this.musicVolume;
  }

  setSfxVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVolume;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.music) this.music.muted = muted;
    if (this.musicGain) this.musicGain.gain.value = muted ? 0 : this.musicVolume;
    if (this.sfxGain) this.sfxGain.gain.value = muted ? 0 : this.sfxVolume;
  }

  playMusic(src: string) {
    if (this.music) {
      this.music.pause();
      this.music.src = '';
    }
    this.music = new Audio(src);
    this.music.loop = true;
    this.music.volume = this.musicVolume;
    this.music.muted = this.muted;
    this.music.play().catch(() => {}); // Автовоспроизведение может быть заблокировано браузером
  }

  stopMusic() {
    if (this.music) {
      this.music.pause();
      this.music.src = '';
    }
  }

  playSfx(frequency: number, duration = 0.15, type: OscillatorType = 'sine') {
    if (this.muted || !this.ctx || !this.sfxGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.5, t + duration);
    gainNode.gain.setValueAtTime(this.sfxVolume, t);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gainNode);
    gainNode.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + duration);
  }

  chime(frequency: number) {
    this.playSfx(frequency, 0.12, 'sine');
  }

  pause() {
    if (this.music) this.music.pause();
  }

  resumeMusic() {
    if (this.music) this.music.play().catch(() => {});
  }

  isMuted() {
    return this.muted;
  }
}

export const audio = new AudioController();
