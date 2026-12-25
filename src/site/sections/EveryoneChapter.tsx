import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Clapperboard, Fingerprint, Orbit, ScanEye, UserPlus } from 'lucide-react';
import type { Product } from '../../data/products';
import { EVERYONE_DOOR_URL, EVERYONE_INVITES, EVERYONE_JOIN_URL, EVERYONE_URL, readDoor, worldPoster, worldVideo, worlds, type Door } from '../../data/everyone';
import { ringOffset, ringPane, ringPosition } from '../worldRing';

const N = worlds.length;
const FEATURE_ICONS = [Orbit, ScanEye, Clapperboard, Fingerprint];

/** Pergunta ao EverYone se há vagas pelo site. Sem resposta, a página fica como está: nada é prometido. */
function useDoor(near: boolean): Door | null {
  const [door, setDoor] = useState<Door | null>(null);
  useEffect(() => {
    if (!near) return;
    const stop = new AbortController();
    fetch(EVERYONE_DOOR_URL, { signal: stop.signal, credentials: 'omit' })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => setDoor(readDoor(v)))
      .catch(() => undefined);
    return () => stop.abort();
  }, [near]);
  return door;
}

/**
 * Capítulo do EverYone: um palco próprio, no lugar do painel comum dos produtos. A rolagem gira a roda
 * com os mundos do aplicativo; as setas, as bolinhas e o deslizar levam ao mundo escolhido.
 * Com movimento reduzido, a página não prende a rolagem: só as setas trocam o mundo.
 */
const EveryoneChapter: React.FC<{ product: Product; index: number; total: number }> = ({ product: p, index, total }) => {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<number | null>(null);
  const manual = useRef(0);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [still, setStill] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null);
  const door = useDoor(near);

  const paint = useCallback(() => {
    const t = track.current;
    const r = ring.current;
    if (!t || !r) return;
    const box = t.getBoundingClientRect();
    const span = box.height - window.innerHeight;
    const pos = still || span <= 0 ? manual.current : ringPosition(-box.top / span, N);
    const width = cards.current[0]?.offsetWidth ?? 240;
    const radius = width * 2.1;
    r.style.perspective = `${radius}px`;
    cards.current.forEach((c, i) => {
      if (!c) return;
      const pane = ringPane(ringOffset(i, pos, N), width, radius, width * 0.12);
      c.style.transform = `translate(-50%, -50%) translate3d(${pane.x.toFixed(1)}px, 0, ${pane.z.toFixed(1)}px) rotateY(${pane.turn.toFixed(2)}deg)`;
      c.style.opacity = pane.opacity.toFixed(3);
      c.style.visibility = pane.opacity === 0 ? 'hidden' : 'visible';
    });
    setActive(Math.round(pos));
  }, [still]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    let raf = 0;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), paint()));
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // O tamanho da roda também muda quando o texto ao lado muda (vagas abertas).
    const ro = new ResizeObserver(schedule);
    if (ring.current) ro.observe(ring.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [paint]);

  useEffect(() => {
    if (!section.current || !ring.current) return;
    const close = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '150% 0px' });
    const seen = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.2 });
    close.observe(section.current);
    seen.observe(ring.current);
    return () => {
      close.disconnect();
      seen.disconnect();
    };
  }, []);

  // Só o mundo que está de frente ganha vida, e só depois de parar nele: um vídeo por vez.
  useEffect(() => {
    setPlaying(null);
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!onScreen || still || saving) return;
    const t = window.setTimeout(() => setPlaying(worlds[active].id), 260);
    return () => window.clearTimeout(t);
  }, [active, onScreen, still]);

  const go = (to: number) => {
    const i = Math.min(N - 1, Math.max(0, to));
    const t = track.current;
    if (!t) return;
    if (still) {
      manual.current = i;
      paint();
      return;
    }
    const top = t.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (i / (N - 1)) * (t.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };

  const world = worlds[active];
  return (
    <section
      ref={section}
      id={p.id}
      data-shot={`product:${p.id}`}
      data-cover
      data-still={still || undefined}
      className="ey"
      aria-labelledby={`${p.id}-nome`}
    >
      <div ref={track} className="ey-track">
        <div className="ey-stage">
          <div className="ey-sky" aria-hidden>
            {worlds.map((w, i) => (
              <span key={w.id} style={{ ['--tint' as string]: w.tint, opacity: i === active ? 1 : 0 }} />
            ))}
            <i className="ey-floor" />
          </div>

          <div className="ey-text">
            <div className="ey-brand">
              <img src="/everyone/everyone.svg" alt="EverYone" width={1124} height={500} className="ey-logo" />
              <span className="ey-pill">{door ? 'Vagas abertas' : 'Por convite'}</span>
            </div>
            <p className="ey-claim" lang="en">
              A new way to experience the social world.
            </p>
            <h2 id={`${p.id}-nome`} className="ey-title">
              <span className="sr-only">EverYone: </span>
              As redes sociais já conectaram pessoas. <b>Agora é hora de explorar novos mundos.</b>
            </h2>
          </div>

          <div
            ref={ring}
            className="ey-ring"
            onPointerDown={(e) => (swipe.current = e.clientX)}
            onPointerUp={(e) => {
              const from = swipe.current;
              swipe.current = null;
              if (from !== null && Math.abs(e.clientX - from) > 36) go(active + (e.clientX < from ? 1 : -1));
            }}
            onPointerCancel={() => (swipe.current = null)}
          >
            {worlds.map((w, i) => (
              <button
                key={w.id}
                ref={(el) => {
                  cards.current[i] = el;
                }}
                type="button"
                tabIndex={-1}
                aria-hidden
                className="ey-card"
                data-on={i === active || undefined}
                style={{ ['--tint' as string]: w.tint }}
                onClick={() => i !== active && go(i)}
              >
                {near && <img src={worldPoster(w.id)} alt="" width={540} height={720} decoding="async" draggable={false} />}
                {playing === w.id && <video src={worldVideo(w.id)} muted loop autoPlay playsInline disablePictureInPicture onPlaying={(e) => (e.currentTarget.dataset.on = '')} />}
              </button>
            ))}
          </div>

          <div className="ey-where">
            <button type="button" className="ey-arrow" aria-label="Mundo anterior" disabled={active === 0} onClick={() => go(active - 1)}>
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <p>
              <b>{world.name}</b>
              <span>{world.text}</span>
            </p>
            <button type="button" className="ey-arrow" aria-label="Próximo mundo" disabled={active === N - 1} onClick={() => go(active + 1)}>
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="ey-go">
            {door && (
              <a className="ey-btn" href={EVERYONE_JOIN_URL} target="_blank" rel="noopener noreferrer">
                <UserPlus className="h-5 w-5" aria-hidden /> CRIAR MINHA CONTA
                <span className="sr-only"> no EverYone (abre em nova aba)</span>
              </a>
            )}
            <a className={door ? 'ey-btn ey-btn-ghost' : 'ey-btn'} href={EVERYONE_URL} target="_blank" rel="noopener noreferrer">
              <span>
                EXPLORAR <span className="ey-name">EverYone</span>
              </span>
              <ArrowUpRight className="h-5 w-5" aria-hidden />
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <p className="ey-note">
              <span>
                {door ? (
                  <>
                    <b>{door.left === 1 ? 'Resta 1 vaga' : `Restam ${door.left} de ${door.spots} vagas`}.</b> Crie a conta por aqui e ganhe {EVERYONE_INVITES} convites para seus amigos.
                  </>
                ) : (
                  'Passeie pelos mundos em 3D sem criar conta.'
                )}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="ey-more">
        <div className="ey-intro">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#8fa3b6]">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {p.category}
          </p>
          <p className="ey-lead">{p.long}</p>
          <p className="ey-verbs">Entre. Explore. Descubra novas possibilidades.</p>
        </div>
        <ul className="ey-features">
          {p.highlights.map((h, i) => {
            const Icon = FEATURE_ICONS[i % FEATURE_ICONS.length];
            return (
              <li key={h.title}>
                <Icon className="h-6 w-6" aria-hidden />
                <h3>{h.title}</h3>
                <p>{h.description}</p>
              </li>
            );
          })}
        </ul>
        <div className="ey-join">
          <div>
            <h3>{door ? 'Entre pela ATS e ganhe 3 convites' : 'Como participar'}</h3>
            <p>
              {door
                ? `Uma vaga está guardada para quem chega por este site: crie a conta com o rosto, a digital ou o PIN do aparelho, sem senha, e chame ${EVERYONE_INVITES} amigos. É grátis, para quem tem 18 anos ou mais.`
                : `Nesta fase, as contas novas entram por convite de quem já participa, e cada pessoa tem ${EVERYONE_INVITES} para dar. Sem conta, você já pode passear pelos mundos. É grátis, para quem tem 18 anos ou mais.`}
            </p>
          </div>
          <a className="ey-btn" href={door ? EVERYONE_JOIN_URL : EVERYONE_URL} target="_blank" rel="noopener noreferrer">
            {door ? 'CRIAR MINHA CONTA' : <span>EXPLORAR <span className="ey-name">EverYone</span></span>}
            <ArrowUpRight className="h-5 w-5" aria-hidden />
            <span className="sr-only"> (abre o EverYone em nova aba)</span>
          </a>
        </div>
        <p className="ey-sign">
          <b>Powered by EverYthing</b>
          <span>Technology by ATS Sistemas</span>
        </p>
      </div>
    </section>
  );
};

export default EveryoneChapter;
