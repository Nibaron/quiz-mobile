import React, { createContext, useContext, useMemo } from 'react';
import { StatusBar, View, useColorScheme } from 'react-native';
import { vars } from 'nativewind';

import { useSettings } from '../store/settings';
import { cssVariables, palettes, type Palette, type Scheme } from './palette';

interface Theme {
  scheme: Scheme;
  colors: Palette;
}

const ThemeContext = createContext<Theme>({
  scheme: 'light',
  colors: palettes.light,
});

/** Colours for places that cannot use class names (icons, navigation, SVG). */
export const useTheme = () => useContext(ThemeContext);

const VARIABLES = {
  light: vars(cssVariables(palettes.light)),
  dark: vars(cssVariables(palettes.dark)),
};

/**
 * Colour variables do not cross into a native Modal, which renders in its own
 * window. Wrap the content of every Modal in this.
 */
export function ThemeScope({ children }: { children: React.ReactNode }) {
  const { scheme } = useTheme();
  return (
    <View style={VARIABLES[scheme]} className="flex-1">
      {children}
    </View>
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSettings(state => state.theme);
  const system = useColorScheme() === 'dark' ? 'dark' : 'light';
  const scheme: Scheme = preference === 'system' ? system : preference;
  const theme = useMemo(() => ({ scheme, colors: palettes[scheme] }), [scheme]);

  return (
    <ThemeContext.Provider value={theme}>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
      />
      <ThemeScope>{children}</ThemeScope>
    </ThemeContext.Provider>
  );
}
