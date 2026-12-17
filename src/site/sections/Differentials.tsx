import React from 'react';
import { Fingerprint, KeyRound, Link2, Smartphone, Scale, ServerOff } from 'lucide-react';
import { Eyebrow, Glass } from './ui';

/**
 * Só diferenciais sustentados por funcionalidade existente — cada um diz em qual produto está.
 * A câmera sobe acima do anel: o ecossistema inteiro visto de cima.
 */
const ITEMS = [
  {
    icon: Link2,
    title: 'Prova que não depende de confiança',
    text: 'Votos encadeados por hash com raízes carimbadas no Bitcoin; registro de segurança conferido por uma âncora externa independente.',
    where: 'VOTRIX · Protocolo TITAN',
  },
  {
    icon: Scale,
    title: 'Regra com fonte, cálculo com memória',
    text: 'Limites e alíquotas aplicados por regra versionada e testada, com a lei de onde vieram.',
    where: 'ATS MEI · ATS CAPITAL',
  },
  {
    icon: KeyRound,
    title: 'Sua senha do gov.br fica com você',
    text: 'Os produtos fiscais preparam tudo e indicam o caminho; a transmissão é feita por você no canal oficial.',
    where: 'ATS MEI · ATS CAPITAL',
  },
  {
    icon: ServerOff,
    title: 'Funciona quando a rede falha',
    text: 'Mensagens cifradas de ponta a ponta saltam de celular em celular, sem servidor e sem operadora.',
    where: 'ANANKE',
  },
  {
    icon: Fingerprint,
    title: 'Biometria onde a ação é crítica',
    text: 'SOS acionado pela biometria do aparelho; ações críticas dos assistentes só com a biometria do dono.',
    where: 'Reencontra Família · Marte & Netuno',
  },
  {
    icon: Smartphone,
    title: 'Feito para o celular',
    text: 'Aplicativos instaláveis direto do navegador, APK para Android e app publicado no Google Play.',
    where: 'ATS MEI · EstoqueFácil · ANANKE · Coffee Break',
  },
];

const Differentials: React.FC = () => (
  <section id="diferenciais" data-shot="differentials" className="relative px-5 py-28 sm:px-8 md:py-40" aria-labelledby="dif-titulo">
    <div className="mx-auto max-w-7xl">
      <div className="max-w-2xl">
        <Eyebrow>Diferenciais</Eyebrow>
        <h2 id="dif-titulo" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.01em] text-white sm:text-5xl">
          O que se repete em todo o ecossistema.
        </h2>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-[#b9c2cb]">Nada aqui é promessa: cada ponto aponta o produto onde já funciona.</p>
      </div>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ITEMS.map(({ icon: Icon, title, text, where }) => (
          <li key={title}>
            <Glass className="h-full p-6">
              <Icon className="h-6 w-6 text-[#c3c9d0]" aria-hidden />
              <h3 className="mt-4 font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9aa6b2]">{text}</p>
              <p className="mt-4 font-mono text-[0.68rem] uppercase tracking-[0.16em] text-[#8fa3b6]">{where}</p>
            </Glass>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Differentials;
