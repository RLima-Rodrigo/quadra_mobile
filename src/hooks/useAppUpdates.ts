import * as Updates from "expo-updates";
import { useEffect } from "react";
import { AppState } from "react-native";

/**
 * Checks for an EAS Update on app start and whenever the app returns to the
 * foreground, then silently downloads and applies it. `Updates.isEnabled` is
 * false in Expo Go and in dev builds without a configured `updates.url`, so
 * this is a no-op until `eas update:configure` + a real build — see README.
 */
async function checkAndApplyUpdate() {
  if (!Updates.isEnabled) return;
  try {
    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) return;
    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
  } catch (error) {
    console.warn("[Updates] Check failed:", error);
  }
}

export function useAppUpdates() {
  useEffect(() => {
    checkAndApplyUpdate();

    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") {
        checkAndApplyUpdate();
      }
    });

    return () => subscription.remove();
  }, []);
}
