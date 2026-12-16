/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');
module.exports = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './app/**/*.{js,jsx}',
    './src/**/*.{js,jsx}',
  ],
  prefix: '',
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      fontFamily: {
        // Titulos (la clase se sigue llamando "font-cinzel" para no tocar los componentes)
        // Las fuentes, el redondeo y las sombras se pueden cambiar desde el panel (Marca); los valores por defecto van como respaldo de var()
        cinzel: ['var(--font-heading, "Cormorant Garamond", Georgia, serif)'],
        // Texto: pila "Calibri, cursive". Se intercala Carlito (version libre y metricamente identica a Calibri,
        // cargada desde Google Fonts) para que en equipos sin Calibri (Mac, Android, Linux) no caiga directamente en "cursive".
        sans: ['var(--font-body, Calibri, Carlito, cursive)'],
        serif: ['var(--font-body, Calibri, Carlito, cursive)'],
        // Titulo caligrafico de la portada: Apple Chancery en Mac/iPhone (la de la captura); Italianno (Google Fonts) en el resto
        script: ['var(--font-script, "Apple Chancery", Italianno, cursive)'],
        primary: 'Gilda Display',
        secondary: 'Barlow',
        tertiary: 'Barlow Condensed',
        tang: ['Tangerine'],
        vagron: ['Vagron'],
      },
      textShadow: {
        default: '2px 2px 6px rgba(0, 0, 0, 1.5)',
      },
      colors: {
        brand: {
          DEFAULT: 'var(--brand)',
          dark: 'var(--brand-dark)',
          soft: 'var(--brand-soft)',
          accent: 'var(--brand-accent)',
        },
        sand: { DEFAULT: 'var(--sand)' },
        'season-low': 'var(--season-low)',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      // --r-scale: 0 (recto), 1 (por defecto), 1.5 (muy redondeado). "full" no cambia (circulos y botones en pastilla).
      borderRadius: {
        sm: 'calc((var(--radius) - 4px) * var(--r-scale, 1))',
        DEFAULT: 'calc(0.25rem * var(--r-scale, 1))',
        md: 'calc((var(--radius) - 2px) * var(--r-scale, 1))',
        lg: 'calc(var(--radius) * var(--r-scale, 1))',
        xl: 'calc(0.75rem * var(--r-scale, 1))',
        '2xl': 'calc(1rem * var(--r-scale, 1))',
        '3xl': 'calc(1.5rem * var(--r-scale, 1))',
      },
      // --shadow-k: 0 (sin sombras), 1 (por defecto), 2 (marcadas)
      boxShadow: {
        sm: '0 1px 2px 0 rgb(0 0 0 / calc(0.05 * var(--shadow-k, 1)))',
        DEFAULT: '0 1px 3px 0 rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1))), 0 1px 2px -1px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1)))',
        md: '0 4px 6px -1px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1))), 0 2px 4px -2px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1)))',
        lg: '0 10px 15px -3px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1))), 0 4px 6px -4px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1)))',
        xl: '0 20px 25px -5px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1))), 0 8px 10px -6px rgb(0 0 0 / calc(0.1 * var(--shadow-k, 1)))',
        '2xl': '0 25px 50px -12px rgb(0 0 0 / calc(0.25 * var(--shadow-k, 1)))',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  variants: {
    extend: {
      textShadow: ['responsive', 'hover', 'focus'],
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/forms'),
    function ({ addUtilities }) {
      const newUtilities = {
        '.text-shadow': {
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.5)',
        },
      };
      addUtilities(newUtilities);
    },
  ],
};
