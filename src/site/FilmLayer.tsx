import React, { useEffect, useRef, useState } from 'react';
import { film, filmSrc, type FilmClip } from '../data/film';
import type { ShotKey } from '../universe/path';
import { useUniverse } from './universeStore';

interface Slot {
  key: ShotKey;
  clip: FilmClip;
}

/**
 * O filme é vertical. Em pé (celular, tablet em retrato) ocupa a tela inteira; em tela larga
 * (computador) fica numa janela central em pé, com o próprio quadro ampliado e desfocado
 * preenchendo as laterais. Mesmos arquivos nos dois casos: nenhum vídeo extra.
 */
const portraitQuery = '(orientation: portrait) and (max-width: 1024px)';

/**
 * Camada do filme, entre a cena 3D e o conteúdo. A seção que ocupa o centro da tela escolhe o
 * trecho; a posição dentro da seção vira o tempo do vídeo (rolar para trás volta o filme).
 * Profundidade: o quadro avança em escala com a rolagem e desloca com a inclinação do aparelho,
 * e a cena 3D continua por trás nas seções sem trecho. Com movimento reduzido, mostra só a capa.
 * Só os trechos atual e seguinte são baixados (o anterior fica no cache do navegador).
 */
const FilmLayer: React.FC = () => {
  const [enabled, setEnabled] = useState(false);
  const [wide, setWide] = useState(false);
  // Entrada: o raio cai sozinho ao abrir a página; no impacto entra o robô pousado.
  const [introDone, setIntroDone] = useState(false);
  // Depois do impacto, o robô se levanta (o vídeo para no último quadro, de pé).
  const [rising, setRising] = useState(false);
  useEffect(() => {
    if (!introDone) return;
    const t = window.setTimeout(() => setRising(true), 2300);
    return () => window.clearTimeout(t);
  }, [introDone]);
  const [active, setActive] = useState<ShotKey | null>(null);
  const [near, setNear] = useState<Set<ShotKey>>(new Set());
  const videos = useRef(new Map<ShotKey, HTMLVideoElement>());
  const frames = useRef(new Map<ShotKey, HTMLDivElement>());
  const mode = useUniverse((s) => s.mode);
  const setFilmCover = useUniverse((s) => s.setFilmCover);
  const reduced = mode === 'static';
  // Durante a chegada o texto da abertura sai de cena; volta quando o robô já está de pé.
  const [heroText, setHeroText] = useState(false);
  const heroAfter = Boolean(film.hero?.after);
  useEffect(() => {
    if (heroAfter ? !rising : !introDone) return;
    const t = window.setTimeout(() => setHeroText(true), heroAfter ? 2600 : 200);
    return () => window.clearTimeout(t);
  }, [rising, introDone, heroAfter]);
  useEffect(() => {
    const root = document.documentElement;
    const hold = enabled && !reduced && !heroText && window.scrollY < window.innerHeight * 0.3;
    root.classList.toggle('film-intro', hold);
    if (!hold) return;
    const release = () => setHeroText(true);
    // Quem rolar ou tocar não espera: o texto volta na hora.
    window.addEventListener('scroll', release, { passive: true, once: true });
    window.addEventListener('pointerdown', release, { once: true });
    const safety = window.setTimeout(release, 16000);
    return () => {
      root.classList.remove('film-intro');
      window.removeEventListener('scroll', release);
      window.removeEventListener('pointerdown', release);
      window.clearTimeout(safety);
    };
  }, [enabled, reduced, heroText]);

  const slots: Slot[] = Object.entries(film).map(([key, clip]) => ({ key: key as ShotKey, clip: clip! }));

  useEffect(() => {
    const mq = window.matchMedia(portraitQuery);
    const on = () => {
      setEnabled(!new URLSearchParams(window.location.search).has('sem-filme'));
      setWide(!mq.matches);
    };
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setFilmCover(false);
      return;
    }
    document.documentElement.classList.add('film-on');
    document.documentElement.classList.toggle('film-wide', wide);
    let raf = 0;
    let tiltX = 0;
    let tiltY = 0;
    let sections: { key: ShotKey; top: number; height: number; el: HTMLElement }[] = [];
    const measure = () => {
      sections = Array.from(document.querySelectorAll<HTMLElement>('[data-shot]')).map((el) => {
        const r = el.getBoundingClientRect();
        return { key: el.dataset.shot as ShotKey, top: r.top + window.scrollY, height: r.height, el };
      });
    };

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = window.scrollY + vh / 2;
      // Progresso de cada seção visível: o texto (CSS --p) anda junto com o vídeo.
      for (const s of sections) {
        if (s.top > window.scrollY + vh || s.top + s.height < window.scrollY) continue;
        const ps = Math.min(1, Math.max(0, (window.scrollY + vh - s.top) / (s.height + vh)));
        s.el.style.setProperty('--p', ps.toFixed(3));
      }
      const i = sections.findIndex((s) => mid >= s.top && mid < s.top + s.height);
      const cur = i >= 0 ? sections[i] : null;
      const key = cur && film[cur.key] ? cur.key : null;
      setActive(key);
      // Seção com palco próprio (`data-cover`) também cobre a tela: a cena 3D atrás dela pode parar.
      setFilmCover(key !== null || cur?.el.dataset.cover !== undefined);
      const want = new Set<ShotKey>();
      if (i >= 0) for (const s of sections.slice(i, i + 2)) if (film[s.key]) want.add(s.key);
      setNear((prev) => (prev.size === want.size && [...want].every((k) => prev.has(k)) ? prev : want));
      if (!cur || !key) return;

      // Progresso da seção: 0 quando ela entra por baixo, 1 quando sai por cima.
      const p = Math.min(1, Math.max(0, (window.scrollY + vh - cur.top) / (cur.height + vh)));
      const v = videos.current.get(key);
      if (v && v.readyState >= 1 && Number.isFinite(v.duration) && !reduced) {
        const t = p * (v.duration - 0.05);
        if (Math.abs(v.currentTime - t) > 1 / 30) v.currentTime = t;
      }
      const f = frames.current.get(key);
      if (f) {
        const s = reduced ? 1.04 : 1.06 + p * 0.08;
        f.style.transform = `translate3d(${tiltX * 14}px, ${tiltY * 10 + (0.5 - p) * 24}px, 0) scale(${s})`;
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (reduced || e.gamma == null || e.beta == null) return;
      tiltX = Math.max(-1, Math.min(1, e.gamma / 30));
      tiltY = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      schedule();
    };
    const onResize = () => {
      measure();
      schedule();
    };
    measure();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('deviceorientation', onTilt);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('deviceorientation', onTilt);
      ro.disconnect();
      setFilmCover(false);
      document.documentElement.classList.remove('film-on', 'film-wide');
      for (const s of sections) s.el.style.removeProperty('--p');
    };
  }, [enabled, wide, reduced, setFilmCover]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden" data-film-layer>
      {slots.map(({ key, clip }) => {
        const src = filmSrc(clip);
        const load = near.has(key);
        return (
          <div
            key={key}
            className="absolute inset-0 transition-opacity duration-700 ease-out"
            style={{ opacity: active === key ? 1 : 0 }}
            data-film-clip={clip.file}
          >
            {wide && <img src={src.poster} alt="" aria-hidden className="film-wide-bg" decoding="async" loading="lazy" />}
            <div
              ref={(el) => {
                if (el) frames.current.set(key, el);
                else frames.current.delete(key);
              }}
              className={wide ? 'film-wide-frame will-change-transform' : 'absolute inset-0 will-change-transform'}
            >
              {clip.still ? (
                <div className={`film-still absolute inset-0 ${clip.intro && clip.after && introDone && !reduced ? 'film-impact' : ''}`}>
                  <img src={src.poster} alt="" className="film-still-img h-full w-full object-cover" decoding="async" fetchPriority={key === 'hero' ? 'high' : 'auto'} />
                  {clip.intro && clip.after && introDone && !reduced && (
                    <>
                      <span className="film-flash" />
                      <span className="film-smoke film-smoke-1" />
                      <span className="film-smoke film-smoke-2" />
                      <span className="film-smoke film-smoke-3" />
                      <span className="film-smoke film-smoke-4" />
                    </>
                  )}
                  {clip.intro && !reduced && (
                    <video
                      src={`/filme/${clip.intro}.mp4`}
                      poster={`/filme/${clip.intro}.webp`}
                      muted
                      playsInline
                      autoPlay
                      preload="auto"
                      disablePictureInPicture
                      onEnded={() => setIntroDone(true)}
                      onError={() => setIntroDone(true)}
                      className="absolute inset-0 h-full w-full object-cover transition-opacity duration-[2600ms] delay-500 ease-in"
                      style={{ opacity: introDone ? 0 : 1 }}
                    />
                  )}
                  {clip.after && introDone && !reduced && (
                    <video
                      src={`/filme/${clip.after}.mp4`}
                      muted
                      playsInline
                      preload="auto"
                      disablePictureInPicture
                      ref={(el) => {
                        if (el && rising && el.paused && !el.ended) void el.play().catch(() => undefined);
                      }}
                      className="absolute inset-0 z-[1] h-full w-full object-cover transition-opacity duration-700"
                      style={{ opacity: rising ? 1 : 0 }}
                    />
                  )}
                  {!reduced && !clip.calm && !clip.intro && (
                    <>
                      <span className="film-shock" />
                      <span className="film-shock film-shock-2" />
                      <span className="film-sparks" />
                    </>
                  )}
                </div>
              ) : reduced || !load ? (
                <img src={load || reduced ? src.poster : undefined} alt="" className="h-full w-full object-cover" decoding="async" />
              ) : (
                <video
                  ref={(el) => {
                    if (el) videos.current.set(key, el);
                    else videos.current.delete(key);
                  }}
                  src={src.video}
                  poster={src.poster}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        );
      })}
      {/* Leitura: escurece embaixo, onde o texto entra, e as bordas. */}
      <div data-film-shade className="absolute inset-x-0 bottom-0 h-[45%] transition-opacity duration-1000 bg-gradient-to-t from-[#060709]/85 via-[#060709]/40 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,transparent_45%,rgba(6,7,9,0.7)_100%)]" />
    </div>
  );
};

export default FilmLayer;
