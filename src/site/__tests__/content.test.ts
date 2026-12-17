import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { products, primaryUrl } from '../../data/products';

const root = path.resolve(__dirname, '../../..');
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));

describe('conteúdo do site', () => {
  it('Fusion AI não aparece em nenhum arquivo do site (Fusion Buy sim)', () => {
    const files = [...walk(path.join(root, 'src')), path.join(root, 'index.html')].filter((f) => /\.(tsx?|css|html|json)$/.test(f) && !f.includes('__tests__'));
    const hits = files.filter((f) => /fusion[\s-]*ai\b/i.test(fs.readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
    expect(products.some((p) => p.name === 'Fusion Buy')).toBe(true);
  });

  it('cada produto tem os campos que a página mostra', () => {
    const ids = new Set<string>();
    for (const p of products) {
      expect(ids.has(p.id)).toBe(false);
      ids.add(p.id);
      for (const k of ['name', 'category'] as const) expect(p[k].length).toBeGreaterThan(2);
      for (const k of ['tagline', 'problem', 'benefit'] as const) expect(p[k].length).toBeGreaterThan(20);
      expect(p.highlights.length).toBeGreaterThanOrEqual(2);
      expect(p.accent.from).toMatch(/^#[0-9a-f]{6}$/i);
      expect(p.ctas.length).toBeGreaterThan(0);
    }
  });

  it('links de produto são https (ou download local) e produtos em preparação não fingem estar no ar', () => {
    for (const p of products) {
      for (const c of p.ctas) {
        if (!c.href) continue;
        expect(c.href.startsWith('https://') || c.href.startsWith('/downloads/')).toBe(true);
      }
      if (p.status === 'soon') for (const c of p.ctas) expect(c.href?.startsWith('https://wa.me/') ?? true).toBe(true);
      else expect(primaryUrl(p)).toMatch(/^(https:\/\/|\/downloads\/)/);
    }
  });

  it('o APK anunciado existe em public/', () => {
    const apk = products.flatMap((p) => p.ctas).find((c) => c.download)?.href;
    if (apk) expect(fs.existsSync(path.join(root, 'public', apk))).toBe(true);
  });
});
