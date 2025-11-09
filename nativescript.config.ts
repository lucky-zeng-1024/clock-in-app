import { NativeScriptConfig } from '@nativescript/core';

export default {
  id: 'org.nativescript.clockinreminder',
  appPath: 'app',
  appResourcesPath: 'App_Resources',
  android: {
    v8Flags: '--expose_gc',
    markingMode: 'none',
    codeCache: true,
    enableMultithreadedJavascript: true
  },
  ios: {
    discardUncaughtJsExceptions: true
  }
} as NativeScriptConfig;