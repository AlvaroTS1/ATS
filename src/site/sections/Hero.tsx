import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { products } from '../../data/products';
import { Cta, Eyebrow, scrollToId } from './ui';

const live = products.filter((p) => p.status !== 'soon').length;

/**
 * Abertura. O texto e os botões são HTML real (aparecem antes da cena 3D carregar);
 * a câmera faz a aproximação ao núcleo ATS por trás deles.
 */
const Hero: React.FC = () => (
  <section id="inicio" data-shot="hero" className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-[max(6rem,env(safe-area-inset-bottom))] pt-24 sm:px-8 [@media(max-height:520px)]:pt-20 lg:justify-center lg:pb-24">
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-[#060709] via-[#060709]/85 to-transparent lg:hidden" />
    <div className="relative mx-auto w-full max-w-7xl">
      <div data-film-side="left" className="max-w-xl lg:max-w-[34rem] animate-[rise_1.1s_cubic-bezier(.2,.7,.2,1)_both]">
        <a href="#everyone" onClick={(e) => (e.preventDefault(), scrollToId('everyone'))} className="ey-new">
          <img src="/everyone/simbolo.svg" alt="" width={138} height={248} />
          <span>
            Novo: <b>EverYone</b>, a rede social da ATS
          </span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </a>
        <Eyebrow>ATS Sistemas de Automações</Eyebrow>
        <h1 className="mt-4 text-[2.35rem] font-semibold leading-[1.05] tracking-[-0.02em] text-white sm:text-6xl [@media(max-height:520px)]:text-[2rem]">
          Engenharia de software
          <br />
          <span className="text-[#aebccb]">que vira produto.</span>
        </h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-[#b9c2cb] sm:text-lg [@media(max-height:520px)]:mt-3 [@media(max-height:520px)]:text-sm">
          Um ecossistema de aplicativos próprios, do caixa do bar à declaração do MEI, projetados, construídos e mantidos pela ATS. {live} deles já estão
          no ar.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Cta href="#ecossistema" onClick={(e) => (e.preventDefault(), scrollToId('ecossistema'))}>
            Explorar o ecossistema
          </Cta>
          <Cta href={`#${products[0].id}`} variant="ghost" onClick={(e) => (e.preventDefault(), scrollToId(products[0].id))}>
            Conhecer os produtos
          </Cta>
        </div>
      </div>
    </div>
    <a
      href="#ats"
      onClick={(e) => (e.preventDefault(), scrollToId('ats'))}
      className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[0.7rem] uppercase tracking-[0.25em] text-[#8fa3b6] md:flex"
    >
      Role para entrar
      <ChevronDown className="h-5 w-5 animate-bounce motion-reduce:animate-none" aria-hidden />
    </a>
  </section>
);

export default Hero;
