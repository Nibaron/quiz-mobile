module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Scroll containers and safe areas only take style objects, not class names
    'react-native/no-inline-styles': 'off',
  },
};
