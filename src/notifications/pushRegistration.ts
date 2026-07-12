import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { notificationsApi } from "../api/endpoints";
import * as SecureStore from "expo-secure-store";

const DEVICE_TOKEN_KEY = "gym_court_push_token";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Ask for permission and register this device's Expo push token with the
 * backend. Safe to call every time the app opens post-login — registering
 * the same token again just refreshes it (see db.upsertPushToken).
 */
export async function registerForPushNotifications(): Promise<void> {
  if (!Device.isDevice) {
    console.log("[Push] Skipping push registration on a simulator/emulator without push capability");
    return;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    console.log("[Push] Permission not granted");
    return;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const tokenResponse = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  const token = tokenResponse.data;

  await notificationsApi.registerPushToken(token, Platform.OS === "ios" ? "ios" : "android");
  await SecureStore.setItemAsync(DEVICE_TOKEN_KEY, token);
}

/** Called on logout so a shared/reinstalled device stops receiving this user's pushes. */
export async function unregisterPushTokenForLogout(): Promise<void> {
  const token = await SecureStore.getItemAsync(DEVICE_TOKEN_KEY);
  if (!token) return;
  await notificationsApi.unregisterPushToken(token);
  await SecureStore.deleteItemAsync(DEVICE_TOKEN_KEY);
}
