import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const noopStorage = {
  getItem: async (_key: string) => null,
  setItem: async (_key: string, value: string) => value,
  removeItem: async (_key: string) => undefined,
};

const storage = Platform.OS === "web" && typeof window === "undefined" ? noopStorage : AsyncStorage;

export default storage;
