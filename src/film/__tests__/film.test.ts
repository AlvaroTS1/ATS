import { describe, expect, it } from 'vitest';
import { FILM_SCENES } from '../film.config';
import { beatOpacity, beatCenterProgress, filmAt, sceneRanges } from '../timeline';

describe('filme do site', () => {
  it('as cenas cobrem 0-1 sem buracos', () => {
    const r = sceneRanges(FILM_SCENES);
    expect(r[0].start).toBe(0);
    expect(r[r.length - 1].end).toBeCloseTo(1, 10);
    for (let i = 1; i < r.length; i++) expect(r[i].start).toBeCloseTo(r[i - 1].end, 10);
  });

  it('progresso local nunca volta para trás', () => {
    let last = -1;
    let lastIndex = 0;
    for (let k = 0; k <= 2000; k++) {
      const { index, local } = filmAt(k / 2000, FILM_SCENES);
      const g = index + local;
      expect(g).toBeGreaterThanOrEqual(last - 1e-9);
      expect(index).toBeGreaterThanOrEqual(lastIndex);
      last = g;
      lastIndex = index;
    }
    expect(filmAt(0, FILM_SCENES)).toEqual({ index: 0, local: 0 });
    expect(filmAt(1, FILM_SCENES).local).toBe(1);
  });

  it('o H1 está visível no primeiro paint e o último bloco fica até o fim', () => {
    const first = FILM_SCENES[0];
    expect(beatOpacity(0, first.beats[0])).toBe(1);
    const lastScene = FILM_SCENES[FILM_SCENES.length - 1];
    const lastBeat = lastScene.beats[lastScene.beats.length - 1];
    expect(beatOpacity(lastScene.duration, lastBeat)).toBe(1);
  });

  it('dois blocos nunca aparecem juntos', () => {
    for (const scene of FILM_SCENES) {
      for (let s = 0; s <= scene.duration; s += 0.01) {
        const visible = scene.beats.filter((b) => beatOpacity(s, b) > 0.02).length;
        expect(visible).toBeLessThanOrEqual(1);
      }
    }
  });

  it('janelas dentro da duração e centro dentro da cena', () => {
    FILM_SCENES.forEach((scene, i) => {
      for (const b of scene.beats) {
        expect(b.from).toBeGreaterThanOrEqual(0);
        expect(b.to).toBeLessThanOrEqual(scene.duration + 1e-9);
        const c = beatCenterProgress(i, b, FILM_SCENES);
        expect(c).toBeGreaterThan(0);
        expect(c).toBeLessThan(1);
      }
    });
  });
});
