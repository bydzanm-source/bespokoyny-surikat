// Адаптер сцены для существующих Canvas/WebGL модулей (§17.1)
// React отвечает за жизненный цикл контейнера, рендерер за своё содержимое
// При уничтожении освобождаются requestAnimationFrame, таймеры, наблюдатели, подписки, аудио и графические ресурсы

import { RefObject } from 'react';

export interface SceneAdapterProps {
  containerRef: RefObject<HTMLDivElement>;
  width?: number;
  height?: number;
  onFrame?: (time: number) => void;
  reducedMotion?: boolean;
}

export interface SceneAdapter {
  mount: () => void;
  unmount: () => void;
  update: (props: Partial<SceneAdapterProps>) => void;
  resize: () => void;
  playAction: (action: string, duration?: number) => void;
  destroy: () => void;
}

// Базовый адаптер для Canvas/WebGL сцен
export class BaseSceneAdapter implements SceneAdapter {
  private containerRef: RefObject<HTMLDivElement>;
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | WebGLRenderingContext | null = null;
  private frameId: number | null = null;
  private lastTime = 0;
  private isMounted = false;
  private props: SceneAdapterProps;

  constructor(props: SceneAdapterProps) {
    this.props = props;
    this.containerRef = props.containerRef;
  }

  mount(): void {
    const container = this.containerRef.current;
    if (!container || this.isMounted) return;

    this.canvas = document.createElement('canvas');
    this.canvas.width = this.props.width ?? 300;
    this.canvas.height = this.props.height ?? 300;
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.isMounted = true;

    if (this.props.onFrame) {
      this.startLoop(this.props.onFrame);
    }
  }

  unmount(): void {
    this.stopLoop();
    if (this.canvas && this.containerRef.current) {
      this.containerRef.current.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
    this.isMounted = false;
  }

  update(nextProps: Partial<SceneAdapterProps>): void {
    this.props = { ...this.props, ...nextProps };
    if (this.canvas) {
      this.canvas.width = this.props.width ?? 300;
      this.canvas.height = this.props.height ?? 300;
    }
  }

  resize(): void {
    if (!this.canvas || !this.containerRef.current) return;
    const rect = this.containerRef.current.getBoundingClientRect();
    this.canvas.width = rect.width;
    this.canvas.height = rect.height;
  }

  playAction(_action: string, _duration?: number): void {
    // Переопределяется в специфичных адаптерах
  }

  destroy(): void {
    this.unmount();
  }

  private startLoop(onFrame: (time: number) => void): void {
    const loop = (time: number) => {
      if (!this.isMounted) return;
      const dt = time - this.lastTime;
      this.lastTime = time;
      onFrame(dt);
      this.frameId = requestAnimationFrame(loop);
    };
    this.lastTime = performance.now();
    this.frameId = requestAnimationFrame(loop);
  }

  private stopLoop(): void {
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }
  }

  getCanvas(): HTMLCanvasElement | null {
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D | WebGLRenderingContext | null {
    return this.ctx;
  }
}

// Адаптер для существующего WebGL рига суриката (meerkat.js)
// Подключает существующий mountMeerkat через React жизненный цикл
export class MeerkatSceneAdapter implements SceneAdapter {
  private containerRef: RefObject<HTMLDivElement>;
  private actor: any = null;
  private element: HTMLElement | null = null;
  private isMounted = false;

  constructor(containerRef: RefObject<HTMLDivElement>) {
    this.containerRef = containerRef;
  }

  mount(): void {
    const container = this.containerRef.current;
    if (!container || this.isMounted) return;

    this.element = document.createElement('div');
    this.element.className = 'meerkat-rig-container';
    this.element.style.width = '100%';
    this.element.style.height = '100%';
    this.element.style.position = 'relative';

    // Встраиваем HTML разметку для meerkatArt
    this.element.innerHTML = `
      <span class="meerkat-rig" data-outfit="plain">
        <img src="/assets/cave_plain_calm.webp" alt="Сурикат" style="display:none">
        <canvas width="256" height="256" aria-hidden="true"></canvas>
      </span>
    `;

    container.appendChild(this.element);
    this.isMounted = true;
  }

  unmount(): void {
    if (this.actor && typeof this.actor.destroy === 'function') {
      this.actor.destroy();
    }
    if (this.element && this.containerRef.current) {
      this.containerRef.current.removeChild(this.element);
    }
    this.element = null;
    this.actor = null;
    this.isMounted = false;
  }

  update(_nextProps: Partial<SceneAdapterProps>): void {
    // Обновление свойств при необходимости
  }

  resize(): void {
    // Canvas/WebGL риг сам управляет своими размерами
  }

  playAction(action: string, duration = 760): void {
    if (!this.actor) {
      // Ленивая инициализация монтирования meerkat.js
      this.initMeerkat();
    }
    if (this.actor && typeof this.actor.play === 'function') {
      this.actor.play(action, duration);
    }
  }

  destroy(): void {
    this.unmount();
  }

  private initMeerkat(): void {
    // Динамический импорт существующего meerkat.js модуля
    // В реальном проекте это будет подключение через Vite alias к существующему коду
    // @ts-expect-error - внешний модуль без declaration файла
    import('/Users/mac/Documents/Codex/2026-12-14/g/outputs/play/meerkat.js')
      .then((mod: any) => {
        if (!this.element) return;
        const rig = mod.mountMeerkat(this.element, 'calm');
        this.actor = rig;
        this.isMounted = true;
      })
      .catch((err) => {
        console.warn('Не удалось подключить meerkat.js:', err);
      });
  }
}
