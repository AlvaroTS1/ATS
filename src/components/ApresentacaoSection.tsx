import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Clapperboard, Volume2, VolumeX } from 'lucide-react';
import SectionHeading from './ui/SectionHeading';

/**
 * Filme de apresentação da ATS (15 s). Base gerada no Dreamina e, por cima,
 * recortes REAIS do site como painéis de vidro em perspectiva (pós-produção
 * local em `mcp-servers/ats-3d/render_v3.py`).
 *
 * Peso: nada é baixado antes de a seção chegar perto da tela
 * (`preload="none"` + a fonte só é definida pelo IntersectionObserver).
 * O celular recebe a versão 720p (3,9 MB); o desktop, a 1080p (9,9 MB).
 * Toca sem som quando ao menos metade do vídeo está visível e pausa ao sair.
 * Com `prefers-reduced-motion`, não toca sozinho: fica a capa e o play.
 */
const BASE = '/cinematic/apresentacao';

const ApresentacaoSection: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);

  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    // 1º observador: define a fonte quando a seção está a ~1 tela de distância.
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          const mobile = window.matchMedia('(max-width: 767px)').matches;
          setSrc(`${BASE}/${mobile ? 'mobile' : 'desktop'}.mp4`);
          near.disconnect();
        }
      },
      { rootMargin: '100% 0px' },
    );
    near.observe(el);

    // 2º observador: toca/pausa conforme a visibilidade.
    const view = new IntersectionObserver(
      (entries) => {
        const v = videoRef.current;
        if (!v) return;
        for (const e of entries) {
          if (e.intersectionRatio >= 0.5) {
            if (!reduceMotion) void v.play().catch(() => undefined);
          } else if (!v.paused) {
            v.pause();
          }
        }
      },
      { threshold: [0, 0.5, 1] },
    );
    view.observe(el);
    return () => {
      near.disconnect();
      view.disconnect();
    };
  }, [reduceMotion]);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) void v.play().catch(() => undefined);
  };

  return (
    <section id="apresentacao" className="relative py-20 md:py-28 bg-space-black/80 overflow-hidden">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] max-w-full h-[420px] bg-gradient-to-r from-neon-cyan/[0.06] to-cyber-purple/[0.06] rounded-full blur-3xl pointer-events-none" />
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <SectionHeading
          eyebrow="Apresentação"
          eyebrowIcon={<Clapperboard className="w-3.5 h-3.5 text-neon-cyan" />}
          title={
            <>
              A ATS em{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-cyber-purple">
                15 segundos
              </span>
            </>
          }
          description="O núcleo ATS e o ecossistema que nasce dele, com as telas reais do nosso site."
        />

        <div
          ref={wrapRef}
          className="relative mx-auto mt-10 md:mt-14 max-w-5xl overflow-hidden rounded-2xl border border-white/[0.08] bg-black shadow-[0_30px_120px_-30px_rgba(41,171,226,0.25)]"
        >
          <video
            ref={videoRef}
            className="block w-full aspect-video object-cover"
            src={src ?? undefined}
            poster={`${BASE}/poster.webp`}
            preload="none"
            muted
            loop
            playsInline
            controls={reduceMotion}
            aria-label="Filme de apresentação da ATS Sistemas, 15 segundos"
          />
          {!reduceMotion && (
            <button
              type="button"
              onClick={toggleSound}
              className="absolute bottom-3 right-3 md:bottom-4 md:right-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur hover:bg-black/80 transition-colors"
              aria-label={muted ? 'Ativar o som' : 'Desativar o som'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {muted ? 'Ativar som' : 'Som ativo'}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default ApresentacaoSection;
