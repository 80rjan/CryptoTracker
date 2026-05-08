/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      colors: {
        bg: {
          primary: '#0B0E1A',
          secondary: '#111827',
          card: '#161929',
          hover: '#1D2035',
        },
        border: {
          DEFAULT: '#1F2340',
          light: '#2A3050',
        },
        accent: {
          purple: '#7C3AED',
          'purple-light': '#8B5CF6',
          blue: '#3B82F6',
          glow: 'rgba(124, 58, 237, 0.15)',
        },
        profit: {
          DEFAULT: '#10B981',
          dim: 'rgba(16, 185, 129, 0.15)',
        },
        loss: {
          DEFAULT: '#EF4444',
          dim: 'rgba(239, 68, 68, 0.15)',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'card-shimmer': 'linear-gradient(135deg, #161929 0%, #1D2035 100%)',
      },
      boxShadow: {
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.6)',
        'glow-purple': '0 0 20px rgba(124,58,237,0.3)',
        'glow-profit': '0 0 20px rgba(16,185,129,0.2)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      }
    },
  },
  plugins: [],
}
