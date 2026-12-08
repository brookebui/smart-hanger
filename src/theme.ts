import { StyleSheet } from 'react-native';

export const colors = {
  background: '#F1F2F7',
  surface: '#FFFFFF',
  ink: '#111319',
  muted: '#5D6573',
  blue: '#006CD9',
  paleBlue: '#E4F0FE',
  neutral: '#EDEFF3',
};

export const slateGradient = {
  colors: ['#527398', '#364D69'] as const,
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

export const layout = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  page: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 24, gap: 18 },
  heading: { color: colors.ink, fontSize: 36, fontWeight: '800', letterSpacing: -1.25 },
  supporting: { color: colors.muted, fontSize: 15, lineHeight: 21 },
});
