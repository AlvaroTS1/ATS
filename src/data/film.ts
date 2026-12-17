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
  /** Quadro parado com efeitos em tempo real (onda de choque, faíscas) no lugar do vídeo. */
  still?: boolean;
  /** Vídeo de entrada que toca sozinho ao abrir a página, antes do quadro parado. */
  intro?: string;
  /** Vídeo que toca depois do impacto, por cima do quadro parado, e fica no último quadro. */
  after?: string;
  /** Quadro calmo: sem onda de choque nem faíscas (fechamento). */
  calm?: boolean;
}

export const film: Partial<Record<ShotKey, FilmClip>> = {
  hero: { file: 'pouso', still: true, intro: 'chegada', after: 'levantar', alt: 'Algo rasga o céu e estoura a claraboia: é o robô ATS, que desce voando e pousa com impacto no hangar, entre fumaça.' },
  about: { file: 'capacete', alt: 'Visão de dentro do capacete do robô ATS, com o painel holográfico azul ligando.' },
  ecosystem: { file: 'holograma', alt: 'O robô ATS projeta na palma da mão o holograma de um aplicativo.' },
  'product:comanda-certa': { file: 'comanda-certa', alt: 'No visor do robô, um bar à noite: o cliente mostra o QR Code no celular e é servido, sem ficha de papel.' },
  'product:votrix': { file: 'votrix', alt: 'O robô projeta um holograma: o voto sai do celular, vira um envelope selado e entra numa corrente de blocos.' },
  'product:ananke': { file: 'ananke', alt: 'No visor do robô, uma cidade sem sinal de celular; as mensagens passam de pessoa em pessoa até o socorro.' },
  'product:ats-mei': { file: 'ats-mei', alt: 'O robô projeta a bancada de um pequeno empreendedor e a declaração anual conferida, pronta para enviar.' },
  'product:ats-capital': { file: 'ats-capital', alt: 'No visor do robô, as receitas do mês viram um cálculo explicado e um recibo arquivado.' },
  'product:marte-netuno': { file: 'marte-netuno', alt: 'No visor do robô, duas esferas de energia, uma laranja e uma azul, giram dentro do escudo hexagonal do Protocolo TITAN.' },
  'product:fusion-buy': { file: 'fusion-buy', alt: 'No visor do robô, uma pessoa fotografa um produto e as opções são comparadas até sobrar a melhor escolha.' },
  'product:reencontra-familia': { file: 'reencontra-familia', alt: 'O robô projeta um parque: alguém escaneia o QR Code da pulseira de uma criança, os pais recebem a localização e a reencontram.' },
  'product:reencontra-business': { file: 'reencontra-business', alt: 'No visor do robô, um funcionário escaneia o QR Code da ferramenta e do notebook, e o registro vai para o painel do gestor.' },
  'product:reencontra-food': { file: 'reencontra-food', alt: 'No visor do robô, o cliente escaneia o QR Code da mesa, o cardápio abre no celular e o pedido chega na cozinha.' },
  'product:estoque-facil': { file: 'estoque-facil', alt: 'No visor do robô, frutas perto da validade acendem um alerta e ganham desconto antes de virar perda.' },
  'product:coffee-break': { file: 'coffee-break', alt: 'O robô projeta um escritório: o funcionário pede o café pelo aplicativo e retira no balcão, sem fila.' },
  final: { file: 'fechamento', still: true, calm: true, alt: 'O robô ATS estende a mão e projeta no ar o holograma da marca A da ATS.' },
};

export const filmSrc = (c: FilmClip) => ({ video: c.still ? '' : `/filme/${c.file}.mp4`, poster: `/filme/${c.file}.webp` });
