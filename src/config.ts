import { Platform } from "react-native";

/**
 * Backend base URL. Set EXPO_PUBLIC_API_URL in .env to your machine's LAN
 * IP (e.g. http://192.168.0.42:3000) so a physical phone on the same Wi-Fi
 * — or the Android emulator, which can't reach "localhost" on the host
 * machine — can reach the gym_court_management server. See README.md.
 */
const FALLBACK_URL = Platform.select({
  android: "http://10.0.2.2:3000",
  default: "http://localhost:3000",
});

export const API_URL = process.env.EXPO_PUBLIC_API_URL || FALLBACK_URL || "http://localhost:3000";
export const TRPC_URL = `${API_URL}/api/trpc`;
