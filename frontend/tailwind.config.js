/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      borderRadius: {
        xs: '6px',
        sm: '10px',
        md: '14px',
        lg: '20px',
        xl: '28px',
        '2xl': '36px',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'sans-serif'],
        body: ['"DM Sans"', 'ui-sans-serif', 'sans-serif'],
        sans: ['"DM Sans"', 'ui-sans-serif', 'sans-serif'],
      },
      colors: {
        /* shadcn semantic tokens — keep working with existing components */
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },

        /* brand palette (HANDOFF.md) */
        bg: {
          base: '#F7F3EC',
          surface: '#FFFFFF',
          sunken: '#EFE9DF',
          ink: '#0B1B3A',
        },
        ink: {
          900: '#0B1B3A',
          800: '#142A52',
          700: '#1E3A66',
          500: '#4A5E84',
          400: '#6B7C9E',
          300: '#94A4BF',
          200: '#C7D0E0',
          100: '#E2E7F1',
          50: '#F0F2F8',
        },
        primary: {
          DEFAULT: '#2546B8',
          foreground: '#FFFFFF',
          deep: '#1A338A',
          soft: '#DCE5FB',
          tint: '#EEF2FD',
        },
        warm: {
          DEFAULT: '#F2784B',
          deep: '#D85F37',
          soft: '#FFE6D6',
          tint: '#FFF1E6',
        },
        accent: {
          DEFAULT: '#F2784B',
          foreground: '#FFFFFF',
        },
        cyan: {
          DEFAULT: '#0EA5C4',
          soft: '#CFEEF5',
        },
        success: {
          DEFAULT: '#0E9F6E',
          soft: '#D7F3E5',
        },
        danger: {
          DEFAULT: '#D14343',
          soft: '#FCDCD7',
        },
        warning: {
          DEFAULT: '#D08700',
          soft: '#FBEAC1',
        },
        cream: {
          accent: '#F3D9A7',
        },
      },
      boxShadow: {
        'brand-xs': '0 1px 2px rgba(11,27,58,0.04)',
        'brand-sm': '0 2px 8px rgba(11,27,58,0.05), 0 1px 2px rgba(11,27,58,0.04)',
        'brand-md': '0 8px 24px rgba(11,27,58,0.07), 0 2px 4px rgba(11,27,58,0.04)',
        'brand-lg': '0 24px 48px -12px rgba(11,27,58,0.18)',
        warm: '0 10px 30px -6px rgba(242,120,75,0.35)',
        'primary-glow': '0 10px 30px -6px rgba(37,70,184,0.30)',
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
  plugins: [require('tailwindcss-animate')],
}
