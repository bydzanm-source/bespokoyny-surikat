// Declaration для существующего meerkat.js модуля
declare module '/Users/mac/Documents/Codex/2026-12-14/g/outputs/play/meerkat.js' {
  export function mountMeerkat(element: HTMLElement, mood?: string): {
    draw: (state: any, direction?: number) => void;
    destroy: () => void;
    readyToWalk: () => boolean;
  };
  export function animateMeerkat(element: HTMLElement, options?: any): {
    play: (next: string, duration?: number) => void;
    stop: () => void;
  };
  export const meerkatArt: (outfit: string, mood?: string, alt?: string, walks?: boolean) => string;
  export const stepLength: number;
}
