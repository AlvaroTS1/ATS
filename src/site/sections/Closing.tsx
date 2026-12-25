import React, { useState } from 'react';
import { CheckCircle, Loader2, Mail, MapPin, Send, XCircle } from 'lucide-react';
import { products } from '../../data/products';
import { LEAD_WEBHOOK_URL, whatsappLink } from '../../lib/contato';
import { WhatsAppIcon } from '../../components/WhatsAppButton';
import { ATS } from '../brand';
import { Cta, Eyebrow, Glass, scrollToId } from './ui';

/** Encerramento: a câmera volta ao núcleo ATS, que fecha a jornada onde ela começou. */
export const Final: React.FC = () => (
  <section id="entrar" data-shot="final" className="relative flex min-h-[100svh] items-end px-5 pb-24 pt-[48svh] sm:px-8 lg:items-center lg:py-32" aria-labelledby="final-titulo">
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[#060709] via-[#060709]/85 to-transparent lg:hidden" />
    <div className="relative mx-auto w-full max-w-7xl lg:flex lg:justify-end">
      <div data-film-side="right" className="max-w-lg">
        <Eyebrow>Entre no ecossistema</Eyebrow>
        <h2 id="final-titulo" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.01em] text-white sm:text-5xl">
          Escolha um produto e comece hoje.
        </h2>
        <p className="mt-4 text-[1.02rem] leading-relaxed text-[#b9c2cb]">
          Todos os links levam ao aplicativo de verdade. Se não souber por onde começar, a gente indica pelo WhatsApp.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Cta href="#ecossistema" onClick={(e) => (e.preventDefault(), scrollToId('ecossistema'))}>
            Ver todos os produtos
          </Cta>
          <Cta href={whatsappLink('Olá! Vim pelo site da ATS e quero ajuda para escolher um produto.')} variant="ghost" external>
            Pedir indicação
          </Cta>
        </div>
      </div>
    </div>
  </section>
);

export const Contact: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // O contato vai para o CRM da ATS (n8n): a resposta chega no WhatsApp informado.
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus('idle');
    const form = e.currentTarget;
    const f = new FormData(form);
    try {
      const r = await fetch(LEAD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(f.get('name') || ''),
          phone: String(f.get('phone') || ''),
          company: String(f.get('company') || ''),
          message: String(f.get('message') || ''),
          website: String(f.get('website') || ''),
          aceite_whatsapp: true,
          origem_url: window.location.href,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || (data as { ok?: boolean }).ok === false) throw new Error('webhook');
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const field =
    'mt-1.5 block w-full min-h-12 rounded-xl border border-white/10 bg-black/30 px-4 text-[16px] text-white placeholder:text-[#8a96a2] focus:border-white/40 focus:outline-none';

  return (
    <section id="contato" data-shot="contact" className="relative px-5 py-28 sm:px-8 md:py-36" aria-labelledby="contato-titulo">
      <div className="mx-auto grid max-w-7xl gap-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <Eyebrow>Contato</Eyebrow>
          <h2 id="contato-titulo" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[2.6rem]">
            Fale com a ATS.
          </h2>
          <p className="mt-4 text-[1.02rem] leading-relaxed text-[#b9c2cb]">Dúvida sobre um produto ou um projeto sob medida: a resposta chega no seu WhatsApp.</p>
          <ul className="mt-8 space-y-3 text-sm">
            <li>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-3 text-white hover:text-[#25D366]">
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> WhatsApp {ATS.whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${ATS.email}`} className="flex min-h-12 items-center gap-3 text-white hover:text-[#c3c9d0]">
                <Mail className="h-5 w-5 text-[#8fa3b6]" aria-hidden /> {ATS.email}
              </a>
            </li>
            <li className="flex min-h-12 items-center gap-3 text-[#b9c2cb]">
              <MapPin className="h-5 w-5 text-[#8fa3b6]" aria-hidden /> {ATS.city}
            </li>
          </ul>
        </div>
        <div className="md:col-span-7">
          <Glass className="p-6 sm:p-8">
            <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <label className="text-sm text-[#b9c2cb]">
                Nome
                <input name="name" required autoComplete="name" className={field} placeholder="Seu nome" />
              </label>
              <label className="text-sm text-[#b9c2cb]">
                WhatsApp
                <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" className={field} placeholder="(54) 99999-9999" />
              </label>
              <label className="text-sm text-[#b9c2cb] sm:col-span-2">
                Empresa <span className="text-[#8a96a2]">(opcional)</span>
                <input name="company" autoComplete="organization" className={field} placeholder="Nome da empresa" />
              </label>
              <label className="text-sm text-[#b9c2cb] sm:col-span-2">
                Mensagem
                <textarea name="message" required rows={4} className={`${field} py-3`} placeholder="Conte o que você precisa" />
              </label>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#e8ecef] px-6 font-medium text-[#0a0c0f] transition-colors hover:bg-white disabled:opacity-60 sm:w-auto"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                  Enviar mensagem
                </button>
                <p className="mt-3 text-xs text-[#7d8894]">Ao enviar, você pede que a ATS responda neste WhatsApp.</p>
                <p role="status" aria-live="polite" className="mt-2 text-sm">
                  {status === 'success' && (
                    <span className="inline-flex items-center gap-2 text-[#9be7bf]">
                      <CheckCircle className="h-4 w-4" aria-hidden /> Recebido! A resposta chega no seu WhatsApp.
                    </span>
                  )}
                  {status === 'error' && (
                    <span className="inline-flex items-center gap-2 text-[#f0a8a0]">
                      <XCircle className="h-4 w-4" aria-hidden /> Não foi possível enviar agora.{' '}
                      <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="underline">
                        Chame no WhatsApp
                      </a>
                      .
                    </span>
                  )}
                </p>
              </div>
            </form>
          </Glass>
        </div>
      </div>
    </section>
  );
};

const FAQ = [
  {
    q: 'O que é a ATS Sistemas de Automações?',
    a: 'Uma empresa de tecnologia de Espumoso (RS) que desenvolve os próprios produtos digitais e também projetos sob medida: aplicativos, plataformas web, automações e atendimento automático.',
  },
  {
    q: 'Os produtos já estão disponíveis?',
    a: `Sim. ${products
      .filter((p) => p.status === 'available')
      .map((p) => p.name)
      .join(', ')} estão no ar; o EverYone está em fase de convites; a ANANKE está em beta aberto para Android; Marte & Netuno está em uso interno e em preparação para o público.`,
  },
  {
    q: 'O que é o EverYone e como eu entro?',
    a: 'É a rede social da ATS em que as publicações e os vídeos ficam em volta de você, em mundos 3D ou no lugar onde você está, pela câmera do celular. Abre no navegador e pode ser instalada na tela inicial. Dá para passear pelos mundos sem conta. Nesta fase, a conta nova entra por convite ou pelas vagas que aparecem neste site quando estão abertas. É grátis, para quem tem 18 anos ou mais.',
  },
  {
    q: 'Os produtos são integrados entre si?',
    a: 'Não. Cada produto funciona sozinho, com conta e dados próprios. O que eles compartilham é a engenharia e o cuidado da ATS.',
  },
  {
    q: 'Como instalo a ANANKE?',
    a: 'No Android 7 ou superior, toque em "Baixar APK (Android)" no capítulo da ANANKE e abra o arquivo. Na primeira vez, o Android pede para permitir a instalação desta fonte. Sem Android, use a versão web.',
  },
  {
    q: 'O ATS MEI e o ATS CAPITAL enviam a declaração por mim?',
    a: 'Não. Eles organizam, calculam e entregam os valores e o passo a passo; a transmissão é feita por você no canal oficial, com a sua senha do gov.br, que a ATS nunca pede.',
  },
  {
    q: 'A ATS desenvolve soluções sob medida?',
    a: 'Sim. Conte o que você precisa pelo formulário ou pelo WhatsApp; a proposta sai com escopo, prazo e valor fechados antes de começar.',
  },
];

export const Faq: React.FC = () => (
  <section id="perguntas" className="relative px-5 pb-28 sm:px-8" aria-labelledby="faq-titulo">
    <div className="mx-auto max-w-3xl">
      <h2 id="faq-titulo" className="text-2xl font-semibold text-white sm:text-3xl">
        Perguntas frequentes
      </h2>
      <div className="mt-6 divide-y divide-white/[0.07] rounded-3xl border border-white/[0.07] bg-[#0a0c0f]/80 backdrop-blur-xl">
        {FAQ.map((f) => (
          <details key={f.q} className="group px-6">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-white [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="text-xl text-[#8fa3b6] transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="pb-5 text-sm leading-relaxed text-[#9aa6b2]">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

/** Dados estruturados da FAQ para buscadores (mesmo texto da página). */
export const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};
