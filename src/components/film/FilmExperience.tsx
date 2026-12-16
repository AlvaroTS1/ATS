import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, Play, X } from 'lucide-react';
import { FILM_POSTER, FILM_SCENES, FILM_WITH_SOUND, type BeatId } from '../../film/film.config';
import { beatCenterProgress, beatOpacity, filmAt } from '../../film/timeline';
import { FilmLayer } from '../../film/FilmLayer';
import { computePinState } from '../../lib/pinScrollMath';
import { stepProgress } from '../../lib/scrollEasing';
import { products, type Product } from '../../data/products';

/**
 * A abertura do site É o filme da ATS.
 *
 * O filme (quadros WebP) fica preso na tela enquanto a pessoa rola; a
 * rolagem anda pelo filme e, em cada momento, aparece um bloco de TEXTO
 * REAL (H1, produtos, links). Nada de texto ou botão gravado no vídeo.
 *
 * - O H1 e os botões existem no primeiro paint (DOM), sobre o pôster `<img>`.
 * - `prefers-reduced-motion`: versão estática, sem pin e sem baixar quadros.
 * - Novos vídeos: só uma entrada em `film/film.config.ts`.
 */

const TOTAL_VH = FILM_SCENES.reduce((s, c) => s + c.lengthVh, 0) + 1;
const ALL_BEATS = FILM_SCENES.flatMap((scene, sceneIndex) => scene.beats.map((beat) => ({ scene, sceneIndex, beat })));

const liveProducts = products.filter((p) => p.status !== 'soon');
const soonProducts = products.filter((p) => p.status === 'soon');

/** Link principal de um produto (sem disparar download de APK a partir do filme). */
function productHref(p: Product): { href: string; external: boolean } {
  const cta = p.ctas.find((c) => c.href && !c.download && c.href.startsWith('http'));
  if (cta?.href) return { href: cta.href, external: true };
  return { href: `#${p.id === 'ananke' ? 'ananke' : 'solutions'}`, external: false };
}

function usePrefersReducedMotion(): boolean {
  return useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
}

function isKeyboardFocus(target: EventTarget): boolean {
  try {
    return (target as HTMLElement).matches(':focus-visible');
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Blocos de texto (iguais nas versões animada e estática)             */
/* ------------------------------------------------------------------ */

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-neon-cyan md:text-xs">{children}</p>
);

const PrimaryLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-neon-cyan to-cyber-purple px-5 py-3 text-sm font-bold text-space-black transition hover:brightness-110"
  >
    {children}
    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
  </a>
);

const GhostLink: React.FC<{ href: string; external?: boolean; children: React.ReactNode }> = ({ href, external, children }) => (
  <a
    href={href}
    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:border-neon-cyan/50"
  >
    {children}
  </a>
);

const SoundButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white backdrop-blur-sm transition hover:border-neon-cyan/50"
  >
    <Play className="h-4 w-4" /> Assistir com som
  </button>
);

function BeatContent({ id, onSound, headingLevel }: { id: BeatId; onSound: () => void; headingLevel: 'h1' | 'h2' }) {
  const H = headingLevel;
  switch (id) {
    case 'hero':
      return (
        <>
          <Eyebrow>ATS Sistemas de Automações</Eyebrow>
          <H className="text-balance text-[2.1rem] font-black leading-[1.04] tracking-tight text-white md:text-5xl xl:text-6xl">
            Tecnologia que resolve problemas reais.
          </H>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-gray-300 md:text-base">
            Um ecossistema de software inteligente construído pela ATS: produtos próprios, da comunicação de emergência
            sem internet à votação verificável, ao controle de bares e eventos e ao estoque do pequeno varejo.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <PrimaryLink href="#solutions">Explorar soluções</PrimaryLink>
            <SoundButton onClick={onSound} />
          </div>
        </>
      );
    case 'ecossistema':
      return (
        <>
          <Eyebrow>Ecossistema ATS</Eyebrow>
          <h2 className="text-balance text-3xl font-black leading-[1.05] tracking-tight text-white md:text-5xl">
            Não são aplicativos isolados.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-gray-300 md:text-base">
            Cada produto faz parte do ecossistema ATS: mesma qualidade, mesma identidade e evolução constante.
          </p>
          <ul className="mt-5 flex max-w-lg flex-wrap gap-2" aria-label="Produtos do ecossistema">
            {products.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-gray-200"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: p.accent.from }} />
                {p.name}
              </li>
            ))}
          </ul>
        </>
      );
    case 'no-ar':
      return (
        <>
          <Eyebrow>No ar agora</Eyebrow>
          <h2 className="text-balance text-3xl font-black leading-[1.05] tracking-tight text-white md:text-5xl">
            {liveProducts.length} produtos para usar hoje.
          </h2>
          <ul className="mt-5 grid max-w-xl grid-cols-1 gap-2 sm:grid-cols-2">
            {liveProducts.map((p) => {
              const { href, external } = productHref(p);
              return (
                <li key={p.id}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 transition hover:border-white/25"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: p.accent.from }} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-white">{p.name}</span>
                        <span className="block truncate text-[11px] text-gray-400">{p.tagline}</span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-400 transition group-hover:text-white" />
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      );
    case 'futuro':
      return (
        <>
          <Eyebrow>O que vem por aí</Eyebrow>
          <h2 className="text-balance text-3xl font-black leading-[1.05] tracking-tight text-white md:text-5xl">
            O próximo produto já está a caminho.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-300 md:text-base">
            {soonProducts.map((p) => p.name).join(' e ')} estão em construção. O ecossistema ATS não para de crescer.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <PrimaryLink href="#solutions">Conhecer as soluções</PrimaryLink>
            <GhostLink href="#contact">Falar com a ATS</GhostLink>
          </div>
        </>
      );
  }
}

/** Onde cada bloco senta na tela (no celular, todos ficam embaixo). */
const BEAT_POSITION: Record<BeatId, string> = {
  hero: 'inset-x-0 bottom-[9%] px-5 md:bottom-[7%] md:left-[5%] md:right-auto md:max-w-2xl md:px-0',
  ecossistema: 'inset-x-0 bottom-[7%] px-5 md:bottom-auto md:left-auto md:right-[5%] md:top-1/2 md:max-w-xl md:-translate-y-[40%] md:px-0',
  'no-ar': 'inset-x-0 bottom-[6%] px-5 md:bottom-auto md:left-[5%] md:right-auto md:top-1/2 md:max-w-xl md:-translate-y-[42%] md:px-0',
  futuro: 'inset-x-0 bottom-[8%] px-5 text-center md:bottom-[7%] md:mx-auto md:max-w-3xl',
};

/** Blocos sobre painéis cheios de detalhe ganham vidro escuro por trás. */
const BEAT_CARD: Record<BeatId, boolean> = { hero: false, ecossistema: true, 'no-ar': true, futuro: false };

/* ------------------------------------------------------------------ */
/* Filme com som                                                       */
/* ------------------------------------------------------------------ */

const SoundFilm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const src = useMemo(
    () => (window.matchMedia('(max-width: 767px)').matches ? FILM_WITH_SOUND.mobile : FILM_WITH_SOUND.desktop),
    [],
  );
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filme da ATS com som"
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative w-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        <video
          className="block aspect-video w-full rounded-2xl border border-white/10 bg-black"
          src={src}
          poster={FILM_WITH_SOUND.poster}
          autoPlay
          controls
          playsInline
        />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute -top-12 right-0 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-4 py-2 text-sm text-white hover:bg-black"
        >
          <X className="h-4 w-4" /> Fechar
        </button>
      </div>
    </div>,
    document.body,
  );
};

/* ------------------------------------------------------------------ */
/* Versão estática (movimento reduzido)                                */
/* ------------------------------------------------------------------ */

const StaticFilm: React.FC<{ onSound: () => void }> = ({ onSound }) => (
  <section id="home" aria-label="Apresentação da ATS Sistemas" className="relative bg-space-black">
    <div className="relative flex min-h-[92svh] items-end overflow-hidden pb-14 pt-32">
      <img
        src={FILM_SCENES[FILM_SCENES.length - 1].still}
        alt="A esfera ATS no centro do ecossistema, com as telas reais do site ao redor"
        className="absolute inset-0 h-full w-full object-cover"
        {...{ fetchpriority: 'high' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-space-black via-space-black/55 to-space-black/10" />
      <div className="container relative mx-auto px-5 md:px-6">
        <BeatContent id="hero" onSound={onSound} headingLevel="h1" />
      </div>
    </div>
    <div className="container mx-auto grid gap-16 px-5 py-16 md:px-6">
      {(['ecossistema', 'no-ar', 'futuro'] as BeatId[]).map((id) => (
        <div key={id} className={id === 'futuro' ? 'text-center' : ''}>
          <BeatContent id={id} onSound={onSound} headingLevel="h2" />
        </div>
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ */
/* Versão animada                                                      */
/* ------------------------------------------------------------------ */

const FilmExperience: React.FC = () => {
  const reduceMotion = usePrefersReducedMotion();
  const [sound, setSound] = useState(false);
  const openSound = useCallback(() => setSound(true), []);
  const closeSound = useCallback(() => setSound(false), []);

  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const posterRef = useRef<HTMLImageElement>(null);
  const beatRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const cueRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  // Pin antes do primeiro paint (sem "pulo").
  useLayoutEffect(() => {
    if (reduceMotion) return;
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return;
    const vh = window.innerHeight;
    wrapper.style.height = `${Math.round(TOTAL_VH * vh)}px`;
    stage.style.height = `${vh}px`;
    const r = wrapper.getBoundingClientRect();
    const pin = computePinState(r.top, r.bottom, r.height, vh);
    stage.style.position = pin.position;
    stage.style.top = `${pin.top}px`;
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion) return;
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (!wrapper || !stage) return;

    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const layers = FILM_SCENES.map((scene, i) => {
      const canvas = canvasRefs.current[i];
      return canvas ? new FilmLayer(canvas, mobile ? scene.mobile : scene.desktop, scene.focus) : null;
    });

    let vh = window.innerHeight;
    let vw = window.innerWidth;
    let target = 0;
    let current = 0;
    let raf = 0;
    let firstDrawn = false;

    const render = () => {
      const { index, local } = filmAt(current, FILM_SCENES);
      layers.forEach((layer, i) => {
        const c = canvasRefs.current[i];
        if (!layer || !c) return;
        if (i === index) {
          const drew = layer.draw(local);
          c.style.opacity = drew ? '1' : '0';
          if (drew && !firstDrawn && posterRef.current) {
            firstDrawn = true;
            posterRef.current.style.opacity = '0';
          }
        } else {
          c.style.opacity = '0';
        }
      });
      // carrega a próxima cena quando a atual passa da metade
      if (local > 0.5 && layers[index + 1]) layers[index + 1]!.load(() => schedule());

      ALL_BEATS.forEach(({ scene, sceneIndex, beat }, k) => {
        const el = beatRefs.current[k];
        if (!el) return;
        const o = sceneIndex === index ? beatOpacity(local * scene.duration, beat) : 0;
        el.style.opacity = o.toFixed(3);
        const inner = el.firstElementChild as HTMLElement | null;
        if (inner) inner.style.transform = `translate3d(0, ${((1 - o) * 18).toFixed(1)}px, 0)`;
        el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
        el.style.visibility = o > 0.001 ? 'visible' : 'hidden';
        const rail = railRefs.current[k];
        if (rail) rail.dataset.active = o > 0.5 ? 'true' : 'false';
      });
      if (cueRef.current) cueRef.current.style.opacity = String(Math.max(0, 1 - current * 25));
      if (barRef.current) barRef.current.style.transform = `scaleX(${current.toFixed(4)})`;
    };

    const tick = () => {
      raf = 0;
      const step = stepProgress(current, target);
      current = step.value;
      render();
      if (step.keepEasing) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const measure = () => {
      const r = wrapper.getBoundingClientRect();
      const pin = computePinState(r.top, r.bottom, r.height, vh);
      stage.style.position = pin.position;
      stage.style.top = `${pin.top}px`;
      target = pin.progress;
      schedule();
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // no celular a barra de endereço muda a altura ao rolar: só refaz se a largura mudar ou a altura mudar muito
      if (w === vw && Math.abs(h - vh) < 120 && layers.every((l) => l)) {
        measure();
        return;
      }
      vw = w;
      vh = h;
      wrapper.style.height = `${Math.round(TOTAL_VH * vh)}px`;
      stage.style.height = `${vh}px`;
      layers.forEach((l) => l?.resize(stage.clientWidth, vh));
      measure();
    };

    layers.forEach((l) => l?.resize(stage.clientWidth, vh));
    layers[0]?.load(() => schedule());
    {
      const r = wrapper.getBoundingClientRect();
      target = current = computePinState(r.top, r.bottom, r.height, vh).progress;
    }
    render();
    measure();
    const onScroll = () => measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
      layers.forEach((l) => l?.cancel());
    };
  }, [reduceMotion]);

  const scrollToProgress = (p: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const range = wrapper.offsetHeight - window.innerHeight;
    window.scrollTo({ top: wrapper.offsetTop + range * p, behavior: 'smooth' });
  };

  if (reduceMotion) {
    return (
      <>
        <StaticFilm onSound={openSound} />
        {sound && <SoundFilm onClose={closeSound} />}
      </>
    );
  }

  return (
    <section
      id="home"
      ref={wrapperRef}
      aria-label="Apresentação da ATS Sistemas"
      className="relative w-full bg-space-black"
      style={{ height: `${TOTAL_VH * 100}vh` }}
    >
      <a
        href="#solutions"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-24 focus:z-[80] focus:rounded-lg focus:bg-space-dark focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Pular a apresentação
      </a>

      <div ref={stageRef} className="absolute inset-x-0 top-0 h-screen w-full overflow-hidden">
        <img
          ref={posterRef}
          src={FILM_POSTER}
          alt=""
          aria-hidden="true"
          {...{ fetchpriority: 'high' }}
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500"
        />
        {FILM_SCENES.map((scene, i) => (
          <canvas
            key={scene.id}
            ref={(el) => {
              canvasRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          />
        ))}

        {/* leitura: vinheta + base escura para o texto */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_45%,rgba(3,7,18,0.75)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-space-black via-space-black/60 to-transparent md:h-[45%]"
        />

        <div className="pointer-events-none absolute inset-0 z-10">
          {ALL_BEATS.map(({ beat, sceneIndex }, k) => (
            <div
              key={`${sceneIndex}-${beat.id}`}
              ref={(el) => {
                beatRefs.current[k] = el;
              }}
              className={`absolute ${BEAT_POSITION[beat.id]}`}
              style={{ opacity: k === 0 ? 1 : 0, visibility: k === 0 ? 'visible' : 'hidden' }}
              onFocus={(e) => isKeyboardFocus(e.target) && scrollToProgress(beatCenterProgress(sceneIndex, beat, FILM_SCENES))}
            >
              <div
                className={
                  BEAT_CARD[beat.id]
                    ? 'rounded-2xl border border-white/10 bg-space-black/70 p-5 shadow-2xl backdrop-blur-md md:p-7'
                    : ''
                }
              >
                <BeatContent id={beat.id} onSound={openSound} headingLevel={k === 0 ? 'h1' : 'h2'} />
              </div>
            </div>
          ))}
        </div>

        {/* trilho */}
        <nav aria-label="Momentos da apresentação" className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 lg:right-8 xl:block">
          <ol className="flex flex-col gap-3">
            {ALL_BEATS.map(({ beat, sceneIndex }, k) => (
              <li key={`${sceneIndex}-${beat.id}`}>
                <button
                  ref={(el) => {
                    railRefs.current[k] = el;
                  }}
                  type="button"
                  data-active={k === 0 ? 'true' : 'false'}
                  onClick={() => scrollToProgress(k === 0 ? 0 : beatCenterProgress(sceneIndex, beat, FILM_SCENES))}
                  className="group flex items-center justify-end gap-3"
                  aria-label={`Ir para ${beat.label}`}
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-500 opacity-0 transition-opacity group-hover:opacity-100 group-data-[active=true]:text-neon-cyan group-data-[active=true]:opacity-100">
                    {beat.label}
                  </span>
                  <span className="h-2 w-2 rounded-full border border-white/30 transition-all group-data-[active=true]:h-6 group-data-[active=true]:border-neon-cyan group-data-[active=true]:bg-neon-cyan/60" />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div
          ref={cueRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2 text-[10px] font-semibold uppercase tracking-[0.24em] text-gray-400 md:bottom-5"
        >
          Role para entrar
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/5">
          <div ref={barRef} className="h-full origin-left bg-gradient-to-r from-neon-cyan to-cyber-purple" style={{ transform: 'scaleX(0)' }} />
        </div>
      </div>

      {sound && <SoundFilm onClose={closeSound} />}
    </section>
  );
};

export default FilmExperience;
