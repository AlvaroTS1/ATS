import type { Beat, FilmScene, FrameSet } from './film.config';

/** Funções puras do filme (testadas em `__tests__/film.test.ts`). */

export interface SceneRange {
  index: number;
  start: number;
  end: number;
}

export function sceneRanges(scenes: FilmScene[]): SceneRange[] {
  const total = scenes.reduce((s, c) => s + c.lengthVh, 0);
  let cursor = 0;
  return scenes.map((c, index) => {
    const start = total > 0 ? cursor / total : 0;
    cursor += c.lengthVh;
    return { index, start, end: total > 0 ? cursor / total : 0 };
  });
}

/** Cena ativa e progresso local (0-1) para um progresso global (0-1). */
export function filmAt(progress: number, scenes: FilmScene[]): { index: number; local: number } {
  const p = Math.min(1, Math.max(0, progress));
  const ranges = sceneRanges(scenes);
  for (const r of ranges) {
    if (p <= r.end || r.index === ranges.length - 1) {
      const span = r.end - r.start;
      return { index: r.index, local: span > 0 ? Math.min(1, Math.max(0, (p - r.start) / span)) : 1 };
    }
  }
  return { index: 0, local: 0 };
}

const smooth = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};

/** Opacidade de um bloco de texto no segundo `sec` da cena. */
export function beatOpacity(sec: number, beat: Beat): number {
  if (sec < beat.from || sec > beat.to) return 0;
  const a = beat.fadeIn > 0 ? smooth((sec - beat.from) / beat.fadeIn) : 1;
  const b = beat.fadeOut > 0 ? smooth((beat.to - sec) / beat.fadeOut) : 1;
  return Math.min(a, b);
}

/** Progresso global (0-1) em que um bloco fica no meio da sua janela — para o trilho e o foco do teclado. */
export function beatCenterProgress(sceneIndex: number, beat: Beat, scenes: FilmScene[]): number {
  const r = sceneRanges(scenes)[sceneIndex];
  const scene = scenes[sceneIndex];
  const mid = (beat.from + beat.to) / 2 / scene.duration;
  return r.start + (r.end - r.start) * Math.min(1, Math.max(0, mid));
}

export function frameSrc(set: FrameSet, index: number): string {
  const n = String(Math.min(set.count, Math.max(1, index + 1))).padStart(set.digits, '0');
  return `${set.base}${n}${set.ext}`;
}
