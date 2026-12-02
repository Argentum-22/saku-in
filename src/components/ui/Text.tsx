import { Text as RNText, type TextProps } from 'react-native';

export type TextVariant =
  | 'display-lg' | 'headline-lg' | 'headline-md' | 'headline-sm' | 'currency'
  | 'body-lg' | 'body-md' | 'body-sm' | 'label-lg' | 'label-md' | 'label-sm';
export type TextWeight = 'regular' | 'medium' | 'semibold' | 'bold' | 'xbold';

type Spec = { f: 'jakarta' | 'inter'; w: TextWeight; s: number; l: number; ls?: number };

// Skala tipografi dari tailwind-config.js mockup (Plus Jakarta Sans untuk judul/angka, Inter untuk isi).
const V: Record<TextVariant, Spec> = {
  'display-lg': { f: 'jakarta', w: 'xbold', s: 32, l: 40, ls: -0.64 },
  'headline-lg': { f: 'jakarta', w: 'xbold', s: 28, l: 36, ls: -0.42 },
  'headline-md': { f: 'jakarta', w: 'bold', s: 20, l: 28, ls: -0.2 },
  'headline-sm': { f: 'jakarta', w: 'semibold', s: 18, l: 24, ls: -0.09 },
  currency: { f: 'jakarta', w: 'xbold', s: 28, l: 36, ls: -0.56 },
  'body-lg': { f: 'inter', w: 'regular', s: 16, l: 24 },
  'body-md': { f: 'inter', w: 'regular', s: 14, l: 20 },
  'body-sm': { f: 'inter', w: 'regular', s: 12, l: 16 },
  'label-lg': { f: 'jakarta', w: 'semibold', s: 14, l: 20 },
  'label-md': { f: 'jakarta', w: 'semibold', s: 12, l: 16 },
  'label-sm': { f: 'jakarta', w: 'bold', s: 11, l: 14, ls: 0.44 },
};

// Nama font sesuai paket @expo-google-fonts (didaftarkan di app/_layout.tsx).
const FAMILY: Record<'jakarta' | 'inter', Partial<Record<TextWeight, string>>> = {
  jakarta: { semibold: 'PlusJakartaSans_600SemiBold', bold: 'PlusJakartaSans_700Bold', xbold: 'PlusJakartaSans_800ExtraBold' },
  inter: { regular: 'Inter_400Regular', medium: 'Inter_500Medium', semibold: 'Inter_600SemiBold' },
};

const NON_COLOR = /^text-(center|left|right|justify|xs|sm|base|lg|xl|\dxl)$/;

interface Props extends TextProps {
  variant?: TextVariant;
  weight?: TextWeight;
  /** Angka sejajar (tabular) untuk nominal Rupiah. */
  tabnum?: boolean;
  className?: string;
}

export function Text({ variant = 'body-md', weight, tabnum, className = '', style, ...rest }: Props) {
  const v = V[variant];
  const fam = FAMILY[v.f];
  const family = (weight && fam[weight]) || fam[v.w];
  const hasColor = className.split(/\s+/).some((c) => c.startsWith('text-') && !c.startsWith('text-[') && !NON_COLOR.test(c));
  return (
    <RNText
      {...rest}
      className={hasColor ? className : `text-on-surface ${className}`}
      style={[{ fontFamily: family, fontSize: v.s, lineHeight: v.l, letterSpacing: v.ls }, tabnum ? { fontVariant: ['tabular-nums'] } : null, style]}
    />
  );
}
