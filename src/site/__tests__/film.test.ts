import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { film, filmSrc } from '../../data/film';
import { products } from '../../data/products';

const pub = path.resolve(__dirname, '../../../public');

describe('filme do robô', () => {
  it('cada trecho mapeado tem vídeo e capa, e é leve para o celular', () => {
    for (const clip of Object.values(film)) {
      const { video, poster } = filmSrc(clip!);
      expect(fs.existsSync(path.join(pub, poster)), poster).toBe(true);
      expect(fs.statSync(path.join(pub, poster)).size, poster).toBeLessThan(200_000);
      if (!clip!.still) {
        const v = path.join(pub, video);
        expect(fs.existsSync(v), video).toBe(true);
        expect(fs.statSync(v).size, video).toBeLessThan(2_000_000);
      }
      expect(clip!.alt.length).toBeGreaterThan(20);
    }
  });

  it('só mapeia seções que existem', () => {
    const keys = new Set(['hero', 'about', 'ecosystem', 'differentials', 'final', 'contact', ...products.map((p) => `product:${p.id}`)]);
    for (const k of Object.keys(film)) expect(keys.has(k), k).toBe(true);
  });
});
