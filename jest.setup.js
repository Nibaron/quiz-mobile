/* eslint-env jest */
jest.mock('react-native-config', () => ({
  __esModule: true,
  default: { API_URL: 'https://api.test/api' },
}));

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const values = new Map();
    return {
      getString: key => values.get(key),
      set: (key, value) => values.set(key, value),
      remove: key => values.delete(key),
    };
  },
}));

jest.mock('react-native-keychain', () => {
  let saved = false;
  return {
    setGenericPassword: async (username, password) => {
      saved = { username, password };
      return saved;
    },
    getGenericPassword: async () => saved,
    resetGenericPassword: async () => {
      saved = false;
      return true;
    },
  };
});

jest.mock('react-native-notify-kit', () => ({
  __esModule: true,
  default: {},
  AuthorizationStatus: { AUTHORIZED: 1 },
  RepeatFrequency: { DAILY: 1 },
  TriggerType: { TIMESTAMP: 0 },
}));

jest.mock('@react-native-community/netinfo', () =>
  require('@react-native-community/netinfo/jest/netinfo-mock.js'),
);
