import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import { products } from '../../data/products';
import { useUniverse } from '../universeStore';
import { Eyebrow, scrollToId } from './ui';

/**
 * Visão do alto do anel do ecossistema. O índice é a "arquitetura de escolha": todos os produtos
 * de uma vez, com categoria em uma linha. Passar o dedo/mouse acende o artefato correspondente
 * na cena; tocar leva ao capítulo do produto.
 */
const Ecosystem: React.FC = () => {
  const setHover = useUniverse((s) => s.setHover);
  return (
    <section id="ecossistema" data-shot="ecosystem" className="relative px-5 py-28 sm:px-8 md:py-40" aria-labelledby="eco-titulo">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <Eyebrow>Ecossistema ATS</Eyebrow>
          <h2 id="eco-titulo" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.01em] text-white sm:text-5xl">
            {products.length} produtos. Uma engenharia.
          </h2>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-[#b9c2cb]">
            Cada produto ocupa o seu lugar no anel, com forma e cor próprias. Escolha um para entrar.
          </p>
        </div>
        <ul className="mt-10 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" onMouseLeave={() => setHover(null)}>
          {products.map((p, i) => (
            <li key={p.id} className="min-w-0">
              <a
                href={`#${p.id}`}
                onClick={(e) => (e.preventDefault(), setHover(null), scrollToId(p.id))}
                onMouseEnter={() => setHover(p.id)}
                onFocus={() => setHover(p.id)}
                onBlur={() => setHover(null)}
                className="group flex min-h-[4.5rem] items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0a0c0f]/75 px-5 py-3 backdrop-blur-xl transition-[border,background] duration-300 hover:border-white/20 hover:bg-[#0f1216]/85 focus-visible:border-white/30"
              >
                <span className="font-mono text-xs text-[#8a96a2]">{String(i + 1).padStart(2, '0')}</span>
                <span className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_12px_currentColor]" style={{ background: p.accent.from, color: p.accent.from }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-white">
                    {p.name}
                    {p.status !== 'available' && (
                      <span className="ml-2 font-mono text-[0.65rem] uppercase tracking-wider text-[#8fa3b6]">{p.status === 'beta' ? 'beta' : 'em preparação'}</span>
                    )}
                  </span>
                  <span className="block truncate text-sm text-[#8d99a5]">{p.category}</span>
                </span>
                <ArrowDownRight className="h-4 w-4 shrink-0 text-[#8a96a2] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-white" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Ecosystem;
