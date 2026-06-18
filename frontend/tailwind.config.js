/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // New Estudy palette — Indigo + Violet on a soft lavender canvas
        primary: {
          DEFAULT: '#6366F1', // indigo-500
          dark: '#4F46E5',    // indigo-600
          light: '#EEF2FF',   // indigo-50
        },
        accent: {
          DEFAULT: '#8B5CF6', // violet-500
          dark: '#7C3AED',    // violet-600
          light: '#F5F3FF',   // violet-50
        },
        amber: {
          DEFAULT: '#F59E0B', // amber-500
          light: '#FEF3C7',   // amber-100
          dark: '#B45309',    // amber-700
        },
        coral: {
          DEFAULT: '#EC4899', // pink-500 (replaces the old coral — pairs nicely with violet)
          light: '#FCE7F3',   // pink-100
          dark: '#BE185D',    // pink-700
        },
        teal: {
          DEFAULT: '#14B8A6',
          light: '#CCFBF1',
          dark: '#0F766E',
        },
        ink: {
          DEFAULT: '#1E1B2E',   // very dark indigo-tinted slate
          muted: '#64748B',     // slate-500
          subtle: '#94A3B8',    // slate-400
        },
        canvas: '#F5F6FA',      // soft cool lavender-gray
        // Lighter sidebar surface — was very dark navy (#1E1B2E),
        // now a soft white with indigo accents (much easier on the eyes).
        sidebar: {
          DEFAULT: '#FFFFFF',       // sidebar surface
          soft: '#F8F9FE',          // hover/elevated
          border: '#E8EAF6',        // sidebar borders
          text: '#475569',          // inactive nav text (slate-600)
          'text-active': '#1E1B2E', // active nav text
          muted: '#94A3B8',         // secondary labels
        },
        navy: '#1E1B2E',        // kept for backwards-compat (QuizArena header, etc.)
        navy2: '#2D2A4A',       // hover state
      },
      boxShadow: {
        soft: '0 1px 3px rgba(15, 23, 42, 0.04), 0 1px 2px rgba(15, 23, 42, 0.06)',
        pop: '0 10px 30px rgba(99, 102, 241, 0.20)',
        focus: '0 0 0 3px rgba(139, 92, 246, 0.25)',
      },
      borderRadius: {
        xl2: '14px',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 250ms ease-out both',
        'slide-up': 'slideUp 250ms ease-out both',
        'slide-in-right': 'slideInRight 250ms ease-out both',
        'scale-in': 'scaleIn 200ms ease-out both',
        'shimmer': 'shimmer 1.6s linear infinite',
        'pulse-soft': 'pulseSoft 1.6s ease-in-out infinite',
        'gradient': 'gradientShift 8s ease infinite',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
