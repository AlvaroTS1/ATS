import {
  ShieldCheck,
  ShoppingBag,
  Coffee,
  Boxes,
  Sparkles,
  Vote,
  Infinity as InfinityIcon,
  Bot,
  QrCode,
  type LucideIcon,
} from 'lucide-react';

/**
 * `beta` = público e instalável, mas ainda em fase de testes (ex.: APK
 * distribuído fora da loja antes da publicação no Google Play).
 */
export type ProductStatus = 'available' | 'beta' | 'soon';

/**
 * Link do APK da ANANKE. Enquanto estiver `null`, o botão principal abre a
 * versão web (que já funciona) e o site avisa que o APK vem em seguida.
 * Para ativar o download: coloque o arquivo em `public/downloads/ananke.apk`
 * e troque por '/downloads/ananke.apk' — ou cole aqui o link do Google Play
 * (https://play.google.com/store/apps/details?id=com.atssistemas.ananke).
 */
export const ANANKE_APK_URL: string | null = '/downloads/ananke-0.9.0-beta.apk';

/** O que a pessoa vê sobre o arquivo antes de baixar. */
export const ANANKE_APK_INFO = { version: '0.9 beta', size: '6,7 MB', minAndroid: 'Android 7 ou superior' };

/** Versão web (PWA) da ANANKE — no ar hoje. */
export const ANANKE_WEB_URL = 'https://ananke-three.vercel.app';

export interface ProductCTA {
  /** Visible label */
  label: string;
  /** External/hash href. If omitted and `waitlist` is true, opens the waitlist modal. */
  href?: string;
  /** When true, this button opens the waitlist modal for this product. */
  waitlist?: boolean;
  /** Visual weight of the button. */
  variant: 'primary' | 'ghost';
  /** Whether the link opens in a new tab. */
  external?: boolean;
  /** Arquivo para baixar (APK): mostra ícone de download e usa o atributo `download` quando o link é do próprio site. */
  download?: boolean;
}

export interface Product {
  id: string;
  name: string;
  /** One-line positioning statement. */
  tagline: string;
  /** Category eyebrow shown above the name. */
  category: string;
  status: ProductStatus;
  /** Short marketing description for cards. */
  short: string;
  /** Longer description for detail contexts. */
  long: string;
  /** 3 key capabilities. */
  highlights: { title: string; description: string }[];
  icon: LucideIcon;
  /**
   * Tailwind-friendly accent tokens. `from`/`to` are hex used for gradients and glows.
   * Keeping colors here is what makes every product feel part of one ecosystem.
   */
  accent: {
    from: string;
    to: string;
    /** rgba used for soft glows */
    glow: string;
  };
  ctas: ProductCTA[];
}

/**
 * Single source of truth for the whole ATS ecosystem.
 * Every card, badge, roadmap entry and detail view reads from here so a new
 * product is added in one place and appears everywhere consistently.
 */
export const products: Product[] = [
  {
    id: 'votrix',
    name: 'VOTRIX',
    category: 'Votação Digital Verificável · SaaS',
    tagline: 'Seu voto verificável, intransferível e imutável.',
    status: 'available',
    short:
      'Votações e assembleias online com voto secreto e resultado que qualquer pessoa pode conferir. Prova registrada em blockchain.',
    long:
      'O VOTRIX é a plataforma de votação digital da ATS para condomínios, associações, cooperativas, conselhos e universidades. A cédula é cifrada no aparelho, cada participante recebe uma credencial única e anônima, e cada voto é selado num quadro público encadeado por hashes, com as raízes de Merkle carimbadas no Bitcoin.',
    highlights: [
      {
        title: 'Verificável',
        description:
          'Comprovante com código de rastreio e verificador independente que recalcula a apuração inteira.',
      },
      {
        title: 'Intransferível',
        description:
          'Credencial única e anônima por pessoa: uma credencial, um voto. CPF verificado contra contas duplicadas.',
      },
      {
        title: 'Imutável',
        description:
          'Corrente de blocos por hash: mudar um voto quebra a corrente. Raízes carimbadas no Bitcoin.',
      },
    ],
    icon: Vote,
    accent: { from: '#A9BCCD', to: '#7F95AA', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Saiba mais',
        href: 'https://votrix.atssistemas.ia.br',
        variant: 'primary',
        external: true,
      },
    ],
  },
  {
    id: 'ananke',
    name: 'ANANKE',
    category: 'Comunicação de Emergência · App Android',
    tagline: 'Conectados. Sempre. Mesmo quando a internet cai.',
    status: 'beta',
    short:
      'Rede de comunicação de emergência que funciona sem internet: mensagens cifradas passam de celular em celular, com SOS, alertas e mapa comunitário.',
    long:
      'Enchente, apagão, rede congestionada: é justamente quando mais precisamos falar com alguém que a internet some. A ANANKE transforma os celulares próximos numa rede própria — por Wi-Fi local e Bluetooth, sem servidor central e sem operadora. Cada mensagem é cifrada de ponta a ponta e pode saltar de aparelho em aparelho até chegar ao destino, com recibo assinado de entrega. Quando há internet, ela também sincroniza por relays abertos. Comunicação essencial gratuita, sem anúncios nas conversas e sem venda de dados.',
    highlights: [
      {
        title: 'Funciona sem internet',
        description:
          'Celulares próximos se conectam por Wi-Fi local ou Bluetooth e repassam mensagens uns pelos outros (até 6 saltos), sem servidor nenhum.',
      },
      {
        title: 'SOS e alertas com confirmação',
        description:
          'Pedido de ajuda com coordenadas do GPS e precisão; cada aparelho que recebe devolve uma confirmação assinada. Grupos, canais e alertas comunitários.',
      },
      {
        title: 'Mapa comunitário com confiança',
        description:
          'Hospitais, abrigos, água, combustível e bloqueios, com regiões baixadas para uso offline — e cada informação mostra se é oficial, confirmada ou contestada.',
      },
    ],
    icon: InfinityIcon,
    // Dourado da marca ANANKE (o infinito unindo dois celulares).
    accent: { from: '#C9B583', to: '#9A8559', glow: 'rgba(0,0,0,0)' },
    ctas: [
      ANANKE_APK_URL
        ? {
            label: 'Baixar APK (Android)',
            href: ANANKE_APK_URL,
            variant: 'primary',
            external: true,
            download: true,
          }
        : {
            label: 'Abrir a ANANKE',
            href: ANANKE_WEB_URL,
            variant: 'primary',
            external: true,
          },
      { label: 'Saiba mais', href: '#ananke', variant: 'ghost' },
    ],
  },
  {
    id: 'marte-netuno',
    name: 'Marte & Netuno',
    category: 'Assistentes de IA por voz · Em breve',
    tagline: 'Marte comanda. Netuno protege.',
    status: 'soon',
    short:
      'Dois assistentes de IA que conversam por voz em tempo real: Marte executa tarefas, Netuno cuida da segurança. Por dentro, o Protocolo TITAN.',
    long:
      'Marte e Netuno formam o sistema de assistentes de IA da ATS, hoje em uso interno e em preparação para o público. Marte comanda: conversa por voz, consulta informações e executa tarefas no computador quando você pede. Netuno protege: acompanha o ambiente, localiza o celular e responde a incidentes. Por dentro roda o Protocolo TITAN, a camada de proteção total do app.',
    highlights: [
      {
        title: 'Conversa por voz',
        description: 'Chame "Marte" ou "Netuno" e converse em tempo real, em português.',
      },
      {
        title: 'Protocolo TITAN',
        description:
          'Ações críticas só com a biometria do dono; tudo fica registrado e é conferido de fora, de forma independente.',
      },
      {
        title: 'Modo Sentinela',
        description: 'Localiza o celular, dispara alarme e bloqueia o aparelho em caso de perda ou roubo.',
      },
    ],
    icon: Bot,
    accent: { from: '#B4674A', to: '#4E6E96', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Quero saber mais',
        href: 'https://wa.me/555491462117?text=' + encodeURIComponent('Olá! Quero saber mais sobre o Marte & Netuno (Protocolo TITAN).'),
        external: true,
        variant: 'primary',
      },
    ],
  },
  {
    id: 'reencontra',
    name: 'Reencontra',
    category: 'Proteção Familiar · SaaS',
    tagline: 'Segurança que reconecta famílias em segundos.',
    status: 'available',
    short:
      'Plataforma de proteção familiar com QR Codes inteligentes. Ao escanear, aciona localização e um canal seguro com a família — para crianças, idosos e pets.',
    long:
      'O Reencontra é a plataforma SaaS de proteção familiar da ATS. QR Codes criptografados conectam quem encontra alguém perdido diretamente à família, com localização em tempo real, chat seguro e alertas de emergência com verificação biométrica.',
    highlights: [
      {
        title: 'QR de Reencontro',
        description:
          'Etiqueta segura para crianças, idosos e pets. Ao escanear, a família é notificada na hora.',
      },
      {
        title: 'Localização em Tempo Real',
        description:
          'Compartilhamento de posição e canal de mensagens seguro entre quem encontrou e os responsáveis.',
      },
      {
        title: 'SOS com Biometria',
        description:
          'Alerta de emergência acionado por biometria nativa, sem senha, com telemetria contínua.',
      },
    ],
    icon: ShieldCheck,
    accent: { from: '#A9BCCD', to: '#7F95AA', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Acessar aplicativo',
        href: 'https://reencontra.atssistemas.ia.br',
        variant: 'primary',
        external: true,
      },
      { label: 'Saiba mais', href: '#reencontra', variant: 'ghost' },
    ],
  },
  {
    id: 'fusion-buy',
    name: 'Fusion Buy AI',
    category: 'Assistente de Compras · IA',
    tagline: 'Seu assistente inteligente para comprar melhor.',
    status: 'available',
    short:
      'Um assistente de IA que entende o que você precisa, compara opções e recomenda a melhor compra — com contexto, preço e economia de tempo.',
    long:
      'O Fusion Buy AI é um assistente de compras conversacional. Você diz o que precisa e ele interpreta a intenção, compara alternativas, resume prós e contras e recomenda a decisão mais inteligente — transformando pesquisa demorada em uma conversa de segundos.',
    highlights: [
      {
        title: 'Busca por Intenção',
        description:
          'Descreva o que procura em linguagem natural; a IA entende o contexto, não só palavras-chave.',
      },
      {
        title: 'Comparação Inteligente',
        description:
          'Avalia opções, preços e características e resume os prós e contras de cada uma.',
      },
      {
        title: 'Recomendação com Contexto',
        description:
          'Sugere a melhor escolha para o seu caso, com justificativa clara e transparente.',
      },
    ],
    icon: ShoppingBag,
    accent: { from: '#B3A7B8', to: '#8F8397', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Experimentar',
        href: 'https://fusionbuy.atssistemas.ia.br',
        variant: 'primary',
        external: true,
      },
      { label: 'Saiba mais', href: '#fusion-buy', variant: 'ghost' },
    ],
  },
  {
    id: 'coffee-break',
    name: 'Coffee Break',
    category: 'App Mobile · Alimentação',
    tagline: 'Pausas alimentares, do jeito rápido e moderno.',
    status: 'available',
    short:
      'Aplicativo mobile de autoatendimento e alimentação. Pedidos ágeis, checkout em segundos e experiência pensada para o dia a dia corporativo.',
    long:
      'O Coffee Break é o aplicativo mobile da ATS para modernizar pausas alimentares em ambientes corporativos e do dia a dia. Interface ágil, checkout rápido e disponibilidade resiliente em uma experiência frictionless.',
    highlights: [
      {
        title: 'Experiência Frictionless',
        description:
          'Jornada de compra otimizada para mobile, com checkout em poucos segundos.',
      },
      {
        title: 'Disponível na Play Store',
        description:
          'App Android publicado e pronto para uso, com atualizações contínuas.',
      },
      {
        title: 'Automação Inteligente',
        description:
          'Notificações e apoio à operação com inteligência para estoque e reposição.',
      },
    ],
    icon: Coffee,
    // NOTE: Coffee Break keeps its warm signature orange within the shared system.
    accent: { from: '#C9A27E', to: '#A88A6A', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Baixar na Play Store',
        href: 'https://play.google.com/store/apps/details?id=com.mano.coffeebreak',
        variant: 'primary',
        external: true,
      },
      { label: 'Saiba mais', href: '#coffee-break', variant: 'ghost' },
    ],
  },
  {
    id: 'comanda-certa',
    name: 'Comanda Certa',
    category: 'Bares, Eventos e Restaurantes · SaaS',
    tagline: 'Seu dinheiro, seu estoque e seu consumo sob controle.',
    status: 'available',
    short:
      'Carteira digital pré-paga, fichas digitais, recarga por PIX e consumo por QR Code para bares, restaurantes, eventos, clubes e cantinas.',
    long:
      'O Comanda Certa é o sistema da ATS para quem vende consumo. O cliente recarrega por PIX e consome pelo QR no próprio celular, sem instalar nada; o atendente lê o QR, escolhe o produto e confirma; o dono acompanha caixa, estoque, equipe e relatórios em tempo real. Três telas, zero papel.',
    highlights: [
      {
        title: 'Carteira e fichas digitais',
        description:
          'Saldo pré-pago com recarga por PIX e fichas digitais: o cliente paga antes e consome com o QR pessoal.',
      },
      {
        title: 'Atendimento em segundos',
        description:
          'A equipe lê o QR, escolhe produto e quantidade e confirma. Pedidos do app chegam numa fila com código de retirada.',
      },
      {
        title: 'Controle do dono',
        description:
          'Caixa, estoque, equipe, contas a receber, auditoria e relatórios num painel único, separado por unidade.',
      },
    ],
    icon: QrCode,
    accent: { from: '#7FB8A0', to: '#5C9580', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Conhecer o Comanda Certa',
        href: 'https://comandacerta.atssistemas.ia.br',
        variant: 'primary',
        external: true,
      },
    ],
  },
  {
    id: 'estoque-facil',
    name: 'EstoqueFácil',
    category: 'Pequeno Varejo · Assinatura',
    tagline: 'Venda antes de vencer. Perca menos.',
    status: 'available',
    short:
      'Estoque e validade para mercadinho, fruteira, padaria e conveniência, com um motor que avisa o que precisa sair antes de virar perda.',
    long:
      'O EstoqueFácil é o app da ATS para o pequeno varejo. O Motor de Giro cruza o ritmo de venda de cada produto com os dias até o vencimento e o histórico de perdas, mostra o dinheiro em risco da semana e sugere o desconto certo, sem passar da margem. Funciona no navegador, instala como aplicativo e guarda os dados no próprio aparelho.',
    highlights: [
      {
        title: 'Motor de Giro',
        description:
          'Calcula quanto dá tempo de vender até o vencimento e aponta o excedente antes que ele vire prejuízo.',
      },
      {
        title: 'Desconto que cobre o custo',
        description:
          'A sugestão de desconto nunca passa da margem do produto, e a perda evitada é somada de verdade.',
      },
      {
        title: 'Estoque e movimentações',
        description:
          'Entradas, saídas, ajustes, perdas e relatórios em PDF, com backup e app instalável no celular.',
      },
    ],
    icon: Boxes,
    accent: { from: '#6FA48F', to: '#4F8270', glow: 'rgba(0,0,0,0)' },
    ctas: [
      {
        label: 'Conhecer o EstoqueFácil',
        href: 'https://estoquefacil-eta.vercel.app',
        variant: 'primary',
        external: true,
      },
    ],
  },
  {
    id: 'fusion-ai',
    name: 'Fusion AI',
    category: 'Universo de IA · Em breve',
    tagline: 'Uma nova experiência de inteligência criativa.',
    status: 'soon',
    short:
      'Um projeto ambicioso que une inteligência artificial e experiência imersiva. Em construção — e vai valer a espera.',
    long:
      'O Fusion AI é o próximo grande passo do ecossistema ATS: uma experiência que combina inteligência artificial e interatividade imersiva. Estamos construindo algo diferente — entre na lista para ser um dos primeiros a experimentar.',
    highlights: [
      {
        title: 'IA no Centro',
        description:
          'Inteligência generativa aplicada a uma experiência criativa e interativa.',
      },
      {
        title: 'Experiência Imersiva',
        description:
          'Visual e interação de alto nível, pensados para encantar desde o primeiro contato.',
      },
      {
        title: 'Acesso Antecipado',
        description:
          'Quem entrar na lista de espera terá prioridade no lançamento.',
      },
    ],
    icon: Sparkles,
    accent: { from: '#A9BCCD', to: '#7F95AA', glow: 'rgba(0,0,0,0)' },
    ctas: [{ label: 'Quero ser avisado', waitlist: true, variant: 'primary' }],
  },
];

export const availableProducts = products.filter((p) => p.status !== 'soon');
export const soonProducts = products.filter((p) => p.status === 'soon');

export function getProduct(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}
