/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        'neon-cyan': '#A9BCCD',
        'dark-blue': '#0A1628',
        'glow-blue': '#A9BCCD',
        'background': '#0C0E11',
        'space-black': '#0C0E11',
        'space-dark': '#121519',
        'dark-gray': '#181C21',
        'cyber-purple': '#8A9DB0',
        'cyber-pink': '#8A9DB0',
        'cyber-emerald': '#8FAE9B',
      },
      animation: {
        'glow': 'glow 2s ease-in-out infinite alternate',
        'glow-purple': 'glow-purple 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'typing': 'typing 3s steps(40, end)',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
      keyframes: {
        glow: { 'from': {}, 'to': {} },
        'glow-purple': { 'from': {}, 'to': {} },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        typing: {
          'from': { width: '0' },
          'to': { width: '100%' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.3', filter: 'blur(80px)' },
          '50%': { opacity: '0.6', filter: 'blur(110px)' },
        }
      }
    },
  },
  plugins: [],
};