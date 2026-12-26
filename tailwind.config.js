const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Values live in src/index.css, once per theme.
      colors: {
        background: token('background'),
        surface: token('surface'),
        'surface-hover': token('surface-hover'),
        foreground: token('foreground'),
        muted: token('muted'),
        border: token('border'),
        control: token('control'),
        primary: { DEFAULT: token('primary'), hover: token('primary-hover'), soft: token('primary-soft') },
        success: { DEFAULT: token('success'), hover: token('success-hover'), soft: token('success-soft') },
        warning: { DEFAULT: token('warning'), soft: token('warning-soft') },
        danger: { DEFAULT: token('danger'), hover: token('danger-hover'), soft: token('danger-soft') },
        'on-color': token('on-color'),
      },
      keyframes: {
        'dialog-in': { from: { opacity: '0', transform: 'translateY(8px)' } },
      },
      animation: { 'dialog-in': 'dialog-in 200ms ease-out' },
    },
  },
  plugins: [],
}
