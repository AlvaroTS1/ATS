import React from 'react';

/** A marca ATS (mesmo desenho do favicon e do núcleo 3D). */
export const AtsMark: React.FC<{ className?: string; title?: string }> = ({ className = 'h-8 w-8', title }) => (
  <svg viewBox="5 8 22 16" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
    <path
      d="M26.6677 23.7149H8.38057V20.6496H5.33301V8.38159H26.6677V23.7149ZM8.38057 20.6496H23.6201V11.4482H8.38057V20.6496Z"
      fill="currentColor"
    />
    <path d="M16.0011 16.0021L13.8461 18.1705L11.6913 16.0021L13.8461 13.8337L16.0011 16.0021ZM22.0963 16.0008L19.9414 18.1691L17.7865 16.0008L19.9414 13.8324L22.0963 16.0008Z" fill="#32F08C" />
  </svg>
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
