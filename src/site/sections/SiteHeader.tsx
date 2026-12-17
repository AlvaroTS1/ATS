import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { products } from '../../data/products';
import { AtsMark } from '../brand';
import { scrollToId } from './ui';

const NAV = [
  { id: 'ats', label: 'A ATS' },
  { id: 'ecossistema', label: 'Ecossistema' },
  { id: 'diferenciais', label: 'Diferenciais' },
  { id: 'contato', label: 'Contato' },
];

const SiteHeader: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToId(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border,backdrop-filter] duration-500 ${
        scrolled || open ? 'border-b border-white/[0.06] bg-[#07080a]/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-black">
        Pular para o conteúdo
      </a>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#inicio" onClick={go('inicio')} className="flex min-h-12 items-center gap-3 text-[#d4d9de]" aria-label="ATS Sistemas — início">
          <AtsMark className="h-7 w-9" />
          <span className="whitespace-nowrap text-[0.95rem] font-semibold tracking-[0.12em] text-white">
            ATS <span className="font-normal text-[#8fa3b6]">SISTEMAS</span>
          </span>
        </a>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="rounded-full px-4 py-2 text-sm text-[#b9c2cb] transition-colors hover:text-white">
              {n.label}
            </a>
          ))}
          <a
            href="#ecossistema"
            onClick={go('ecossistema')}
            className="ml-3 inline-flex min-h-10 items-center rounded-full border border-white/15 px-5 text-sm font-medium text-white transition-colors hover:border-white/40"
          >
            Explorar produtos
          </a>
        </nav>

        <button
          type="button"
          className="-mr-2 inline-flex h-12 w-12 items-center justify-center rounded-full text-white lg:hidden"
          aria-expanded={open}
          aria-controls="menu-movel"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      {open && (
        <div id="menu-movel" className="h-[calc(100dvh-4rem)] overflow-y-auto px-5 pb-10 lg:hidden">
          <nav aria-label="Menu" className="flex flex-col pt-2">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={go(n.id)} className="flex min-h-14 items-center border-b border-white/[0.06] text-xl text-white">
                {n.label}
              </a>
            ))}
          </nav>
          <p className="mb-3 mt-8 font-mono text-[0.7rem] uppercase tracking-[0.2em] text-[#8fa3b6]">Produtos</p>
          <div className="grid grid-cols-2 gap-2">
            {products.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                onClick={go(p.id)}
                className="flex min-h-12 items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 text-sm text-[#d4d9de]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: p.accent.from }} aria-hidden />
                {p.name}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default SiteHeader;
