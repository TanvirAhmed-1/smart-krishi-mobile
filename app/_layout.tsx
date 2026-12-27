import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ReduxProvider } from "../src/redux/ReduxProvider";
import { COLORS } from "../src/theme/tokens";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ReduxProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.primaryDark },
            headerTintColor: COLORS.white,
            headerTitleStyle: { fontWeight: "700", fontSize: 17 },
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="crop/[slug]" options={{ title: "ফসলের সম্পূর্ণ তথ্য" }} />
          <Stack.Screen name="diseases" options={{ title: "রোগবালাই ও AI ফটো স্ক্যান" }} />
          <Stack.Screen name="weather" options={{ title: "১০ দিনের আবহাওয়া ও সেচ পরামর্শ" }} />
          <Stack.Screen name="market" options={{ title: "বাজার দর ও FAOSTAT ফলন" }} />
          <Stack.Screen name="notifications" options={{ title: "সতর্কতা ও নোটিফিকেশন" }} />
          <Stack.Screen name="data-sources" options={{ title: "১০০% ডাটা সোর্স ও স্বচ্ছতা" }} />
          <Stack.Screen name="profile" options={{ title: "কৃষক প্রোফাইল ও সেটিংস" }} />
          <Stack.Screen name="auth" options={{ title: "লগইন ও নিবন্ধন" }} />
        </Stack>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}
