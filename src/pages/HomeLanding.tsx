import React, { useEffect } from 'react';
import { products } from '../data/products';
import UniverseCanvas from '../site/UniverseCanvas';
import FilmLayer from '../site/FilmLayer';
import SiteHeader from '../site/sections/SiteHeader';
import Hero from '../site/sections/Hero';
import About from '../site/sections/About';
import Ecosystem from '../site/sections/Ecosystem';
import ProductChapter from '../site/sections/ProductChapter';
import EveryoneChapter from '../site/sections/EveryoneChapter';
import Differentials from '../site/sections/Differentials';
import { Contact, Faq, Final, faqJsonLd } from '../site/sections/Closing';
import SiteFooter from '../site/sections/SiteFooter';

/**
 * O site é uma jornada pelo universo ATS: um único canvas 3D fixo atrás de seções HTML normais.
 * Cada seção declara o seu plano de câmera (`data-shot`); a rolagem continua nativa e todo o
 * conteúdo, links e títulos ficam no HTML (acessível e indexável). Ver `docs/UNIVERSO-3D.md`.
 */
const HomeLanding: React.FC = () => {
  useEffect(() => {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.text = JSON.stringify(faqJsonLd);
    document.head.appendChild(s);
    return () => s.remove();
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip text-white">
      <UniverseCanvas />
      <FilmLayer />
      <SiteHeader />
      <main id="conteudo" className="relative z-10">
        <Hero />
        <About />
        <Ecosystem />
        {products.map((p, i) => {
          const Chapter = p.id === 'everyone' ? EveryoneChapter : ProductChapter;
          return <Chapter key={p.id} product={p} index={i} total={products.length} />;
        })}
        <Differentials />
        <Final />
        <Contact />
        <Faq />
      </main>
      <SiteFooter />
    </div>
  );
};

export default HomeLanding;
