import React from 'react';
import { ArrowRight, ArrowUpRight, Download } from 'lucide-react';
import type { ProductCTA, ProductStatus } from '../../data/products';

/** Botão/link com área de toque de 48px. */
export const Cta: React.FC<{
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'ghost';
  external?: boolean;
  download?: boolean;
  accent?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}> = ({ href, children, variant = 'primary', external, download, accent, className = '', onClick }) => {
  const base =
    'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.95rem] font-medium tracking-wide transition-[background,border,box-shadow,transform] duration-300 active:scale-[0.98]';
  const style =
    variant === 'primary'
      ? 'bg-[#e8ecef] text-[#0a0c0f] hover:bg-white hover:shadow-[0_0_32px_rgba(232,236,239,0.25)]'
      : 'border border-white/15 bg-white/[0.03] text-white backdrop-blur-md hover:border-white/35 hover:bg-white/[0.07]';
  const Icon = download ? Download : external ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={href}
      onClick={onClick}
      className={`${base} ${style} ${className}`}
      style={variant === 'primary' && accent ? { boxShadow: `0 0 0 1px ${accent}55` } : undefined}
      {...(external && !download ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...(download ? { download: '' } : {})}
    >
      {children}
      <Icon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
    </a>
  );
};

export const ProductCtas: React.FC<{ ctas: ProductCTA[]; accent: string; name: string }> = ({ ctas, accent, name }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
    {ctas
      .filter((c) => c.href)
      .map((c) => (
        <Cta key={c.label} href={c.href!} variant={c.variant} external={c.external} download={c.download} accent={accent}>
          {c.label}
          {c.external && !c.download && <span className="sr-only"> (abre {name} em nova aba)</span>}
        </Cta>
      ))}
  </div>
);

export const StatusPill: React.FC<{ status: ProductStatus }> = ({ status }) => {
  const map = {
    available: { label: 'No ar', cls: 'text-[#9be7bf] border-[#32F08C]/30 bg-[#32F08C]/[0.06]' },
    beta: { label: 'Beta aberto', cls: 'text-[#e6d3a3] border-[#d8c08a]/30 bg-[#d8c08a]/[0.06]' },
    soon: { label: 'Em preparação', cls: 'text-[#c9d1d9] border-white/15 bg-white/[0.04]' },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] ${map.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {map.label}
    </span>
  );
};

export const Eyebrow: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <p className={`font-mono text-[0.72rem] uppercase tracking-[0.22em] text-[#8fa3b6] ${className}`}>{children}</p>
);

/**
 * Painel de vidro escuro: garante leitura em cima da cena 3D (mais opaco no celular).
 * Com o filme ligado (`html.film-on`), vira painel holográfico dentro do filme (ver index.css).
 */
export const Glass: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div data-hud className={`rounded-3xl border border-white/[0.08] bg-[#0a0c0f]/80 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:bg-[#0a0c0f]/65 ${className}`}>
    {children}
  </div>
);

/** Rolagem suave para uma âncora, respeitando movimento reduzido. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}
