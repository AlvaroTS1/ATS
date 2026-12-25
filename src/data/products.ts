import {
  ShieldCheck,
  ShoppingBag,
  Coffee,
  Boxes,
  Vote,
  Infinity as InfinityIcon,
  Bot,
  QrCode,
  FileCheck2,
  Landmark,
  ScanQrCode,
  UtensilsCrossed,
  Orbit,
  type LucideIcon,
} from 'lucide-react';

/**
 * `beta` = público e instalável, mas ainda em fase de testes (ex.: APK fora da loja).
 * `soon` = em preparação: aparece com o estado declarado, sem link de aplicativo.
 */
export type ProductStatus = 'available' | 'beta' | 'soon';

/** APK da ANANKE servido pelo próprio site. */
export const ANANKE_APK_URL: string | null = '/downloads/ananke-0.9.0-beta.apk';
export const ANANKE_APK_INFO = { version: '0.9 beta', size: '6,7 MB', minAndroid: 'Android 7 ou superior' };
export const ANANKE_WEB_URL = 'https://ananke-three.vercel.app';

const WHATSAPP = '555491462117';
const wa = (msg: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

export interface ProductCTA {
  label: string;
  href?: string;
  /** Mantido por compatibilidade com componentes antigos; nenhum produto usa lista de espera. */
  waitlist?: boolean;
  variant: 'primary' | 'ghost';
  external?: boolean;
  download?: boolean;
}

export interface Product {
  id: string;
  name: string;
  /** Frase de posicionamento (uma linha). */
  tagline: string;
  /** Categoria curta acima do nome. */
  category: string;
  status: ProductStatus;
  /** Descrição curta. */
  short: string;
  /** Descrição longa (contextos de detalhe). */
  long: string;
  /** O problema que o produto resolve, em uma frase. */
  problem: string;
  /** O principal benefício, em uma frase. */
  benefit: string;
  /** Três funcionalidades reais. */
  highlights: { title: string; description: string }[];
  icon: LucideIcon;
  /** Cor de assinatura do produto (luz e detalhes da cena 3D). */
  accent: { from: string; to: string; glow: string };
  ctas: ProductCTA[];
}

/**
 * Fonte única do ecossistema ATS. Menu, cenas 3D, capítulos, rodapé e testes leem daqui:
 * um produto novo entra em um lugar só e aparece em todo o site.
 * Conferido nos repositórios e nos sites publicados (16/12/2026; EverYone em 24/12/2026). Não acrescente número,
 * depoimento ou integração que não exista.
 */
export const products: Product[] = [
  {
    id: 'everyone',
    name: 'EverYone',
    category: 'Rede social em mundos 3D · App web',
    tagline: 'Uma rede social em que você entra.',
    status: 'beta',
    short:
      'Uma rede social em que você entra: publicações e vídeos ficam em volta de você, em mundos 3D ou na sua sala, pela câmera do celular.',
    long:
      'EverYone é uma nova experiência social que combina interação, exploração e universos digitais em um ambiente imersivo. As publicações e os vídeos ficam em volta de você: no espaço, no fundo do mar, numa cidade à noite ou na sua sala.',
    problem: 'Rede social virou uma lista que passa pelo dedo: muita coisa na tela e nenhum lugar para estar.',
    benefit: 'Você entra, olha em volta e encontra pessoas e histórias dentro de um lugar.',
    highlights: [
      { title: 'Mundos em 3D', description: 'Sete mundos para passear, do recife ao buraco negro, com as publicações à sua volta.' },
      { title: 'Realidade aumentada', description: 'Aponte a câmera do celular e as publicações aparecem no lugar onde você está.' },
      { title: 'Filme Juntos', description: 'Você grava 6 segundos, outra pessoa continua. O filme nasce a várias mãos.' },
      { title: 'Entrada sem senha', description: 'O rosto, a digital ou o PIN do aparelho abrem a conta. Nada para decorar.' },
    ],
    icon: Orbit,
    accent: { from: '#6AA1FF', to: '#2F7BFF', glow: 'rgba(106,161,255,0.35)' },
    ctas: [{ label: 'Explorar o EverYone', href: 'https://everyone.atssistemas.ia.br', variant: 'primary', external: true }],
  },
  {
    id: 'comanda-certa',
    name: 'Comanda Certa',
    category: 'Bares, eventos e restaurantes · SaaS',
    tagline: 'Seu dinheiro, seu estoque e seu consumo sob controle.',
    status: 'available',
    short:
      'Carteira digital pré-paga, fichas digitais, recarga por PIX e consumo por QR Code para bares, restaurantes, eventos, clubes e cantinas.',
    long:
      'O cliente recarrega por PIX e consome pelo QR no próprio celular, sem instalar nada; o atendente lê o QR, escolhe o produto e confirma; o dono acompanha caixa, estoque, equipe e relatórios em tempo real.',
    problem: 'Fila no caixa, ficha de papel que some e consumo que ninguém consegue conferir no fim da noite.',
    benefit: 'O cliente paga antes pelo PIX e consome pelo QR; o dono vê caixa e estoque na hora.',
    highlights: [
      { title: 'Carteira e fichas digitais', description: 'Saldo pré-pago com recarga por PIX e fichas digitais no QR pessoal do cliente.' },
      { title: 'Atendimento em segundos', description: 'A equipe lê o QR, escolhe o produto e confirma. Pedidos do app chegam numa fila com código de retirada.' },
      { title: 'Controle do dono', description: 'Caixa, estoque, equipe, auditoria e relatórios num painel único, separado por unidade.' },
    ],
    icon: QrCode,
    accent: { from: '#7FD1A8', to: '#4E9C78', glow: 'rgba(127,209,168,0.35)' },
    ctas: [
      { label: 'Conhecer o Comanda Certa', href: 'https://comandacerta.atssistemas.ia.br', variant: 'primary', external: true },
      { label: 'Teste grátis', href: 'https://comandacerta.atssistemas.ia.br/comecar', variant: 'ghost', external: true },
    ],
  },
  {
    id: 'votrix',
    name: 'VOTRIX',
    category: 'Votação digital verificável · SaaS',
    tagline: 'Seu voto verificável, intransferível e imutável.',
    status: 'available',
    short:
      'Votações e assembleias online com voto secreto e resultado que qualquer pessoa pode conferir. Prova registrada em blockchain.',
    long:
      'Plataforma de votação para condomínios, associações, cooperativas, conselhos e universidades. A cédula é cifrada no aparelho, cada participante recebe uma credencial única e anônima e cada voto é selado num quadro público encadeado por hashes, com as raízes de Merkle carimbadas no Bitcoin.',
    problem: 'Assembleia online em que ninguém consegue provar que o resultado não foi mexido.',
    benefit: 'Voto secreto com resultado que qualquer participante recalcula e confere.',
    highlights: [
      { title: 'Verificável', description: 'Comprovante com código de rastreio e verificador independente que recalcula a apuração inteira.' },
      { title: 'Intransferível', description: 'Credencial única e anônima por pessoa: uma credencial, um voto. CPF verificado contra contas duplicadas.' },
      { title: 'Imutável', description: 'Corrente de blocos por hash: mudar um voto quebra a corrente. Raízes carimbadas no Bitcoin.' },
    ],
    icon: Vote,
    accent: { from: '#9FC2E6', to: '#6E94BA', glow: 'rgba(159,194,230,0.35)' },
    ctas: [{ label: 'Conhecer o VOTRIX', href: 'https://votrix.atssistemas.ia.br', variant: 'primary', external: true }],
  },
  {
    id: 'ananke',
    name: 'ANANKE',
    category: 'Comunicação de emergência · App Android',
    tagline: 'Conectados. Sempre. Mesmo quando a internet cai.',
    status: 'beta',
    short:
      'Rede de comunicação de emergência que funciona sem internet: mensagens cifradas passam de celular em celular, com SOS, alertas e mapa comunitário.',
    long:
      'A ANANKE transforma os celulares próximos numa rede própria, por Wi-Fi local e Bluetooth, sem servidor central e sem operadora. Cada mensagem é cifrada de ponta a ponta e pode saltar de aparelho em aparelho até chegar ao destino, com recibo assinado de entrega.',
    problem: 'Enchente, apagão ou rede congestionada: a internet some justamente quando mais se precisa falar com alguém.',
    benefit: 'Os celulares próximos viram a rede: a mensagem chega mesmo sem internet e sem operadora.',
    highlights: [
      { title: 'Funciona sem internet', description: 'Celulares próximos se conectam por Wi-Fi local ou Bluetooth e repassam mensagens (até 6 saltos), sem servidor.' },
      { title: 'SOS com confirmação', description: 'Pedido de ajuda com coordenadas do GPS; cada aparelho que recebe devolve uma confirmação assinada.' },
      { title: 'Mapa comunitário', description: 'Hospitais, abrigos, água e bloqueios, com regiões para uso offline e selo de oficial, confirmada ou contestada.' },
    ],
    icon: InfinityIcon,
    accent: { from: '#D8C08A', to: '#A28A5A', glow: 'rgba(216,192,138,0.35)' },
    ctas: [
      { label: 'Baixar APK (Android)', href: ANANKE_APK_URL ?? ANANKE_WEB_URL, variant: 'primary', external: true, download: Boolean(ANANKE_APK_URL) },
      { label: 'Abrir a versão web', href: ANANKE_WEB_URL, variant: 'ghost', external: true },
    ],
  },
  {
    id: 'ats-mei',
    name: 'ATS MEI',
    category: 'Declaração anual do MEI · App',
    tagline: 'Sua declaração anual sem complicação.',
    status: 'available',
    short:
      'Organiza o faturamento do MEI, confere os valores com as regras do ano e entrega a DASN-SIMEI pronta para enviar no canal oficial.',
    long:
      'O ATS MEI guia o microempreendedor mês a mês: faturamento por tipo de atividade, limite proporcional, alertas de excesso e um pacote com os valores de cada campo da DASN-SIMEI e o passo a passo, enviado por e-mail e WhatsApp. A transmissão continua sendo feita no canal oficial, que é gratuito.',
    problem: 'Todo ano o MEI precisa declarar o faturamento e tem medo de errar valor, limite ou prazo.',
    benefit: 'Valores conferidos campo a campo e o passo a passo até o envio no canal oficial.',
    highlights: [
      { title: 'Passo a passo guiado', description: 'Uma etapa por vez: faturamento mensal, comércio ou serviço, empregado e revisão.' },
      { title: 'Regras do ano aplicadas', description: 'Limite proporcional, tolerância de 20% e alertas de excesso conforme a LC 123/2006.' },
      { title: 'Pacote pronto', description: 'Valores de cada campo, demonstrativo em PDF e roteiro de envio, por e-mail e WhatsApp.' },
    ],
    icon: FileCheck2,
    accent: { from: '#8FB8D8', to: '#5F86A6', glow: 'rgba(143,184,216,0.35)' },
    ctas: [{ label: 'Fazer minha declaração', href: 'https://ats-mei.vercel.app', variant: 'primary', external: true }],
  },
  {
    id: 'ats-capital',
    name: 'ATS CAPITAL',
    category: 'Gestão tributária · Simples Nacional',
    tagline: 'Sua empresa. Sem atrito.',
    status: 'available',
    short:
      'Receitas organizadas, cálculo do Simples Nacional explicado linha a linha e o caminho até o PGDAS-D sem adivinhação.',
    long:
      'O ATS CAPITAL importa as receitas da empresa (XML de NF-e, NFC-e e NFS-e, planilha ou manual), calcula o Simples Nacional com memória de cálculo e fonte legal e conduz o fechamento do mês até o PGDAS-D, guardando recibo, DAS e comprovante.',
    problem: 'Fechar o Simples todo mês sem saber de onde veio a alíquota nem se o DAS bate com o cálculo.',
    benefit: 'Cada tributo explicado, com a versão da regra e a lei de onde veio.',
    highlights: [
      { title: 'Receitas importadas', description: 'XML de NF-e, NFC-e e NFS-e (um a um ou em ZIP) e planilha; canceladas e repetidas ficam fora da soma.' },
      { title: 'Cálculo explicado', description: 'Faturamento de 12 meses, faixa, alíquota efetiva e repartição por tributo, com memória de cálculo.' },
      { title: 'Mês fechado com prova', description: 'Seis etapas até o DAS pago: transmitida só com recibo anexado do portal oficial.' },
    ],
    icon: Landmark,
    accent: { from: '#9DB6C6', to: '#5E7F92', glow: 'rgba(157,182,198,0.35)' },
    ctas: [{ label: 'Conhecer o ATS CAPITAL', href: 'https://ats-capital.vercel.app', variant: 'primary', external: true }],
  },
  {
    id: 'marte-netuno',
    name: 'Marte & Netuno',
    category: 'Assistentes de IA por voz · Protocolo TITAN',
    tagline: 'Marte comanda. Netuno protege. TITAN garante.',
    status: 'soon',
    short:
      'Dois assistentes de IA que conversam por voz em tempo real: Marte executa tarefas, Netuno cuida da segurança. Por dentro, o Protocolo TITAN.',
    long:
      'Marte e Netuno formam o sistema de assistentes de IA da ATS, hoje em uso interno e em preparação para o público. O Protocolo TITAN é a camada de proteção: ações críticas só com a biometria do dono e um registro de segurança encadeado por hashes, conferido de fora por uma âncora independente.',
    problem: 'Assistentes que agem no seu computador precisam de um limite claro do que podem fazer sozinhos.',
    benefit: 'Conversa por voz com ações críticas travadas pela biometria e um registro que não pode ser reescrito.',
    highlights: [
      { title: 'Conversa por voz', description: 'Chame "Marte" ou "Netuno" e converse em tempo real, em português.' },
      { title: 'Protocolo TITAN', description: 'Ações críticas só com a biometria do dono; o registro é encadeado por SHA-256 e conferido por âncora externa.' },
      { title: 'Modo Sentinela', description: 'Localiza o celular, dispara alarme e bloqueia o aparelho em caso de perda ou roubo.' },
    ],
    icon: Bot,
    accent: { from: '#D08A6A', to: '#5C82B0', glow: 'rgba(208,138,106,0.35)' },
    ctas: [
      { label: 'Quero saber mais', href: wa('Olá! Quero saber mais sobre o Marte & Netuno (Protocolo TITAN).'), external: true, variant: 'primary' },
    ],
  },
  {
    id: 'fusion-buy',
    name: 'Fusion Buy',
    category: 'Assistente de compras · IA',
    tagline: 'Descreva, fale ou fotografe. A IA compara por você.',
    status: 'available',
    short:
      'Um assistente de IA que entende o que você precisa, compara opções e recomenda a melhor compra, com contexto e preço.',
    long:
      'O Fusion Buy é um assistente de compras conversacional: você descreve, fala ou fotografa o que procura e ele interpreta a intenção, compara alternativas, resume prós e contras e recomenda a escolha para o seu caso.',
    problem: 'Horas abrindo abas e comparando fichas técnicas para decidir uma compra.',
    benefit: 'Uma conversa no lugar da pesquisa: opções comparadas e uma recomendação justificada.',
    highlights: [
      { title: 'Busca por intenção', description: 'Descreva em linguagem natural, por texto, voz ou foto; a IA entende o contexto.' },
      { title: 'Comparação inteligente', description: 'Avalia opções, preços e características e resume prós e contras.' },
      { title: 'Recomendação com motivo', description: 'Sugere a melhor escolha para o seu caso, com justificativa clara.' },
    ],
    icon: ShoppingBag,
    accent: { from: '#C3B2D6', to: '#8E7CA6', glow: 'rgba(195,178,214,0.35)' },
    ctas: [{ label: 'Experimentar o Fusion Buy', href: 'https://fusionbuy.atssistemas.ia.br', variant: 'primary', external: true }],
  },
  {
    id: 'reencontra-familia',
    name: 'Reencontra Família',
    category: 'Proteção de pessoas e pets · SaaS',
    tagline: 'Proteção para quem importa.',
    status: 'available',
    short:
      'Um QR Code discreto conecta quem encontra a quem cuida: crianças, idosos, pessoas com Alzheimer ou autismo e pets, cada um com um perfil protegido.',
    long:
      'A família cria um perfil protegido com QR Code próprio, numa pulseira, etiqueta ou coleira. Quem encontra escaneia pelo celular, sem aplicativo; a família é avisada na hora, com a localização aproximada, e conversa anonimamente com quem encontrou.',
    problem: 'Quem encontra uma criança, um idoso ou um pet perdido não sabe a quem recorrer.',
    benefit: 'Quem escaneia o QR fala com a família, que é avisada na hora com a localização aproximada.',
    highlights: [
      { title: 'Perfil protegido', description: 'Um QR por pessoa ou pet, sem nome nem dado pessoal no link. Quem encontra vê só nome, categoria e a mensagem da família.' },
      { title: 'Aviso na hora', description: 'A família é notificada assim que o QR é escaneado, com a localização aproximada da leitura.' },
      { title: 'Chat anônimo', description: 'Conversa entre família e quem encontrou, numa sessão que expira em 24 horas, sem troca de contato.' },
    ],
    icon: ShieldCheck,
    accent: { from: '#E39A8E', to: '#B06A60', glow: 'rgba(227,154,142,0.35)' },
    ctas: [{ label: 'Conhecer o Reencontra Família', href: 'https://reencontra.atssistemas.ia.br/familia', variant: 'primary', external: true }],
  },
  {
    id: 'reencontra-business',
    name: 'Reencontra Business',
    category: 'Controle operacional por QR Code · SaaS',
    tagline: 'Um QR Code. Mil possibilidades.',
    status: 'available',
    short:
      'Cada ferramenta, equipamento, material e local da empresa ganha um QR Code: o funcionário escaneia, o sistema registra e o gestor vê tudo no painel.',
    long:
      'Substitui papel e planilhas por registro automático: quem retirou cada ferramenta, onde está cada notebook, o consumo de materiais por funcionário e o ponto pelo QR do local. Funciona no navegador do celular e pode ser instalado na tela inicial.',
    problem: 'Ferramenta some, material acaba sem aviso e ninguém sabe quem fez o quê.',
    benefit: 'Cada movimentação vira histórico: quem usa, onde está e desde quando.',
    highlights: [
      { title: 'Locate', description: 'Onde está cada equipamento, quem usa e desde quando. Furadeira, notebook ou celular da empresa.' },
      { title: 'Estoque', description: 'Entradas, saídas, saldo e mínimo de materiais, com consumo registrado por funcionário.' },
      { title: 'Jornada', description: 'Registro de jornada pelo celular, lendo o QR Code do local de trabalho.' },
    ],
    icon: ScanQrCode,
    accent: { from: '#E0B45C', to: '#A9812F', glow: 'rgba(224,180,92,0.35)' },
    ctas: [{ label: 'Conhecer o Reencontra Business', href: 'https://reencontra.atssistemas.ia.br/business', variant: 'primary', external: true }],
  },
  {
    id: 'reencontra-food',
    name: 'Reencontra Food',
    category: 'Cardápio digital e pedidos · SaaS',
    tagline: 'Seu cardápio. Seus produtos. Sua marca.',
    status: 'available',
    short:
      'Cardápio digital por categorias, um QR Code próprio em cada mesa e pedidos que chegam direto na cozinha, para restaurantes, cafeterias, pizzarias, bares e padarias.',
    long:
      'O cliente aponta a câmera para o QR da mesa e o cardápio abre no celular, sem aplicativo e sem cadastro. Ele monta o pedido, chama o garçom ou pede a conta; a cozinha recebe tudo em tempo real no painel, por status.',
    problem: 'Cardápio impresso fica desatualizado, custa caro para refazer e não mostra o que está sendo pedido.',
    benefit: 'O pedido sai da mesa e chega na cozinha, sem papel e sem retrabalho.',
    highlights: [
      { title: 'QR Code por mesa', description: 'Cada mesa recebe um código único, gerado e impresso pelo próprio painel.' },
      { title: 'Pedidos na cozinha', description: 'Painel da cozinha em tempo real, por status: aguardando, em preparo e pronto.' },
      { title: 'Garçom e conta pelo celular', description: 'O cliente chama o garçom, pede a conta e acompanha o próprio pedido.' },
    ],
    icon: UtensilsCrossed,
    accent: { from: '#E8805A', to: '#B4502E', glow: 'rgba(232,128,90,0.35)' },
    ctas: [{ label: 'Conhecer o Reencontra Food', href: 'https://reencontra.atssistemas.ia.br/food', variant: 'primary', external: true }],
  },
  {
    id: 'estoque-facil',
    name: 'EstoqueFácil',
    category: 'Pequeno varejo · Assinatura',
    tagline: 'Venda antes de vencer. Perca menos.',
    status: 'available',
    short:
      'Estoque e validade para mercadinho, fruteira, padaria e conveniência, com um motor que avisa o que precisa sair antes de virar perda.',
    long:
      'O Motor de Giro cruza o ritmo de venda de cada produto com os dias até o vencimento e o histórico de perdas, mostra o dinheiro em risco da semana e sugere o desconto certo, sem passar da margem.',
    problem: 'Produto que vence na prateleira é dinheiro jogado fora toda semana.',
    benefit: 'Você sabe o que vai vencer antes, e com que desconto vender sem perder margem.',
    highlights: [
      { title: 'Motor de Giro', description: 'Calcula quanto dá tempo de vender até o vencimento e aponta o excedente antes do prejuízo.' },
      { title: 'Desconto que cobre o custo', description: 'A sugestão nunca passa da margem do produto, e a perda evitada é somada de verdade.' },
      { title: 'Estoque no celular', description: 'Entradas, saídas, perdas e relatórios em PDF, com app instalável e backup.' },
    ],
    icon: Boxes,
    accent: { from: '#A7C98A', to: '#6E9256', glow: 'rgba(167,201,138,0.35)' },
    ctas: [{ label: 'Conhecer o EstoqueFácil', href: 'https://estoquefacil-eta.vercel.app', variant: 'primary', external: true }],
  },
  {
    id: 'coffee-break',
    name: 'Coffee Break',
    category: 'App mobile · Alimentação',
    tagline: 'Pausas alimentares, do jeito rápido e moderno.',
    status: 'available',
    short:
      'Aplicativo mobile de autoatendimento e alimentação: pedidos ágeis e checkout em segundos para o dia a dia corporativo.',
    long:
      'O Coffee Break moderniza as pausas alimentares em ambientes corporativos e do dia a dia, com interface ágil e checkout rápido.',
    problem: 'O intervalo é curto e a fila do lanche come metade dele.',
    benefit: 'Pedido feito no celular, em poucos toques.',
    highlights: [
      { title: 'Jornada rápida', description: 'Compra pensada para o celular, com checkout em poucos segundos.' },
      { title: 'Na Play Store', description: 'App Android publicado no Google Play.' },
      { title: 'Feito para a rotina', description: 'Para pausas alimentares em empresas e no dia a dia.' },
    ],
    icon: Coffee,
    accent: { from: '#D6A77A', to: '#A47A52', glow: 'rgba(214,167,122,0.35)' },
    ctas: [
      { label: 'Baixar na Play Store', href: 'https://play.google.com/store/apps/details?id=com.mano.coffeebreak', variant: 'primary', external: true },
    ],
  },
];

export const availableProducts = products.filter((p) => p.status !== 'soon');
export const soonProducts = products.filter((p) => p.status === 'soon');

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function primaryUrl(p: Product): string | undefined {
  return p.ctas.find((c) => c.variant === 'primary')?.href;
}
