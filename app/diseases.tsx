import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useGetCropsQuery } from "../src/redux/features/crops/cropsApi";
import { VoiceReadButton } from "../src/components/VoiceReadButton";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";

export default function DiseasesScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const cropsQ = useGetCropsQuery({ search: search.trim() || undefined });
  const crops = cropsQ.data?.data || [];

  return (
    <View style={styles.root}>
      <View style={styles.topBox}>
        <Pressable
          onPress={() => router.push("/(tabs)/ai")}
          style={({ pressed }) => [styles.scanBanner, pressed && { opacity: 0.9 }]}
        >
          <Ionicons name="camera" size={24} color={COLORS.white} />
          <View style={{ flex: 1 }}>
            <Text style={styles.scanTitle}>ছবি তুলে রোগ শনাক্ত করুন</Text>
            <Text style={styles.scanSub}>AI ভিশন ও যাচাইকৃত IPM পরামর্শ পেতে ট্যাপ করুন</Text>
          </View>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </Pressable>

        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="ফসল বা রোগের নাম খুঁজুন..."
            style={styles.searchInput}
            placeholderTextColor={COLORS.textMuted}
          />
        </View>
      </View>

      {cropsQ.isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 32 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {crops.map((crop: any) =>
            crop.diseases?.length ? (
              <View key={crop.slug} style={[styles.card, SHADOWS.card]}>
                <Pressable onPress={() => router.push(`/crop/${crop.slug}`)} style={styles.cropHead}>
                  {crop.imageUrl ? (
                    <Image source={{ uri: crop.imageUrl }} style={styles.thumb} contentFit="cover" />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cropName}>{crop.nameBn}</Text>
                    <Text style={styles.cropCat}>{crop.categoryBn}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                </Pressable>

                {crop.diseases.map((d: any, i: number) => (
                  <View key={i} style={styles.diseaseBox}>
                    {d.imageUrl ? (
                      <Image
                        source={{ uri: d.imageUrl }}
                        style={{ width: "100%", height: 140, borderRadius: 10, marginBottom: 6 }}
                        contentFit="cover"
                      />
                    ) : null}
                    <Text style={styles.disTitle}>🦠 {d.nameBn}</Text>
                    <Text style={styles.disDesc}>লক্ষণ: {d.symptomsBn}</Text>
                    <Text style={styles.disIpm}>সমাধান: {d.ipmBn}</Text>
                    <View style={{ marginTop: 6 }}>
                      <VoiceReadButton
                        text={`${crop.nameBn}-এর ${d.nameBn}। লক্ষণ: ${d.symptomsBn}। সমাধান: ${d.ipmBn}`}
                        compact
                      />
                    </View>
                  </View>
                ))}
              </View>
            ) : null,
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  topBox: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 10,
  },
  scanBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.xl,
  },
  scanTitle: { color: COLORS.white, fontSize: 15, fontWeight: "800" },
  scanSub: { color: COLORS.primarySoft, fontSize: 11.5 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  list: { padding: SPACING.lg, gap: 12, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  cropHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  thumb: { width: 44, height: 44, borderRadius: 10, backgroundColor: COLORS.primarySoft },
  cropName: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  cropCat: { fontSize: 11.5, color: COLORS.textMuted },
  diseaseBox: {
    backgroundColor: COLORS.surfaceAlt,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 3,
  },
  disTitle: { fontSize: 13.5, fontWeight: "800", color: COLORS.danger },
  disDesc: { fontSize: 12.5, color: COLORS.textSecondary },
  disIpm: { fontSize: 12.5, fontWeight: "700", color: COLORS.primaryDark },
});
