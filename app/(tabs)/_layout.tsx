import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import { COLORS } from "../../src/theme/tokens";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: "700",
          marginBottom: Platform.OS === "ios" ? 0 : 4,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: Platform.OS === "ios" ? 84 : 64,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "হোম",
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? "home" : "home-outline"} size={22} color={focused ? COLORS.primary : COLORS.textMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="crops"
        options={{
          title: "ফসল",
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? "leaf" : "leaf-outline"} size={22} color={focused ? COLORS.primary : COLORS.textMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="recommend"
        options={{
          title: "পরামর্শ",
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? "sparkles" : "sparkles-outline"} size={22} color={focused ? COLORS.primary : COLORS.textMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="farms"
        options={{
          title: "খামার",
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? "briefcase" : "briefcase-outline"} size={22} color={focused ? COLORS.primary : COLORS.textMuted} />
          ),
        }}
      />
      <Tabs.Screen
        name="ai"
        options={{
          title: "AI ও রোগ",
          tabBarIcon: ({ focused }) => (
            <Ionicons name={focused ? "chatbubbles" : "chatbubbles-outline"} size={22} color={focused ? COLORS.primary : COLORS.textMuted} />
          ),
        }}
      />
    </Tabs>
  );
}
