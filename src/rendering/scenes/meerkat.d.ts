export function mountMeerkat(element: HTMLElement, mood?: string): {
  draw: (state: Record<string, unknown>, direction?: number) => void;
  destroy: () => void;
  readyToWalk: () => boolean;
};
export function animateMeerkat(element: HTMLElement, options?: { mood?: string }): {
  play: (next: string, duration?: number) => void;
  stop: () => void;
};
export const meerkatArt: (outfit: string, mood?: string, alt?: string, walks?: boolean) => string;
export const stepLength: number;
