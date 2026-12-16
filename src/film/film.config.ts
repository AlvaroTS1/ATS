/**
 * O site como filme.
 *
 * A abertura do site é uma lista de CENAS. Cada cena é um trecho de filme
 * (quadros WebP extraídos do MP4) controlado pela rolagem, com BLOCOS de
 * texto real (HTML) que aparecem em janelas de tempo da própria cena.
 *
 * Para acrescentar um vídeo novo: extraia os quadros
 * (`mcp-servers/ats-3d/extract_frames.py <mp4> public/cinematic/film/<id>/d 16 1280 62`
 * e o mesmo para `m` com 12 fps) e acrescente uma entrada em `FILM_SCENES`.
 * Nenhum componente muda.
 */

export interface FrameSet {
  /** Prefixo da URL: `${base}${NNN}${ext}`. */
  base: string;
  count: number;
  digits: number;
  ext: string;
  width: number;
  height: number;
}

export type BeatId = 'hero' | 'ecossistema' | 'no-ar' | 'futuro';

export interface Beat {
  id: BeatId;
  /** Rótulo curto para o trilho lateral. */
  label: string;
  /** Janela, em segundos do trecho. */
  from: number;
  to: number;
  /** Segundos de entrada/saída; 0 = já visível na borda (primeira e última). */
  fadeIn: number;
  fadeOut: number;
}

export interface FilmScene {
  id: string;
  /** Duração do trecho, em segundos (para converter as janelas dos blocos). */
  duration: number;
  /** Quanto de rolagem a cena consome, em alturas de tela. */
  lengthVh: number;
  desktop: FrameSet;
  mobile: FrameSet;
  /** Ponto do quadro (0-1) que fica no centro quando o enquadramento corta (celular). */
  focus: [number, number];
  /** Quadro estático (sem movimento / sem JS de rolagem). */
  still: string;
  beats: Beat[];
}

const ROOT = '/cinematic/film/ats';

export const FILM_SCENES: FilmScene[] = [
  {
    id: 'ats-nucleo-ecossistema',
    // filme v3 sem o 1,1 s inicial (quase preto): 13,875 s
    duration: 13.875,
    lengthVh: 4.6,
    desktop: { base: `${ROOT}/d/f-`, count: 222, digits: 3, ext: '.webp', width: 1280, height: 720 },
    mobile: { base: `${ROOT}/m/f-`, count: 166, digits: 3, ext: '.webp', width: 1280, height: 720 },
    focus: [0.5, 0.5],
    still: `${ROOT}/final.webp`,
    beats: [
      { id: 'hero', label: 'Início', from: 0, to: 2.3, fadeIn: 0, fadeOut: 0.7 },
      { id: 'ecossistema', label: 'Ecossistema', from: 2.9, to: 7.6, fadeIn: 0.6, fadeOut: 0.6 },
      { id: 'no-ar', label: 'No ar', from: 7.9, to: 11.1, fadeIn: 0.6, fadeOut: 0.6 },
      { id: 'futuro', label: 'Futuro', from: 11.6, to: 13.875, fadeIn: 0.6, fadeOut: 0 },
    ],
  },
];

export const FILM_POSTER = `${ROOT}/poster.webp`;

/** Filme com som (o mesmo corte, com a trilha), para o botão "Assistir com som". */
export const FILM_WITH_SOUND = {
  desktop: '/cinematic/apresentacao/desktop.mp4',
  mobile: '/cinematic/apresentacao/mobile.mp4',
  poster: '/cinematic/apresentacao/poster.webp',
};
