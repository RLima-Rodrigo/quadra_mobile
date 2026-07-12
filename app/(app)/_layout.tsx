import * as Notifications from "expo-notifications";
import { Redirect, Stack, useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { useAuth } from "../../src/auth/AuthContext";
import { registerForPushNotifications } from "../../src/notifications/pushRegistration";

export default function AppLayout() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const responseListener = useRef<Notifications.EventSubscription | null>(null);

  useEffect(() => {
    if (!user) return;
    registerForPushNotifications().catch(err => console.warn("[Push] Registration failed:", err));

    // Tapping a push notification routes the user to the relevant tab. The
    // payload shape is set server-side in notifyAndPersist -> sendExpoPushToUsers.
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data as { notificationType?: string } | undefined;
      if (data?.notificationType === "reservation_reminder" || data?.notificationType === "reservation_approved" || data?.notificationType === "reservation_rejected") {
        router.push("/(app)/(tabs)/reservations");
      } else {
        router.push("/(app)/(tabs)/notifications");
      }
    });

    return () => {
      responseListener.current?.remove();
    };
  }, [user, router]);

  if (!loading && !user) {
    return <Redirect href="/(auth)/welcome" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
