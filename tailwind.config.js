/** @type {import('tailwindcss').Config} */
// Token disalin dari assets/tailwind-config.js pada mockup Saku-in (hijau tua + lime + krem).
// Satuan memakai px (bukan rem) supaya ukuran sama persis di web dan Android.
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        background: '#F7F4EC', surface: '#F7F4EC', 'surface-bright': '#FBF9F3', 'surface-dim': '#DAD6C8',
        'surface-container-lowest': '#FFFFFF', 'surface-container-low': '#F2EFE5', 'surface-container': '#ECE8DC',
        'surface-container-high': '#E6E2D5', 'surface-container-highest': '#DFDACB', 'surface-variant': '#E6E2D5',
        'on-surface': '#12261A', 'on-background': '#12261A', 'on-surface-variant': '#4A5B4E',
        outline: '#7A8574', 'outline-variant': '#D8D3C2', 'inverse-surface': '#12301B',
        'inverse-on-surface': '#EEF7E8', 'inverse-primary': '#A7E34A',
        primary: '#0A6E22', 'on-primary': '#FFFFFF', 'primary-container': '#138A33', 'on-primary-container': '#EAFFE0',
        'primary-fixed': '#D4F53A', 'primary-fixed-dim': '#B6DB2A', 'on-primary-fixed': '#0B3A14', 'on-primary-fixed-variant': '#0C4A1A',
        secondary: '#0F766E', 'on-secondary': '#FFFFFF', 'secondary-container': '#D2EFE9', 'on-secondary-container': '#0B4F47',
        'secondary-fixed': '#CDEEE7', 'on-secondary-fixed': '#073B36', 'on-secondary-fixed-variant': '#0B5A51',
        tertiary: '#8A5200', 'on-tertiary': '#FFFFFF', 'tertiary-container': '#A36700', 'tertiary-fixed': '#FFE6B3',
        'on-tertiary-fixed': '#2A1700',
        error: '#BA1A1A', 'on-error': '#FFFFFF', 'error-container': '#FFDAD6', 'on-error-container': '#93000A',
      },
      borderRadius: { DEFAULT: '8px', lg: '16px', xl: '24px', '2xl': '28px', '3xl': '32px', full: '9999px' },
      spacing: {
        gutter: '16px', 'gutter-sm': '12px', 'gutter-lg': '24px', margin: '16px',
        'space-xs': '4px', 'space-sm': '8px', 'space-md': '16px', 'space-lg': '24px', 'space-xl': '32px',
      },
    },
  },
  plugins: [],
};
