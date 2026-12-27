import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useGetRotationPlanQuery } from "../redux/features/recommendations/recommendationsApi";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../theme/tokens";
import { formatBdt } from "../utils/formatters";

const LAND_TYPES = [
  { key: "High", label: "উঁচু" },
  { key: "Medium High", label: "মাঝারি উঁচু" },
  { key: "Medium Low", label: "মাঝারি নিচু" },
  { key: "Low", label: "নিচু" },
];

export function CropRotationMobile({ cropSlug, cropNameBn }: { cropSlug: string; cropNameBn: string }) {
  const [landType, setLandType] = useState("Medium High");
  const { data: env, isLoading, isError } = useGetRotationPlanQuery({ cropSlug, landType });

  if (isLoading) {
    return (
      <View style={[styles.card, SHADOWS.card, { alignItems: "center", paddingVertical: 24 }]}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.muted}>বছরব্যাপী ফসল পরিকল্পনা লোড হচ্ছে...</Text>
      </View>
    );
  }

  const plan = env?.data;
  if (isError || !plan) {
    return (
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={{ color: COLORS.danger, textAlign: "center", fontWeight: "700" }}>
          ফসল পর্যায়ক্রম লোড করা যায়নি।
        </Text>
      </View>
    );
  }

  return (
    <View style={{ gap: SPACING.md }}>
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.title}>{cropNameBn}-এর পর বছরব্যাপী ফসল প্ল্যানার</Text>
        <Text style={styles.muted}>রবি → খরিফ-১ → খরিফ-২ মৌসুমে কোন ফসল ভালো হবে:</Text>
        <View style={styles.chipRow}>
          {LAND_TYPES.map((lt) => (
            <Pressable
              key={lt.key}
              onPress={() => setLandType(lt.key)}
              style={[styles.chip, landType === lt.key && styles.chipActive]}
            >
              <Text style={[styles.chipText, landType === lt.key && styles.chipTextActive]}>
                {lt.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.tip}>{plan.soilBenefitTipBn}</Text>
      </View>

      {(plan.seasons || []).map((season: any) => (
        <View key={season.seasonKey} style={[styles.card, SHADOWS.card]}>
          <Text style={styles.seasonTitle}>{season.labelBn}</Text>
          <View style={{ gap: SPACING.sm, marginTop: SPACING.xs }}>
            {(season.recommended || []).map((item: any, idx: number) => (
              <Pressable
                key={item.slug}
                onPress={() => router.push(`/crop/${item.slug}`)}
                style={styles.itemCard}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>
                    {idx === 0 ? "★ " : ""}
                    {item.nameBn}
                  </Text>
                  <Text style={styles.itemMeta}>
                    {item.categoryBn}
                    {item.isNitrogenFixer ? " • মাটির উর্বরতা বাড়ায়" : ""}
                  </Text>
                  <Text style={styles.itemProfit}>
                    আনুমানিক লাভ/বিঘা: {formatBdt(item.estProfitPerBighaBdt)}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.primary} />
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: 6,
  },
  title: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  muted: { fontSize: 12, color: COLORS.textMuted },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceAlt,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white },
  tip: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.primaryDark,
    backgroundColor: COLORS.primaryTint,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    lineHeight: 18,
  },
  seasonTitle: { fontSize: 14, fontWeight: "800", color: COLORS.primaryDark },
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  itemName: { fontSize: 14, fontWeight: "800", color: COLORS.text },
  itemMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  itemProfit: { fontSize: 12, fontWeight: "800", color: COLORS.primaryDark, marginTop: 4 },
});
