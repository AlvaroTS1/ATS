/**
 * Coreografia do universo ATS — pura (sem Three.js), testada em `__tests__/path.test.ts`.
 *
 * O mundo:
 *   - Núcleo ATS (marca extrudada + anéis) na origem.
 *   - Estrutura de engenharia (treliça) em z = LATTICE_Z.
 *   - Anel do ecossistema: um artefato por produto, em círculo de raio RING_R ao redor de RING_C.
 *
 * Cada seção do HTML declara um "plano" (`data-shot`). A câmera segura o plano enquanto a seção
 * ocupa o centro da tela e faz a transição perto das bordas — a rolagem continua nativa.
 */

export type Vec3 = [number, number, number];
export interface Shot {
  pos: Vec3;
  look: Vec3;
  /** Campo de visão vertical em graus. */
  fov: number;
}

export const RING_C: Vec3 = [0, 0, -34];
export const RING_R = 11;
export const LATTICE_Z = -15;

/** Posição do artefato do produto `index` de `count` no anel. Começa de frente para o núcleo. */
export function artifactPosition(index: number, count: number): Vec3 {
  const a = Math.PI + (index / count) * Math.PI * 2;
  return [RING_C[0] + Math.sin(a) * RING_R, RING_C[1], RING_C[2] + Math.cos(a) * RING_R];
}

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * Plano de um produto: a câmera fica fora do anel, olhando o artefato com o resto do ecossistema ao fundo.
 * Paisagem: o artefato fica à direita (o texto ocupa a esquerda). Retrato: o artefato sobe para o terço
 * superior (o texto ocupa a metade de baixo).
 */
export function productShot(index: number, count: number, portrait: boolean, side: 1 | -1 = 1): Shot {
  const p = artifactPosition(index, count);
  const out = norm(sub(p, RING_C));
  const dist = portrait ? 8.2 : 5.6;
  const pos = add(add(p, scale(out, dist)), [0, portrait ? 1.6 : 1.1, 0]);
  const forward = norm(sub(p, pos));
  const right = norm(cross(forward, [0, 1, 0]));
  const look = portrait ? add(p, [0, -1.15, 0]) : add(p, scale(right, -1.55 * side));
  return { pos, look, fov: portrait ? 50 : 38 };
}

export type ShotKey = 'hero' | 'about' | 'ecosystem' | 'differentials' | 'final' | 'contact' | `product:${string}`;

/** Plano de cada seção. `productIds` define a ordem dos artefatos no anel. */
export function shotFor(key: ShotKey, productIds: string[], portrait: boolean): Shot {
  if (key.startsWith('product:')) {
    const id = key.slice('product:'.length);
    const i = Math.max(0, productIds.indexOf(id));
    return productShot(i, productIds.length, portrait, i % 2 === 0 ? 1 : -1);
  }
  switch (key) {
    case 'hero':
      return portrait ? { pos: [0, 0.4, 17.5], look: [0, -4.2, 0], fov: 50 } : { pos: [0.6, 0.5, 11], look: [-3.1, 0.25, 0], fov: 38 };
    case 'about':
      return portrait
        ? { pos: [3.5, 3.4, LATTICE_Z + 13], look: [0, 0.6, LATTICE_Z], fov: 52 }
        : { pos: [7.5, 2.6, LATTICE_Z + 8], look: [-1.5, 0.2, LATTICE_Z], fov: 40 };
    case 'ecosystem':
      return portrait
        ? { pos: [0, 24, RING_C[2] + 24], look: [0, -2, RING_C[2]], fov: 52 }
        : { pos: [0, 13, RING_C[2] + 23], look: [0, -1, RING_C[2] + 1], fov: 40 };
    case 'differentials':
      return portrait
        ? { pos: [0.01, 38, RING_C[2] + 2], look: [0, 0, RING_C[2]], fov: 52 }
        : { pos: [0.01, 27, RING_C[2] + 4], look: [0, 0, RING_C[2]], fov: 42 };
    case 'final':
      return portrait ? { pos: [0, 0.8, 17], look: [0, -4, 0], fov: 50 } : { pos: [-1.2, 0.8, 11], look: [2.9, 0.3, 0], fov: 38 };
    case 'contact':
      return portrait ? { pos: [0, 2.6, 18], look: [0, 0.6, 0], fov: 50 } : { pos: [0, 2.2, 14], look: [0, 0.3, 0], fov: 40 };
    default:
      return shotFor('hero', productIds, portrait);
  }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** Suave nas pontas, para a câmera não "dar tranco" ao sair de um plano. */
export const smootherstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/**
 * Mistura dois planos. Em transições longas, a câmera sobe um pouco no meio do caminho
 * (arco), para não atravessar os objetos.
 */
export function blendShots(a: Shot, b: Shot, t: number): Shot {
  const e = smootherstep(t);
  const pos = lerp3(a.pos, b.pos, e);
  const distance = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]);
  const lift = Math.min(6, distance * 0.12) * Math.sin(Math.PI * e);
  pos[1] += lift;
  return { pos, look: lerp3(a.look, b.look, e), fov: lerp(a.fov, b.fov, e) };
}

/**
 * Converte a rolagem em (plano A, plano B, t).
 * `centers` = centro vertical de cada seção no documento (px, crescente); `y` = centro da tela.
 * A câmera "segura" o plano enquanto a seção domina a tela (zona morta) e transita perto das bordas.
 */
export function scrollToBlend(centers: number[], y: number, hold = 0.3): { a: number; b: number; t: number } {
  const n = centers.length;
  if (n === 0) return { a: 0, b: 0, t: 0 };
  if (y <= centers[0]) return { a: 0, b: 0, t: 0 };
  if (y >= centers[n - 1]) return { a: n - 1, b: n - 1, t: 0 };
  let i = 0;
  while (i < n - 2 && y > centers[i + 1]) i++;
  const span = centers[i + 1] - centers[i] || 1;
  const raw = (y - centers[i]) / span;
  const t = Math.min(1, Math.max(0, (raw - hold / 2) / (1 - hold)));
  return { a: i, b: i + 1, t };
}
