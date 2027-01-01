import { useColorScheme } from 'react-native';

// Based on the website's blue and green. Text pairs meet WCAG AA contrast (4.5:1).
const light = {
  background: '#F7FAFC',
  card: '#FFFFFF',
  text: '#0F172A',
  muted: '#526077',
  border: '#CBD5E1',
  primary: '#0B6A8A',
  onPrimary: '#FFFFFF',
  selected: '#DDF1F8',
  danger: '#B42318',
};

const dark: typeof light = {
  background: '#0C1322',
  card: '#152036',
  text: '#F1F5F9',
  muted: '#A9B6CA',
  border: '#3A4A66',
  primary: '#5CC3E4',
  onPrimary: '#0C1322',
  selected: '#16384A',
  danger: '#FF9A8F',
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === 'dark' ? dark : light);
