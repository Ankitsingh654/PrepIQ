import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.prepiq.app',
  appName: 'PrepIQ',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchShowDuration: 2500,
      launchAutoHide: true,
      backgroundColor: '#2563EB',
      androidScaleType: 'CENTER_CROP',
      androidSplashResourceName: 'splash',
    },
  },
};

export default config;
