import './src/theme/global.css';

import { AppRegistry, LogBox } from 'react-native';

import App from './src/App';
import { name as appName } from './app.json';

LogBox.ignoreLogs([
  // NativeWind registers every React Native component, including this unused one
  'ImageBackground is deprecated',
  // A banner at the top already says this
  'Cannot connect to Metro',
]);

AppRegistry.registerComponent(appName, () => App);
