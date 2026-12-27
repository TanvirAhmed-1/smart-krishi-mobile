import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 4000;
const API_PATH = "/api/v1";

const LOOPBACK_DEFAULT_URLS = new Set([
  `http://10.0.2.2:${API_PORT}${API_PATH}`,
  `http://127.0.0.1:${API_PORT}${API_PATH}`,
  `http://localhost:${API_PORT}${API_PATH}`,
]);

const getExpoHostIp = (): string | null => {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost ??
    (Constants as unknown as { manifest?: { debuggerHost?: string } }).manifest?.debuggerHost;

  if (!hostUri) return null;
  const host = hostUri.split(":")[0]?.trim();
  if (!host || host === "localhost" || host === "127.0.0.1") return null;
  return host;
};

export const getDefaultApiBaseUrl = (): string => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (envUrl) return envUrl;

  if (Platform.OS !== "web") {
    const expoHostIp = getExpoHostIp();
    if (expoHostIp) {
      return `http://${expoHostIp}:${API_PORT}${API_PATH}`;
    }
  }

  if (Platform.OS === "android") return `http://10.0.2.2:${API_PORT}${API_PATH}`;
  return `http://127.0.0.1:${API_PORT}${API_PATH}`;
};

export const resolveEffectiveApiBaseUrl = (storedUrl?: string | null): string => {
  const normalized = storedUrl?.trim().replace(/\/+$/, "");
  const defaultUrl = getDefaultApiBaseUrl();

  if (!normalized) return defaultUrl;

  // If redux-persist cached an emulator/loopback default but we are running via Expo Go on a LAN IP,
  // automatically upgrade to the active Expo host LAN URL.
  if (
    Platform.OS !== "web" &&
    LOOPBACK_DEFAULT_URLS.has(normalized) &&
    !LOOPBACK_DEFAULT_URLS.has(defaultUrl)
  ) {
    return defaultUrl;
  }

  return normalized;
};

interface SettingsState {
  apiBaseUrl: string;
}

const initialState: SettingsState = {
  apiBaseUrl: getDefaultApiBaseUrl(),
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    setApiBaseUrl(state, action: PayloadAction<string>) {
      state.apiBaseUrl = action.payload.trim().replace(/\/+$/, "") || getDefaultApiBaseUrl();
    },
    resetApiBaseUrl(state) {
      state.apiBaseUrl = getDefaultApiBaseUrl();
    },
  },
});

export const { setApiBaseUrl, resetApiBaseUrl } = settingsSlice.actions;
export default settingsSlice.reducer;
