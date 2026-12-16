import type { FrameSet } from './film.config';
import { frameSrc } from './timeline';

/**
 * Desenha um trecho do filme quadro a quadro num canvas 2D, controlado pela
 * rolagem (vídeo comum trava quando é buscado fora de ordem; quadros não).
 *
 * Ordem de carga: primeiro quadro, depois uma passada grossa (1 a cada 8),
 * depois o resto. Assim, mesmo rolando rápido logo de cara, sempre há um
 * quadro próximo para mostrar — nunca um canvas vazio.
 */
export class FilmLayer {
  private images: (HTMLImageElement | null)[];
  private ctx: CanvasRenderingContext2D | null;
  private cancelled = false;
  private lastKey = '';
  private w = 0;
  private h = 0;
  private dpr = 1;
  private started = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly set: FrameSet,
    private readonly focus: [number, number],
  ) {
    this.images = new Array(set.count).fill(null);
    this.ctx = canvas.getContext('2d', { alpha: false });
  }

  load(onFrame?: () => void): void {
    if (this.started) return;
    this.started = true;
    const order: number[] = [0];
    const seen = new Set(order);
    for (const stride of [8, 4, 2, 1]) {
      for (let i = 0; i < this.set.count; i += stride) if (!seen.has(i)) (seen.add(i), order.push(i));
    }
    if (!seen.has(this.set.count - 1)) order.push(this.set.count - 1);
    let cursor = 0;
    const worker = async () => {
      while (!this.cancelled && cursor < order.length) {
        const i = order[cursor++];
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => {
            if (!this.cancelled) {
              this.images[i] = img;
              this.lastKey = '';
              onFrame?.();
            }
            resolve();
          };
          img.onerror = () => resolve();
          img.src = frameSrc(this.set, i);
        });
      }
    };
    for (let k = 0; k < 4; k++) void worker();
  }

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.lastKey = '';
  }

  private nearest(i: number): HTMLImageElement | null {
    for (let d = 0; d < this.set.count; d++) {
      const a = this.images[i - d];
      if (a) return a;
      const b = this.images[i + d];
      if (b) return b;
    }
    return null;
  }

  /** @param t 0-1 dentro do trecho */
  draw(t: number): boolean {
    const ctx = this.ctx;
    if (!ctx || this.w === 0) return false;
    const index = Math.round(Math.min(1, Math.max(0, t)) * (this.set.count - 1));
    const img = this.nearest(index);
    if (!img) return false;
    const key = `${index}|${img.src}|${this.w}x${this.h}`;
    if (key === this.lastKey) return true;
    this.lastKey = key;

    const { width: iw, height: ih } = this.set;
    const s = Math.max(this.w / iw, this.h / ih); // cover
    const dw = iw * s;
    const dh = ih * s;
    const x = Math.min(0, Math.max(this.w - dw, this.w / 2 - this.focus[0] * dw));
    const y = Math.min(0, Math.max(this.h - dh, this.h / 2 - this.focus[1] * dh));
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, this.w, this.h);
    ctx.drawImage(img, x, y, dw, dh);
    return true;
  }

  cancel(): void {
    this.cancelled = true;
  }
}
