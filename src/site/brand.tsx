import React from 'react';

/** O "A" da marca ATS (extraído da arte oficial em production/universo-3d/references). */
export const AtsMark: React.FC<{ className?: string; title?: string }> = ({ className = 'h-8 w-8', title }) => (
  <img src="/brand/ats-a.png" alt={title ?? ''} aria-hidden={title ? undefined : true} className={`object-contain ${className}`} width={128} height={91} decoding="async" />
);

/** Monograma oficial ATS (A + T + S na mesma linguagem) seguido de SISTEMAS espaçado. */
export const AtsWordmark: React.FC<{ className?: string; sub?: boolean }> = ({ className = 'h-6', sub = true }) => (
  <span className="flex items-center gap-3">
    <img src="/brand/ats-monograma.svg" alt="ATS" className={`w-auto ${className}`} width={252} height={100} decoding="async" />
    {sub && (
      <span aria-hidden className="border-l border-white/15 pl-3 text-[0.68rem] font-light tracking-[0.42em] text-[#aab6c2]">
        SISTEMAS
      </span>
    )}
  </span>
);

export const ATS = {
  name: 'ATS Sistemas de Automações',
  short: 'ATS Sistemas',
  cnpj: '65.402.484/0001-40',
  city: 'Espumoso, RS · Brasil',
  email: 'contato@atssistemas.ia.br',
  whatsappDisplay: '(54) 99146-2117',
  instagram: 'https://www.instagram.com/ats_sistemas',
};
