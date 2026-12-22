const color = name => `rgb(var(--${name}) / <alpha-value>)`;

/** Values of the variables (light and dark) live in src/theme/palette.ts */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background: color('background'),
        surface: color('surface'),
        soft: color('soft'),
        line: color('line'),
        foreground: color('foreground'),
        muted: color('muted'),
        brand: color('brand'),
        accent: color('accent'),
        'accent-text': color('accent-text'),
        success: color('success'),
        'success-soft': color('success-soft'),
        danger: color('danger'),
        'danger-soft': color('danger-soft'),
        warning: color('warning'),
        'warning-soft': color('warning-soft'),
      },
    },
  },
  plugins: [],
};
