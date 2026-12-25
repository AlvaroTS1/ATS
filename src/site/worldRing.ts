/**
 * Palco dos mundos do EverYone — matemática pura, testada em `__tests__/everyone.test.ts`.
 * Quem olha está no centro da roda, como no aplicativo: as janelas ficam em volta.
 */

/** Rolagem (0..1) → posição na roda. Segura cada mundo de frente e gira entre um e outro. */
export function ringPosition(progress: number, count: number, hold = 0.42): number {
  const raw = Math.min(1, Math.max(0, progress)) * (count - 1);
  const i = Math.min(count - 2, Math.floor(raw));
  const t = Math.min(1, Math.max(0, (raw - i - hold / 2) / (1 - hold)));
  return i + t * t * (3 - 2 * t);
}

/** Distância com sinal de uma janela até a frente, dando a volta pelo lado mais curto. */
export function ringOffset(index: number, position: number, count: number): number {
  let d = index - position;
  while (d > count / 2) d -= count;
  while (d < -count / 2) d += count;
  return d;
}

export interface Pane {
  x: number;
  z: number;
  /** Graus. */
  turn: number;
  opacity: number;
}

/** Lugar de uma janela de largura `width` numa roda de raio `radius` (a perspectiva do CSS usa o mesmo valor). */
export function ringPane(offset: number, width: number, radius: number, gap: number): Pane {
  const step = 2 * Math.atan((width / 2 + gap / 2) / radius);
  const a = offset * step;
  const away = Math.abs(offset);
  return {
    x: Math.sin(a) * radius,
    z: (1 - Math.cos(a)) * radius,
    turn: (-a * 180) / Math.PI,
    // Perto dos lados de quem olha, a perspectiva estica demais: some antes.
    opacity: Math.abs(a) > 1.05 ? 0 : Math.max(0, 1 - away * 0.28),
  };
}
