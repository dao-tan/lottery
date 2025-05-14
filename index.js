// import { registerRootComponent } from 'expo';

// import App from './App';

// import { Buffer } from 'buffer';
// global.Buffer = Buffer;

// import process from 'process';
// global.process = process;

// registerRootComponent(App);
import { registerRootComponent } from 'expo';
import App from './App';

AppRegistry.registerComponent("App", () => App);
registerRootComponent(App);