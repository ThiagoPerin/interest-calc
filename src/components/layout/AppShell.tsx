'use client';

import { useI18n } from '@/i18n/I18nProvider';
import { Footer } from './Footer';
import { NavBar } from './NavBar';
import { TabBar } from './TabBar';

/** Estrutura comum: pular para o conteúdo → barra superior → conteúdo → rodapé → tab bar (mobile). */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { m } = useI18n();
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-md bg-accent-fill px-4 py-3 text-text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {m.a11y.skip}
      </a>
      <NavBar />
      {children}
      <Footer />
      <TabBar />
    </>
  );
}
