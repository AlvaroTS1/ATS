import React from 'react';

/** O "A" da marca ATS (extraído da arte oficial em production/universo-3d/references). */
export const AtsMark: React.FC<{ className?: string; title?: string }> = ({ className = 'h-8 w-8', title }) => (
  <img src="/brand/ats-a.png" alt={title ?? ''} aria-hidden={title ? undefined : true} className={`object-contain ${className}`} width={128} height={91} decoding="async" />
);

export const ATS = {
  name: 'ATS Sistemas de Automações',
  short: 'ATS Sistemas',
  cnpj: '65.402.484/0001-40',
  city: 'Espumoso, RS · Brasil',
  email: 'contato@atssistemas.ia.br',
  whatsappDisplay: '(54) 9146-2117',
  instagram: 'https://www.instagram.com/ats.sistemas',
};
