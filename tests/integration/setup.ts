// Настройка тестового окружения

if (!globalThis.matchMedia) {
  Object.defineProperty(globalThis, 'matchMedia', {
    configurable: true, value: (media: string) => ({
      matches: false, media, addEventListener() {}, removeEventListener() {},
    }),
  });
}
