import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/config/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Paleta Clara — Marfim / Palha / Taupe / Rosé / Malva / Sálvia
        'bg-base': '#FFF8E8',      // marfim — fundo principal
        'bg-raised': '#F7F3E6',    // creme — cards, painéis elevados
        'bg-soft': '#E6DCC8',      // palha — superfícies de apoio, inputs
        'line': '#D9CFBF',         // divisor sutil 1px sobre claro
        'accent': '#C9B2A6',       // taupe — acento primário
        'accent-light': '#DCC7C8', // rosé — hover, realces suaves
        'accent-deep': '#BFA4B1',  // malva — kickers, linhas finas
        'fresh': '#7E9A86',        // sálvia — selos, badges, acento fresco
        'cool': '#6F7A86',         // azul-cinza — links, tags secundárias
        'ivory': '#F7F3E6',        // creme (seção coleção / lookbook)
        'ivory-line': '#E6DCC8',   // palha como linha sobre creme
        'ink': '#2E2A27',          // carvão — texto principal
        'ink-soft': '#6F7A86',     // azul-cinza — texto secundário
        'stone-warm': '#A39B8E',   // texto sobre escuro (se houver seção escura)

        // Retrocompatibilidade
        atelier: {
          bg: '#FFF8E8',
          ecru: '#F7F3E6',
          sand: '#C9B2A6',
          stone: '#A39B8E',
          noir: '#2E2A27',
          dark: '#2E2A27',
          border: '#D9CFBF',
          subtle: '#E6DCC8',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Cormorant Garamond', 'Didot', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.22em',
        ultra: '0.26em',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};

export default config;   