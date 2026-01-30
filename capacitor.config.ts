import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.df3c829a50cf4c72a840e6536daffa8a',
  appName: 'aimmed-clinic-flow',
  webDir: 'dist',
  server: {
    // Hot reload from Lovable preview during development
    // Comment out or remove for production builds
    url: "https://df3c829a-50cf-4c72-a840-e6536daffa8a.lovableproject.com?forceHideBadge=true",
    cleartext: true,
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#ffffff",
      showSpinner: false,
      androidSpinnerStyle: "large",
      iosSpinnerStyle: "small",
      splashFullScreen: true,
      splashImmersive: true
    },
    Keyboard: {
      resize: "body",
      resizeOnFullScreen: true
    }
  }
};

export default config;