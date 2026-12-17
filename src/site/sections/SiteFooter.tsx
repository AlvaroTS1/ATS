import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail } from 'lucide-react';
import { products, primaryUrl } from '../../data/products';
import { ATS, AtsMark } from '../brand';

const SiteFooter: React.FC = () => (
  <footer className="relative z-10 border-t border-white/[0.06] bg-[#050608]/95 px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-14 backdrop-blur-xl sm:px-8">
    <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-12">
      <div className="md:col-span-4">
        <div className="flex items-center gap-3 text-[#d4d9de]">
          <AtsMark className="h-7 w-9" />
          <span className="font-semibold tracking-[0.12em] text-white">
            ATS <span className="font-normal text-[#8fa3b6]">SISTEMAS</span>
          </span>
        </div>
        <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#8d99a5]">Engenharia de software que vira produto.</p>
        <div className="mt-5 flex gap-2">
          {[
            { href: ATS.instagram, label: 'Instagram da ATS Sistemas', Icon: Instagram },
            { href: `mailto:${ATS.email}`, label: 'E-mail da ATS Sistemas', Icon: Mail },
          ].map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              aria-label={label}
              {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-[#b9c2cb] transition-colors hover:border-white/30 hover:text-white"
            >
              <Icon className="h-4 w-4" aria-hidden />
            </a>
          ))}
        </div>
      </div>

      <nav aria-label="Produtos" className="md:col-span-5">
        <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#8fa3b6]">Produtos</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
          {products.map((p) => {
            const url = primaryUrl(p);
            const external = url?.startsWith('http') && p.status !== 'soon';
            return (
              <li key={p.id}>
                <a
                  href={external ? url : `#${p.id}`}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex min-h-10 items-center gap-2 text-[#b9c2cb] transition-colors hover:text-white"
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.accent.from }} aria-hidden />
                  {p.name}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="md:col-span-3">
        <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#8fa3b6]">Institucional</h2>
        <ul className="mt-4 space-y-1 text-sm">
          {[
            ['#ats', 'A ATS'],
            ['#ecossistema', 'Ecossistema'],
            ['#diferenciais', 'Diferenciais'],
            ['#contato', 'Contato'],
          ].map(([href, label]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-10 items-center text-[#b9c2cb] hover:text-white">
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/privacidade" className="inline-flex min-h-10 items-center text-[#b9c2cb] hover:text-white">
              Política de privacidade
            </Link>
          </li>
          <li>
            <Link to="/termos" className="inline-flex min-h-10 items-center text-[#b9c2cb] hover:text-white">
              Termos de uso
            </Link>
          </li>
        </ul>
      </div>
    </div>
    <div className="mx-auto mt-12 flex max-w-7xl flex-col gap-2 border-t border-white/[0.06] pt-6 text-xs text-[#8a96a2] sm:flex-row sm:justify-between">
      <p>
        © {new Date().getFullYear()} {ATS.name} · CNPJ {ATS.cnpj}
      </p>
      <p>{ATS.city}</p>
    </div>
  </footer>
);

export default SiteFooter;
