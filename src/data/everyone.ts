/**
 * EverYone no site: os sete mundos que existem no aplicativo e a porta de cadastro do site.
 * Imagens e vídeos em `public/everyone/` são gravados do próprio aplicativo (scripts/everyone/mundos.mjs).
 */
export const EVERYONE_URL = 'https://everyone.atssistemas.ia.br';
/** Cadastro sem pedir convite, enquanto a porta estiver aberta no painel do EverYone. */
export const EVERYONE_JOIN_URL = `${EVERYONE_URL}/ats`;
export const EVERYONE_DOOR_URL = `${EVERYONE_URL}/api/door`;
/** Convites que cada pessoa ganha ao criar a conta (LIMITS.invites no EverYone). */
export const EVERYONE_INVITES = 3;

export interface World {
  id: string;
  name: string;
  text: string;
  /** Luz do mundo no palco. */
  tint: string;
}

export const worlds: World[] = [
  { id: 'interstellar', name: 'Interestelar', text: 'Nebulosas, um planeta com anéis e um buraco negro.', tint: '#7a4dff' },
  { id: 'ocean', name: 'Oceano', text: 'Um recife com cardumes, raias e águas-vivas.', tint: '#0fa3c9' },
  { id: 'forest', name: 'Floresta', text: 'Sol entre as árvores, neblina baixa e folhas ao vento.', tint: '#4fa35a' },
  { id: 'city', name: 'Cyberpunk', text: 'Um terraço molhado no alto da cidade, à noite.', tint: '#3d6bff' },
  { id: 'savanna', name: 'Savana', text: 'Fim de tarde dourado, acácias e horizonte aberto.', tint: '#e08a35' },
  { id: 'dimension', name: 'Dimensão', text: 'Arcos, escadas e cubos em um céu sem chão.', tint: '#b45bd6' },
  { id: 'planet', name: 'Planeta', text: 'O modo clássico, com janelas em volta da Terra.', tint: '#2f7bff' },
];

export const worldPoster = (id: string) => `/everyone/${id}.webp`;
export const worldVideo = (id: string) => `/everyone/${id}.mp4`;

/** Resposta de `EVERYONE_DOOR_URL`. Qualquer coisa fora do formato vale como porta fechada. */
export interface Door {
  left: number;
  spots: number;
}
export function readDoor(v: unknown): Door | null {
  const d = v as { on?: unknown; left?: unknown; spots?: unknown } | null;
  if (!d || d.on !== true || !Number.isInteger(d.left) || !Number.isInteger(d.spots)) return null;
  const left = d.left as number;
  const spots = d.spots as number;
  return left > 0 && spots >= left ? { left, spots } : null;
}
