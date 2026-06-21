import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Show notifications while the app is in the foreground (otherwise no banner appears).
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Maps the admin panel's `screen` value to an Expo Router route.
const SCREEN_ROUTES: Record<string, string> = {
  '1': '/',
  '2': '/discover',
  '3': '/profile',
};

function navigateToScreen(screen: unknown) {
  if (typeof screen === 'string' && SCREEN_ROUTES[screen]) {
    router.push(SCREEN_ROUTES[screen] as never);
  }
}

async function registerForPushNotificationsAsync() {
  if (!Device.isDevice) {
    console.log('[push] Must use a physical device for push notifications');
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    console.log('[push] Permission not granted for push notifications');
    return;
  }

  // A real Expo push token requires a real EAS project UUID from expo.dev
  // (or `eas init`), provided via the EAS_PROJECT_ID env var. Without it we
  // skip registration instead of sending a placeholder that the API rejects.
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;

  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const NIL_UUID = '00000000-0000-0000-0000-000000000000';

  if (!projectId || projectId === NIL_UUID || !UUID_RE.test(projectId)) {
    console.log(
      '[push] Skipping push registration: set EAS_PROJECT_ID to a valid EAS project UUID (from expo.dev or `eas init`).'
    );
    return;
  }

  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  console.log('[push] Expo push token:', token);
}

export default function RootLayout() {
  useEffect(() => {
    registerForPushNotificationsAsync().catch((err) =>
      console.log('[push] Failed to get Expo push token:', err)
    );

    // Deep-link when the user taps a notification (app running or backgrounded).
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      navigateToScreen(response.notification.request.content.data?.screen);
    });

    // Handle the case where the app was launched from a tapped notification (cold start).
    Notifications.getLastNotificationResponseAsync().then((response) => {
      navigateToScreen(response?.notification.request.content.data?.screen);
    });

    return () => subscription.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
