import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.agrofloresta.app',
  appName: 'Abelhas App',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      backgroundColor: '#FFC21D',
      launchShowDuration: 3000
    }
  }
};


export default config;
