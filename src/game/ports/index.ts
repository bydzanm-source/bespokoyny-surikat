// Контракты внешних механизмов (§9, §37)
// game/ports содержит только действительно необходимые контракты:
// сохранение, время и случайность

export interface StoragePort {
  save: (key: string, value: unknown) => Promise<void>;
  load: <T>(key: string) => Promise<T | null>;
  remove: (key: string) => Promise<void>;
}

export interface TimePort {
  now: () => number;
  today: () => number; // local day index
}

export interface RandomPort {
  random: () => number;
}

export interface AudioPort {
  playMusic: (src: string) => void;
  stopMusic: () => void;
  playSfx: (frequency: number, duration?: number, type?: string) => void;
  chime: (frequency: number) => void;
  setMuted: (muted: boolean) => void;
  isMuted: () => boolean;
}
