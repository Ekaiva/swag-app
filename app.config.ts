import { ExpoConfig, ConfigContext } from 'expo/config';

import { BRAND_BACKGROUND, LOGO_URL } from './src/constants/assets';

/**
 * All secrets are pulled from environment variables (local: .env, production:
 * EAS secrets). Nothing sensitive is committed. See .env.example + README.
 */
const env = {
  firebase: {
    apiKey: process.env.FIREBASE_API_KEY ?? '',
    projectId: process.env.FIREBASE_PROJECT_ID ?? '',
    appId: process.env.FIREBASE_APP_ID ?? '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID ?? '',
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET ?? '',
  },
  sentryDsn: process.env.SENTRY_DSN ?? '',
  easProjectId: process.env.EAS_PROJECT_ID ?? '',
};

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Swag',
  slug: 'swag-app',
  scheme: 'swag',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'dark',
  jsEngine: 'hermes',
  splash: {
    backgroundColor: BRAND_BACKGROUND,
  },
  updates: {
    fallbackToCacheTimeout: 0,
  },
  runtimeVersion: { policy: 'appVersion' },
  ios: {
    bundleIdentifier: 'gg.swag.app',
    supportsTablet: true,
  },
  android: {
    package: 'gg.swag.app',
    googleServicesFile: './google-services.json',
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        backgroundColor: BRAND_BACKGROUND,
      },
    ],
    'expo-notifications',
    'expo-updates',
    [
      '@sentry/react-native/expo',
      {
        organization: process.env.SENTRY_ORG ?? '',
        project: process.env.SENTRY_PROJECT ?? '',
      },
    ],
  ],
  extra: {
    ...env,
    logoUrl: LOGO_URL,
    eas: { projectId: env.easProjectId || '10c18400-1187-4785-a7db-115af922329c' },
  },
});
