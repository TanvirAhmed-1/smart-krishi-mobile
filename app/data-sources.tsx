import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useGetDataSourcesQuery } from "../src/redux/features/notifications/notificationsApi";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";
import { toBnNumber } from "../src/utils/formatters";

export default function DataSourcesScreen() {
  const dsQ = useGetDataSourcesQuery();
  const sources = dsQ.data?.sources || [];
  const summary = dsQ.data?.summary;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={[styles.banner, SHADOWS.card]}>
        <Text style={styles.bannerTitle}>১০০% তথ্য স্বচ্ছতা ও সোর্স রেজিস্ট্রি</Text>
        <Text style={styles.bannerSub}>
          মোট {toBnNumber(summary?.totalSources || sources.length)}টি ডেটা উৎস (লাইভ API:{" "}
          {toBnNumber(summary?.liveApiVerified || 0)}, সিডেড ডেটাসেট:{" "}
          {toBnNumber(summary?.seededVerifiedDatasets || 0)})।
        </Text>
      </View>

      {dsQ.isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 28 }} />
      ) : (
        sources.map((s: any, idx: number) => (
          <View key={s.id || idx} style={[styles.card, SHADOWS.card]}>
            <View style={styles.head}>
              <Text style={styles.name}>{s.name}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{s.status || s.integrationType}</Text>
              </View>
            </View>
            <Text style={styles.meta}>
              বিভাগ: {s.category} • কভারেজ: {s.coverage}
            </Text>
            {s.license ? <Text style={styles.meta}>লাইসেন্স: {s.license}</Text> : null}
            {s.notesBn ? <Text style={styles.limit}>{s.notesBn}</Text> : null}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: 12, paddingBottom: 36 },
  banner: {
    backgroundColor: COLORS.primaryDark,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  bannerTitle: { color: COLORS.white, fontSize: 17, fontWeight: "800" },
  bannerSub: { color: COLORS.primarySoft, fontSize: 12.5, marginTop: 4, lineHeight: 18 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  name: { fontSize: 15, fontWeight: "800", color: COLORS.text, flex: 1 },
  badge: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  badgeText: { fontSize: 10.5, fontWeight: "800", color: COLORS.primaryDark },
  meta: { fontSize: 12, color: COLORS.textMuted },
  limit: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17, marginTop: 2 },
});
