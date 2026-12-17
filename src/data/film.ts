import type { ShotKey } from '../universe/path';

/**
 * Filme do robô ATS (versão celular, 9:16). Cada seção do site toca o seu trecho, controlado
 * pela rolagem. Seção sem trecho mostra a cena 3D em tempo real. Os arquivos ficam em
 * `public/filme/` (H.264 480p, quadro-chave a cada 6 quadros para a rolagem ir e voltar).
 * Produção e roteiro: `production/universo-3d/roteiro-robo-celular.md`.
 */
export interface FilmClip {
  /** Nome do arquivo em /filme, sem extensão (.mp4 e capa .webp). */
  file: string;
  /** Descrição para quem não vê o vídeo (o vídeo em si é decorativo). */
  alt: string;
}

export const film: Partial<Record<ShotKey, FilmClip>> = {
  about: { file: 'capacete', alt: 'Visão de dentro do capacete do robô ATS, com o painel holográfico azul ligando.' },
  ecosystem: { file: 'holograma', alt: 'O robô ATS projeta na palma da mão o holograma de um aplicativo.' },
};

export const filmSrc = (c: FilmClip) => ({ video: `/filme/${c.file}.mp4`, poster: `/filme/${c.file}.webp` });
