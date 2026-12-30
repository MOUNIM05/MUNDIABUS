export const colors = {
  navy: '#0B1F3A', blue: '#2667ED', accent: '#0BC5B4', white: '#FFFFFF',
  background: '#F7F9FD', text: '#142B3E', muted: '#657684', border: '#E0E6EF',
  paleBlue: '#EBF0FF', success: '#E2F7F1', warning: '#FFF5DF', error: '#FCECEF',
  danger: '#E64D65', disabled: '#DEE5F1',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 };
export const radius = { field: 16, button: 16, card: 24, pill: 40 };
export const typography = {
  hero: { fontSize: 36, lineHeight: 42, fontWeight: '700' as const },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const },
  heading: { fontSize: 19, lineHeight: 25, fontWeight: '600' as const },
  body: { fontSize: 15, lineHeight: 24 },
  small: { fontSize: 12, lineHeight: 18 },
};
export const shadow = { shadowColor: colors.navy, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 1 };
