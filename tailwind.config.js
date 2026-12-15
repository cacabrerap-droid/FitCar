/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Dark mode palette
        bg: '#050505',
        'bg-elevated': '#0A0A0A',
        card: '#141416',
        'card-hover': '#18181B',
        border: '#26262B',
        'border-subtle': '#2D2D31',
        // Accent colors
        gold: '#EAB308',
        'gold-bright': '#F59E0B',
        'gold-light': '#FEF08A',
        emerald: '#10B981',
        'emerald-light': '#34D399',
        // Functional colors
        protein: '#3B82F6',
        carbs: '#F97316',
        fat: '#F59E0B',
        // Text colors
        'text-primary': '#FAFAFA',
        'text-secondary': '#A3A3A3',
        'text-muted': '#737373',
        // Surface colors
        surface: '#1C1C1E',
        'surface-hover': '#26262B',
        // Status colors
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        full: '9999px',
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgb(0 0 0 / 0.3), 0 1px 2px -1px rgb(0 0 0 / 0.2)',
        card: '0 4px 6px -1px rgb(0 0 0 / 0.4), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
        elevated: '0 10px 40px -10px rgb(0 0 0 / 0.5), 0 2px 10px -2px rgb(0 0 0 / 0.3)',
        'gold-glow': '0 4px 20px -4px rgb(234 179 8 / 0.4), 0 2px 8px -2px rgb(234 179 8 / 0.2)',
        'emerald-glow': '0 4px 20px -4px rgb(16 185 129 / 0.4), 0 2px 8px -2px rgb(16 185 129 / 0.2)',
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #EAB308 0%, #F59E0B 100%)',
        'gradient-gold-soft': 'linear-gradient(135deg, #FEF08A 0%, #FDE047 100%)',
        'gradient-protein': 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
        'gradient-carbs': 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)',
        'gradient-fat': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
        'gradient-emerald': 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
        'gradient-card': 'linear-gradient(180deg, #18181B 0%, #141416 100%)',
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-top': 'env(safe-area-inset-top)',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};