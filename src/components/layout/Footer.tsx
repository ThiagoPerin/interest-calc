'use client';

import { GitHubIcon, LinkedInIcon } from '@/components/icons/BrandIcons';
import { useI18n } from '@/i18n/I18nProvider';

const LINKEDIN_URL = 'https://www.linkedin.com/in/thiagoperinfelipedacruz/';
const GITHUB_URL = 'https://github.com/ThiagoPerin/interest-calc';

/** Rodapé: aviso educativo + links do autor. Espaço extra para a tab bar no mobile. */
export function Footer() {
  const { m } = useI18n();
  const link =
    'inline-flex min-h-11 items-center gap-2 rounded-sm px-2 text-accent [@media(hover:hover)]:hover:underline';
  return (
    <footer className="mx-auto mt-12 max-w-[1120px] px-4 pb-[calc(var(--tabbar-height)+env(safe-area-inset-bottom)+16px)] sm:px-6 md:pb-8 lg:px-8">
      <div className="border-t border-separator pt-6 text-center text-footnote text-text-secondary">
        <p>{m.footer.disclaimer}</p>
        <p>{m.footer.disclaimer2}</p>
        <ul className="mt-3 flex flex-wrap items-center justify-center gap-4">
          <li>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={link}>
              <LinkedInIcon />
              {m.footer.linkedin}
            </a>
          </li>
          <li>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={link}>
              <GitHubIcon />
              {m.footer.github}
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
