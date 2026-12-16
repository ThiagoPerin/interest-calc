import type { NextConfig } from 'next';

/**
 * A raiz "/" redireciona para o idioma do navegador (Accept-Language).
 * Ordem: cookie de escolha manual > idioma principal "pt*" > outro idioma > PT (padrão).
 * Tudo em `redirects` para manter as páginas 100% estáticas (sem proxy/middleware).
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/', has: [{ type: 'cookie', key: 'locale', value: 'pt' }], destination: '/pt', permanent: false },
      { source: '/', has: [{ type: 'cookie', key: 'locale', value: 'en' }], destination: '/en', permanent: false },
      { source: '/', has: [{ type: 'header', key: 'accept-language', value: '\\s*[pP][tT].*' }], destination: '/pt', permanent: false },
      { source: '/', has: [{ type: 'header', key: 'accept-language', value: '\\s*[a-zA-Z].*' }], destination: '/en', permanent: false },
      { source: '/', destination: '/pt', permanent: false },
    ];
  },
};

export default nextConfig;
