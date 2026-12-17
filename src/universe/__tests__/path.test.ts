import { describe, expect, it } from 'vitest';
import { artifactPosition, blendShots, RING_C, RING_R, scrollToBlend, shotFor, smootherstep } from '../path';

const ids = ['a', 'b', 'c', 'd', 'e'];
const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

describe('caminho de câmera', () => {
  it('distribui os artefatos sobre o anel, sem repetir posição', () => {
    const pts = ids.map((_, i) => artifactPosition(i, ids.length));
    for (const p of pts) expect(Math.hypot(p[0] - RING_C[0], p[2] - RING_C[2])).toBeCloseTo(RING_R, 5);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) expect(dist(pts[i], pts[j])).toBeGreaterThan(1);
  });

  it('cada produto tem um plano que olha para o próprio artefato, de fora do anel', () => {
    ids.forEach((id, i) => {
      for (const portrait of [false, true]) {
        const s = shotFor(`product:${id}`, ids, portrait);
        const art = artifactPosition(i, ids.length);
        expect(dist(s.pos, art)).toBeLessThan(12);
        expect(Math.hypot(s.pos[0] - RING_C[0], s.pos[2] - RING_C[2])).toBeGreaterThan(RING_R);
      }
    });
  });

  it('planos fixos existem e produto desconhecido não quebra', () => {
    for (const k of ['hero', 'about', 'ecosystem', 'differentials', 'final', 'contact'] as const) {
      const s = shotFor(k, ids, false);
      expect(s.pos.every(Number.isFinite)).toBe(true);
    }
    expect(shotFor('product:nao-existe', ids, false).pos.every(Number.isFinite)).toBe(true);
  });

  it('interpolação começa e termina exatamente nos planos', () => {
    const a = shotFor('hero', ids, false);
    const b = shotFor('ecosystem', ids, false);
    expect(blendShots(a, b, 0).pos).toEqual(a.pos);
    expect(blendShots(a, b, 1).pos.map((v) => +v.toFixed(6))).toEqual(b.pos.map((v) => +v.toFixed(6)));
    expect(smootherstep(0)).toBe(0);
    expect(smootherstep(1)).toBe(1);
    expect(smootherstep(-3)).toBe(0);
    expect(smootherstep(4)).toBe(1);
  });

  it('rolagem: segura o plano perto do centro da seção e limita nas pontas', () => {
    const centers = [0, 1000, 2000];
    expect(scrollToBlend(centers, -500)).toMatchObject({ a: 0, t: 0 });
    expect(scrollToBlend(centers, 1000).t === 0 || scrollToBlend(centers, 1000).t === 1).toBe(true);
    const mid = scrollToBlend(centers, 1500);
    expect(mid.a).toBe(1);
    expect(mid.b).toBe(2);
    expect(mid.t).toBeGreaterThan(0.3);
    expect(mid.t).toBeLessThan(0.7);
    const end = scrollToBlend(centers, 9999);
    expect(end.t < 0.5 ? end.a : end.b).toBe(2);
  });
});
