
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.e6c6e2d7cef84bd9bd01eb95038d5787',
  appName: 'lira-puzzle-adventure',
  webDir: 'dist',
  server: {
    url: 'https://e6c6e2d7-cef8-4bd9-bd01-eb95038d5787.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ["google.com"]
    }
  }
};

export default config;
