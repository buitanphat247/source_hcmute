import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { registerBackgroundMessageHandler, registerNotifeeBackgroundHandler } from './src/services';

// Reconstructed from Metro Module 0 (Hermes_Source/output.js lines 2317-2414)
registerNotifeeBackgroundHandler();
registerBackgroundMessageHandler();

AppRegistry.registerComponent(appName, () => App);

