import React, { useEffect, useRef, useState } from 'react';
import { products } from '../data/products';
import { blendShots, scrollToBlend, shotFor, type Shot, type ShotKey } from '../universe/path';
import type { Universe } from '../universe/stage';
import { getDeviceTier } from '../lib/deviceTier';
import { useUniverse } from './universeStore';
import { AtsMark } from './brand';

const productIds = products.map((p) => p.id);

/**
 * WebGL com GPU de verdade. Renderizador por software (SwiftShader, llvmpipe — aparelho sem
 * driver, ou navegador com aceleração desligada) desenharia a cena na CPU e travaria a página:
 * nesse caso fica o fundo estático.
 */
function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/**
 * Fundo do site inteiro. A primeira tela aparece na hora (este fundo em CSS), e a cena 3D
 * entra num chunk separado assim que o navegador fica livre, com um fade quando o primeiro
 * quadro está pronto. Sem WebGL ou com movimento reduzido, o fundo estático fica e o site
 * continua completo — todo o conteúdo e os links estão no HTML.
 */
const UniverseCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const setMode = useUniverse((s) => s.setMode);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const params = new URLSearchParams(window.location.search);
    if (reduced || params.has('estatico') || !webglAvailable()) {
      setMode('static');
      return;
    }

    let universe: Universe | null = null;
    let disposed = false;
    let raf = 0;
    let sections: { key: ShotKey; center: number }[] = [];
    let portrait = window.innerHeight > window.innerWidth;
    const shots = new Map<ShotKey, Shot>();

    const measure = () => {
      portrait = window.innerHeight > window.innerWidth;
      shots.clear();
      sections = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]')).map((el) => {
        const r = el.getBoundingClientRect();
        return { key: el.dataset.shot as ShotKey, center: r.top + window.scrollY + r.height / 2 };
      });
    };
    const shot = (k: ShotKey) => {
      let s = shots.get(k);
      if (!s) shots.set(k, (s = shotFor(k, productIds, portrait)));
      return s;
    };

    const update = () => {
      raf = 0;
      if (!universe || sections.length === 0) return;
      const y = window.scrollY + window.innerHeight / 2;
      const { a, b, t } = scrollToBlend(sections.map((s) => s.center), y);
      const ka = sections[a].key;
      const kb = sections[b].key;
      universe.setShot(blendShots(shot(ka), shot(kb), t));
      const dominant = t < 0.5 ? ka : kb;
      const hover = useUniverse.getState().hover;
      universe.setHighlight(hover ?? (dominant.startsWith('product:') ? dominant.slice(8) : null));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      universe?.resize();
      schedule();
    };

    const start = async () => {
      const { createUniverse } = await import('../universe/stage');
      if (disposed || !canvasRef.current) return;
      try {
        universe = createUniverse(canvasRef.current, {
          tier: getDeviceTier(),
          products: products.map((p) => ({ id: p.id, accent: p.accent.from })),
          onFirstFrame: () => setReady(true),
        });
      } catch {
        setMode('static');
        return;
      }
      setMode('webgl');
      (window as unknown as { __atsUniverse?: Universe }).__atsUniverse = universe;
      universe.setPaused(useUniverse.getState().filmCover);
      measure();
      update();
    };

    // Deixa o HTML da abertura pintar primeiro; a cena chega logo depois.
    // Só depois do load e com o navegador ocioso: o texto e os botões da abertura respondem antes.
    let idle = 0;
    const schedule3d = () => {
      idle =
        typeof window.requestIdleCallback === 'function'
          ? window.requestIdleCallback(() => void start(), { timeout: 1500 })
          : window.setTimeout(() => void start(), 300);
    };
    if (document.readyState === 'complete') schedule3d();
    else window.addEventListener('load', schedule3d, { once: true });

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    const unsub = useUniverse.subscribe((s, prev) => {
      if (s.hover !== prev.hover) schedule();
      if (s.filmCover !== prev.filmCover) universe?.setPaused(s.filmCover);
    });

    return () => {
      disposed = true;
      window.removeEventListener('load', schedule3d);
      if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      unsub();
      universe?.dispose();
      universe = null;
    };
  }, [setMode]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060709]">
      {/* Fundo imediato (e definitivo, sem WebGL): profundidade em CSS com a marca ao centro. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,#1a2027_0%,#0b0d10_45%,#060709_75%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[45vh] bg-[linear-gradient(transparent,rgba(143,163,182,0.05)),repeating-linear-gradient(90deg,rgba(143,163,182,0.06)_0_1px,transparent_1px_72px)] [mask-image:linear-gradient(transparent,black)]" />
      <div className={`absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 text-[#c3c9d0] transition-opacity duration-1000 sm:top-[42%] ${ready ? 'opacity-0' : 'opacity-25'}`}>
        <AtsMark className="h-40 w-40 drop-shadow-[0_0_40px_rgba(46,139,255,0.35)] sm:h-56 sm:w-56" />
      </div>
      <canvas ref={canvasRef} className={`absolute inset-0 h-full w-full transition-opacity duration-[1400ms] ${ready ? 'opacity-100' : 'opacity-0'}`} />
      {/* Vinheta: segura o contraste do texto em cima da cena. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(6,7,9,0.65)_100%)]" />
    </div>
  );
};

export default UniverseCanvas;
