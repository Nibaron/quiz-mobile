module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./jest.setup.js'],
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}'],
  // These packages ship modern syntax that Jest has to compile first
  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|@react-navigation|nativewind|react-native-css-interop|lucide-react-native|@tanstack)/?)',
  ],
};
