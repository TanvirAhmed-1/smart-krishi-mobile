import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS, SPACING } from "../theme/tokens";
import type { ProvenanceMeta } from "../types/api";

export function ProvenanceBadge({ provenance }: { provenance?: ProvenanceMeta | null }) {
  const [expanded, setExpanded] = useState(false);
  if (!provenance) return null;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        style={({ pressed }) => [styles.pill, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="shield-checkmark" size={14} color={COLORS.primary} />
        <Text style={styles.pillText} numberOfLines={1}>
          {provenance.sourceName} • {provenance.geographicLevel}
        </Text>
        <Ionicons
          name={expanded ? "chevron-up" : "information-circle-outline"}
          size={15}
          color={COLORS.primary}
        />
      </Pressable>
      {expanded && (
        <View style={styles.detailBox}>
          <Text style={styles.detailRow}>উৎস: {provenance.sourceName}</Text>
          <Text style={styles.detailRow}>স্তর: {provenance.geographicLevel}</Text>
          <Text style={styles.detailRow}>ধরন: {provenance.measurementType}</Text>
          {provenance.coveragePercent !== undefined && (
            <Text style={styles.detailRow}>তথ্য কাভারেজ: {provenance.coveragePercent}%</Text>
          )}
          {provenance.limitations ? (
            <Text style={styles.limitText}>সীমাবদ্ধতা: {provenance.limitations}</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.xs,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.primaryDark,
    maxWidth: 250,
  },
  detailBox: {
    marginTop: 6,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    gap: 3,
  },
  detailRow: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
  limitText: {
    fontSize: 11,
    color: COLORS.warning,
    marginTop: 2,
  },
});
