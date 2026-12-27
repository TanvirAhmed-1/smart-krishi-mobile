import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { COLORS, RADIUS } from "../theme/tokens";

let activeStopCallback: (() => void) | null = null;

function sanitizeSpeechText(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*`#_~>]/g, " ")
    .replace(/[📍🌦️🌱⚠️💡🦠🤖💧✓•]/g, " ")
    .replace(/\s*\n+\s*/g, "। ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

interface VoiceReadButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
}

export function VoiceReadButton({
  text,
  label = "শুনুন 🔊",
  compact = false,
}: VoiceReadButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (activeStopCallback) {
        Speech.stop().catch(() => {});
      }
    };
  }, []);

  const stopLocally = () => {
    if (mountedRef.current) setSpeaking(false);
  };

  const handleToggle = async () => {
    const cleaned = sanitizeSpeechText(text || "");
    if (!cleaned) return;

    if (speaking) {
      await Speech.stop().catch(() => {});
      if (activeStopCallback === stopLocally) activeStopCallback = null;
      if (mountedRef.current) setSpeaking(false);
      return;
    }

    if (activeStopCallback && activeStopCallback !== stopLocally) {
      activeStopCallback();
    }
    await Speech.stop().catch(() => {});
    activeStopCallback = stopLocally;

    if (mountedRef.current) setSpeaking(true);

    Speech.speak(cleaned, {
      language: "bn-BD",
      rate: 0.94,
      pitch: 1.0,
      onDone: () => {
        if (activeStopCallback === stopLocally) activeStopCallback = null;
        if (mountedRef.current) setSpeaking(false);
      },
      onStopped: () => {
        if (activeStopCallback === stopLocally) activeStopCallback = null;
        if (mountedRef.current) setSpeaking(false);
      },
      onError: () => {
        if (activeStopCallback === stopLocally) activeStopCallback = null;
        if (mountedRef.current) setSpeaking(false);
      },
    });
  };

  return (
    <Pressable
      onPress={handleToggle}
      accessibilityRole="button"
      accessibilityLabel={speaking ? "অডিও পড়া থামান" : "বাংলায় অডিও শুনুন"}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.btnCompact,
        speaking && styles.btnActive,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Ionicons
        name={speaking ? "stop-circle" : "volume-high"}
        size={compact ? 14 : 16}
        color={speaking ? COLORS.white : COLORS.primaryDark}
      />
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          speaking && styles.labelActive,
        ]}
      >
        {speaking ? "থামান" : label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  btnCompact: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 4,
  },
  btnActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
  },
  label: {
    fontSize: 12.5,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },
  labelCompact: {
    fontSize: 11.5,
  },
  labelActive: {
    color: COLORS.white,
  },
});
