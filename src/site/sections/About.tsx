import React from 'react';
import { Blocks, Wrench, ScanSearch } from 'lucide-react';
import { Cta, Eyebrow, Glass } from './ui';
import { whatsappLink } from '../../lib/contato';

const PILLARS = [
  {
    icon: Blocks,
    title: 'Produtos próprios',
    text: 'Cada produto do ecossistema nasce aqui: pesquisa do problema, arquitetura, código, publicação e manutenção.',
  },
  {
    icon: ScanSearch,
    title: 'Engenharia que se confere',
    text: 'Testes automatizados, registros auditáveis e regras com fonte. Onde dá, a prova fica com o usuário, como no VOTRIX.',
  },
  {
    icon: Wrench,
    title: 'Sob medida, quando faz sentido',
    text: 'A mesma equipe desenvolve aplicativos, plataformas web, automações e atendimento automático para outras empresas.',
  },
];

/** Apresentação da ATS: a câmera atravessa a treliça de engenharia (estrutura em construção). */
const About: React.FC = () => (
  <section id="ats" data-shot="about" className="relative px-5 py-28 sm:px-8 md:py-40" aria-labelledby="ats-titulo">
    <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
      <div className="md:col-span-6 lg:col-span-5">
        <Glass className="p-7 sm:p-10">
          <Eyebrow>A ATS</Eyebrow>
          <h2 id="ats-titulo" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[2.6rem]">
            Uma empresa de tecnologia que constrói o que apresenta.
          </h2>
          <p className="mt-5 text-[1.02rem] leading-relaxed text-[#b9c2cb]">
            A ATS Sistemas de Automações transforma problemas concretos em software: fila de bar, assembleia que precisa ser conferida, MEI com medo de
            errar a declaração, comunicação quando a internet cai. Cada resposta virou um produto, e eles compartilham a mesma base de engenharia.
          </p>
          <ul className="mt-8 space-y-6">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#c3c9d0]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-medium text-white">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#9aa6b2]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-9">
            <Cta href={whatsappLink('Olá! Quero conversar sobre um projeto sob medida com a ATS.')} variant="ghost" external>
              Falar sobre um projeto
            </Cta>
          </div>
        </Glass>
      </div>
    </div>
  </section>
);

export default About;
