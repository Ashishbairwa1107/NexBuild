/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        navy: {
          950: '#070b14',
          900: '#0b1120',
          850: '#10182a',
          800: '#152038',
          700: '#1e2c4a',
        },
        brand: {
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
        },
        accent: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(2, 6, 23, 0.28)',
        card: '0 1px 2px rgba(2, 6, 23, 0.2), 0 8px 24px -12px rgba(2, 6, 23, 0.35)',
      },
    },
  },
  plugins: [],
};
