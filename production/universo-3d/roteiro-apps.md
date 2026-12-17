# Universo ATS — um filme 3D por aplicativo

Plano para quando os créditos do Dreamina entrarem. Cada aplicativo mostra **a função dele acontecendo**, num plano 3D de 5 s, 16:9, Seedance 2.5 (completo), no mesmo universo visual da abertura: fundo navy-black, luz volumétrica azul ATS (#2E8BFF), chão escuro reflexivo, com a cor de assinatura de cada produto como luz de destaque.
Tudo o que aparece vem do que o próprio produto diz no seu site. Sem marcas de terceiros, sem números inventados e sem textos legíveis além do nome do produto. Pessoas aparecem de longe ou de costas, sem rosto em destaque.

| # | App | O que a cena mostra (fato do produto) |
|---|---|---|
| 0 | Abertura ATS | Esfera ATS fechada → placas se abrem → núcleo azul. **Feito** (Flash 720p): `dreamina/abertura-esfera-ats-v1.mp4` |
| 1 | Comanda Certa | Bar cheio à noite. O cliente mostra o QR no celular, o atendente lê e o chopp sai. Sem fila e sem ficha de papel. |
| 2 | VOTRIX | Cédula cifrada sai do celular, vira um selo e entra numa corrente de blocos luminosos (registro público verificável); uma mão confere o próprio voto. |
| 3 | ANANKE | Cidade sem sinal (antenas apagadas). Mensagens saltam de celular em celular por Wi-Fi local e Bluetooth até chegar ao destino. |
| 4 | ATS MEI | Pequeno empreendedor na bancada; os faturamentos do mês se organizam em colunas e viram a declaração anual pronta para enviar no canal oficial. Sem brasão nem identidade do governo. |
| 5 | ATS CAPITAL | Receitas do mês entram, passam pelas seis etapas (dados, cálculo, conferência, transmissão) e chegam ao recibo arquivado. |
| 6 | Marte & Netuno (TITAN) | As duas esferas em órbita dentro do escudo hexagonal TITAN; uma ação crítica só é liberada com a biometria do dono. |
| 7 | Fusion Buy | Alguém descreve ou fotografa o que quer; opções convergem e são comparadas até sobrar a melhor escolha. |
| 8 | **Reencontra Família** | Criança perdida num parque; um adulto escaneia o QR da pulseira, o celular dos pais vibra com a localização e a família corre e se reencontra (abraço de longe, de costas). |
| 9 | **Reencontra Business** | Oficina/obra: o funcionário escaneia o QR da furadeira e do notebook; cada item ganha um rastro de luz até o painel do gestor (Locate, Estoque, Jornada). |
| 10 | **Reencontra Food** | Restaurante: QR Code em pé na mesa, o cliente aponta o celular, o cardápio abre, o pedido viaja até a cozinha e aparece no painel "em preparo → pronto". |
| 11 | EstoqueFácil | Fruteira: bananas e mamões com validade próxima ganham um alerta; o desconto certo aparece e o produto sai antes de virar perda. |
| 12 | Coffee Break | Xícara de café sobre a mesa; a pausa vira o app no celular. |
| 13 | Robô ATS Trader | Robô da arte oficial (`references/ats-trader-robo-referencia.png`), plano de herói, a partir da própria imagem. |

## Processo (CLI `dreamina-canvas`, tela "ATS Sistemas - Apresentacao 3D")
1. Para cada app: um quadro-chave gerado em imagem a partir do roteiro acima, revisado antes de virar vídeo.
2. Vídeo `m2v` só com imagens (vídeo como referência dobra o custo), 5 s, 16:9; resolução conforme o saldo.
3. Conferir quadro a quadro; versão web sem áudio (MP4 + WebM) e capa `.webp`.
4. No site: cada capítulo toca o seu filme como fundo quando entra na tela; a cena WebGL atual continua como alternativa em conexão fraca, sem WebGL ou com movimento reduzido.

Custo de referência (17/12/2026): Seedance 2.5 Flash 720p 5 s = 420 créditos; Seedance 2.5 completo 720p 5 s = 925 créditos.
