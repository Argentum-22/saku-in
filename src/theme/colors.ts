/** Warna untuk prop yang tidak bisa memakai className (ikon, SVG, gradient). Sinkron dengan tailwind.config.js. */
export const colors = {
  surface: '#F7F4EC', white: '#FFFFFF', surfaceLow: '#F2EFE5', surfaceContainer: '#ECE8DC', surfaceContainerHigh: '#E6E2D5',
  onSurface: '#12261A', onSurfaceVariant: '#4A5B4E', outline: '#7A8574', outlineVariant: '#D8D3C2',
  inverseSurface: '#12301B', inverseOnSurface: '#EEF7E8',
  primary: '#0A6E22', primaryContainer: '#138A33', onPrimaryContainer: '#EAFFE0',
  primaryFixed: '#D4F53A', onPrimaryFixed: '#0B3A14', onPrimaryFixedVariant: '#0C4A1A',
  secondary: '#0F766E', secondaryContainer: '#D2EFE9', secondaryFixed: '#CDEEE7', onSecondaryFixed: '#073B36',
  tertiary: '#8A5200', tertiaryContainer: '#A36700', tertiaryFixed: '#FFE6B3',
  error: '#BA1A1A',
} as const;

/** Warna segmen donut (sama dengan mockup beranda). */
export const donutColors = ['#138A33', '#0F766E', '#A36700', '#7A8574'];
