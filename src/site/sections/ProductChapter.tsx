import React from 'react';
import { Check } from 'lucide-react';
import { ANANKE_APK_INFO, type Product } from '../../data/products';
import { Glass, ProductCtas, StatusPill } from './ui';

/**
 * Capítulo de um produto: a câmera para diante do artefato dele no anel; o painel fica do lado
 * oposto (desktop) ou na metade de baixo (celular). A seção é mais alta que a tela para a câmera
 * "segurar" o plano enquanto a pessoa lê.
 */
const ProductChapter: React.FC<{ product: Product; index: number; total: number }> = ({ product: p, index, total }) => {
  const right = index % 2 === 1; // alterna o lado do painel; a câmera alterna junto (path.ts)
  const Icon = p.icon;
  return (
    <section
      id={p.id}
      data-shot={`product:${p.id}`}
      className="relative flex min-h-[135svh] items-end px-5 pb-16 pt-[52svh] sm:px-8 lg:min-h-[130svh] lg:items-center lg:py-32"
      aria-labelledby={`${p.id}-nome`}
    >
      <div className={`mx-auto flex w-full max-w-7xl ${right ? 'lg:justify-end' : ''}`}>
        <Glass className="w-full max-w-xl p-6 sm:p-9">
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#8fa3b6]">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <StatusPill status={p.status} />
          </div>
          <div className="mt-5 flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border" style={{ borderColor: `${p.accent.from}40`, color: p.accent.from, background: `${p.accent.from}0d` }}>
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <h2 id={`${p.id}-nome`} className="text-2xl font-semibold tracking-[-0.01em] text-white sm:text-3xl">
                {p.name}
              </h2>
              <p className="text-sm text-[#8d99a5]">{p.category}</p>
            </div>
          </div>
          <p className="mt-5 text-lg leading-snug text-[#e3e7ea]">{p.tagline}</p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-[#8fa3b6]">O problema</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#b9c2cb]">{p.problem}</dd>
            </div>
            <div className="rounded-2xl border p-4" style={{ borderColor: `${p.accent.from}33`, background: `${p.accent.from}0a` }}>
              <dt className="font-mono text-[0.68rem] uppercase tracking-[0.18em]" style={{ color: p.accent.from }}>
                O que muda
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-[#dfe4e8]">{p.benefit}</dd>
            </div>
          </dl>

          <ul className="mt-6 space-y-3">
            {p.highlights.map((h) => (
              <li key={h.title} className="flex gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: p.accent.from }} aria-hidden />
                <p className="text-sm leading-relaxed text-[#9aa6b2]">
                  <span className="font-medium text-white">{h.title}.</span> {h.description}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <ProductCtas ctas={p.ctas} accent={p.accent.from} name={p.name} />
            {p.id === 'ananke' && (
              <p className="mt-3 text-xs text-[#7d8894]">
                APK {ANANKE_APK_INFO.version} · {ANANKE_APK_INFO.size} · {ANANKE_APK_INFO.minAndroid}. O Android pede para permitir a instalação desta fonte na primeira vez.
              </p>
            )}
            {p.status === 'soon' && <p className="mt-3 text-xs text-[#7d8894]">Em uso interno e em preparação para o público. Ainda sem data de lançamento.</p>}
          </div>
        </Glass>
      </div>
    </section>
  );
};

export default ProductChapter;
