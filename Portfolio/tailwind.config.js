/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        paper: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        ink: 'var(--text-primary)',
        muted: 'var(--text-secondary)',
        hairline: 'var(--border-hairline)',
        accent: 'var(--accent)',
        'accent-text': 'var(--accent-text)',
        'status-green': '#16A34A',
      },
    },
  },
  plugins: [],
};
