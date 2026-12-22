/** Same brand colours as the web app, plus a dark set. */
export const palettes = {
  light: {
    background: '#F5F3FF',
    surface: '#FFFFFF',
    soft: '#EDE9FE',
    line: '#E5E0F5',
    foreground: '#1F1A2E',
    muted: '#6B6680',
    brand: '#28194B',
    accent: '#7C3AED',
    'accent-text': '#6D28D9',
    success: '#15803D',
    'success-soft': '#DCFCE7',
    danger: '#DC2626',
    'danger-soft': '#FEE2E2',
    warning: '#B45309',
    'warning-soft': '#FEF3C7',
  },
  dark: {
    background: '#120C22',
    surface: '#1D1533',
    soft: '#2D2150',
    line: '#372A5C',
    foreground: '#F3F0FF',
    muted: '#A79FC4',
    brand: '#EDE9FE',
    accent: '#7C3AED',
    'accent-text': '#C4B5FD',
    success: '#4ADE80',
    'success-soft': '#14361F',
    danger: '#F87171',
    'danger-soft': '#431A1F',
    warning: '#FBBF24',
    'warning-soft': '#3D2C0A',
  },
} as const;

export type ColorName = keyof typeof palettes.light;
export type Palette = Record<ColorName, string>;
export type Scheme = keyof typeof palettes;

/** "#7C3AED" gives "124 58 237". */
const toChannels = (hex: string) =>
  [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16)).join(' ');

/** { "--background": "245 243 255", ... } for NativeWind's vars() */
export const cssVariables = (palette: Palette): Record<string, string> =>
  Object.fromEntries(
    Object.entries(palette).map(([name, hex]) => [`--${name}`, toChannels(hex)]),
  );
