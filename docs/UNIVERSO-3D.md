# Universo ATS — direção de arte, roteiro e arquitetura

## Conceito
O site é uma visita guiada a um único espaço 3D: a **esfera ATS** (placas de metal escuro, frestas e núcleo de energia azuis, "ATS" na frente — o símbolo do filme original) no centro, uma **treliça de engenharia** em construção logo atrás e, ao fundo, o **anel do ecossistema**, onde cada produto é um artefato com forma e cor próprias sobre um pedestal comum. Os raios que ligam os artefatos ao farol central representam a engenharia compartilhada, **não** uma integração entre produtos (os produtos são independentes, e o FAQ diz isso).

Paleta: preto-grafite (#060709 → #0c0e11), metal frio (#c3c9d0 / #d3d8de), texto #e8ecef / #b9c2cb, azul ATS #2E8BFF (o "A" oficial) no núcleo da esfera e um acento por produto (`src/data/products.ts`). Tipografia IBM Plex Sans / Mono. Movimento lento e amortecido; nada pisca, nada conta regressivamente.

## Roteiro (uma seção = um plano de câmera, `data-shot`)
| Seção | Plano | O que a pessoa entende |
|---|---|---|
| Abertura `hero` | aproximação ao núcleo ATS, que gira devagar dentro de três anéis | "engenharia de software que vira produto"; dois caminhos: explorar o ecossistema ou ir direto aos produtos |
| A ATS `about` | a câmera atravessa a treliça (estrutura em construção) | quem é a ATS e como trabalha: produto próprio, engenharia que se confere, sob medida |
| Ecossistema `ecosystem` | vista do alto do anel inteiro | todos os produtos de uma vez; passar o dedo/mouse no índice acende o artefato |
| Produto `product:<id>` (10×) | para diante do artefato; painel do lado oposto (alterna) ou embaixo no celular | problema → o que muda → funções reais → link verificado |
| Diferenciais `differentials` | sobe acima do anel | só o que já funciona, com o produto onde funciona |
| Encerramento `final` | volta ao núcleo, do outro lado | escolher um produto ou pedir indicação |
| Contato `contact` | mantém | formulário (CRM da ATS via n8n) e contatos verificados |

Artefatos (`src/universe/artifacts.ts`): Comanda Certa — grade de QR com linha de leitura; VOTRIX — corrente de blocos ligados por hash; ANANKE — lemniscata com dois celulares e mensagens que viajam entre eles; ATS MEI — pilha de folhas com selo; ATS CAPITAL — colunas que sobem com a linha por cima; Marte & Netuno — duas esferas em órbita dentro do escudo hexagonal TITAN; Fusion Buy — gema facetada com opções convergindo; Reencontra Família — pino com ondas de radar; Reencontra Business — maleta de ferramentas com etiqueta QR e linha de leitura; Reencontra Food — mesa com o QR em pé, prato e vapor; EstoqueFácil — caixas, alerta e medidor; Coffee Break — xícara com vapor.

## Arquitetura
- `src/data/products.ts` — fonte única dos produtos (nome, status, problema, benefício, funções, CTAs, cor).
- `src/universe/path.ts` — matemática pura dos planos de câmera e da interpolação pela rolagem (testada em `__tests__/path.test.ts`).
- `src/universe/stage.ts` — cena Three.js: um canvas fixo, carregado em chunk separado depois do `load`, com shaders compilados em paralelo.
- `src/site/UniverseCanvas.tsx` — liga a rolagem nativa aos planos; fundo estático imediato (e definitivo sem WebGL).
- `src/site/sections/*` — todo o conteúdo em HTML semântico por cima do canvas.

## Desempenho e acessibilidade
- DPR adaptativo (teto 1,25 em aparelho modesto / 1,75), monitor de FPS que reduz resolução e depois tira a poeira; pausa com a aba oculta; `dispose` completo.
- Instancing na treliça e no QR; um único material por tipo; mapa de ambiente de 64–128 px.
- Sem WebGL, com renderização por software (SwiftShader/llvmpipe), com `prefers-reduced-motion` ou com `?estatico` na URL: fundo estático em CSS, o site continua completo.
- Pular para o conteúdo, foco visível, menu móvel com `aria-expanded` e Esc, área de toque ≥ 44 px, contraste AA (axe sem violações), FAQ com `<details>`.

## Mídia pré-renderizada
Nenhuma. A cena é procedural (Three.js) porque pesa ~150 KB gzip, reage à rolagem e ao toque e não gasta créditos. O fluxo de produção do Dreamina (`production/`, `scripts/cinematic`) continua no repositório para peças futuras; o filme antigo (`public/cinematic`, 40 MB) saiu do site e segue no histórico do git.

## QA
Capturas em `docs/qa/` (Android 360/412, paisagem 800×380, tablet 768, desktop 1366, wide 1920, fallback estático e menu).
