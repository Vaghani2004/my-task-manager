import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mytaskmanager.app',
  appName: 'My Task Manager',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;