import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { products, primaryUrl } from '../../data/products';
import { EVERYONE_DOOR_URL, EVERYONE_JOIN_URL, EVERYONE_URL, readDoor, worldPoster, worldVideo, worlds } from '../../data/everyone';
import { ringOffset, ringPane, ringPosition } from '../worldRing';

const pub = (f: string) => path.resolve(__dirname, '../../../public', `.${f}`);

describe('EverYone no site', () => {
  it('é o primeiro produto e leva ao endereço oficial', () => {
    expect(products[0].name).toBe('EverYone');
    expect(primaryUrl(products[0])).toBe('https://everyone.atssistemas.ia.br');
    for (const u of [EVERYONE_URL, EVERYONE_JOIN_URL, EVERYONE_DOOR_URL]) expect(new URL(u).host).toBe('everyone.atssistemas.ia.br');
  });

  it('cada mundo tem imagem e vídeo, leves o bastante para o celular', () => {
    expect(worlds).toHaveLength(7);
    for (const w of worlds) {
      expect(fs.statSync(pub(worldPoster(w.id))).size).toBeLessThan(80_000);
      expect(fs.statSync(pub(worldVideo(w.id))).size).toBeLessThan(600_000);
    }
  });

  it('só oferece vaga quando o EverYone confirma que há vaga', () => {
    expect(readDoor({ on: true, left: 87, spots: 100 })).toEqual({ left: 87, spots: 100 });
    for (const v of [null, undefined, 'x', {}, { on: false, left: 5, spots: 10 }, { on: true, left: 0, spots: 10 }, { on: true, left: '5', spots: 10 }, { on: true, left: 11, spots: 10 }, { on: 1, left: 5, spots: 10 }]) expect(readDoor(v)).toBeNull();
  });
});

describe('roda dos mundos', () => {
  it('começa no primeiro, termina no último e para de frente em cada um', () => {
    expect(ringPosition(-1, 7)).toBe(0);
    expect(ringPosition(2, 7)).toBe(6);
    for (let i = 0; i < 7; i++) expect(ringPosition(i / 6, 7)).toBeCloseTo(i, 6);
    expect(ringPosition(1 / 6 + 0.02, 7)).toBeCloseTo(1, 6);
  });

  it('nunca volta para trás enquanto a pessoa desce', () => {
    let last = -1;
    for (let p = 0; p <= 1; p += 0.002) {
      const v = ringPosition(p, 7);
      expect(v).toBeGreaterThanOrEqual(last);
      last = v;
    }
  });

  it('dá a volta pelo lado mais curto e põe a janela da frente no centro', () => {
    expect(ringOffset(6, 0, 7)).toBe(-1);
    expect(ringOffset(0, 6, 7)).toBe(1);
    const front = ringPane(0, 240, 504, 28);
    expect(front.x).toBeCloseTo(0);
    expect(front.z).toBeCloseTo(0);
    expect(front.opacity).toBe(1);
    expect(ringPane(1, 240, 504, 28).x).toBeGreaterThan(200);
    expect(ringPane(3, 240, 504, 28).opacity).toBe(0);
  });
});
