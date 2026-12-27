import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProvenanceBadge } from "../../src/components/ProvenanceBadge";
import { useGetCropsQuery } from "../../src/redux/features/crops/cropsApi";
import { useGetCropRecommendationsQuery } from "../../src/redux/features/recommendations/recommendationsApi";
import { useGetVarietiesQuery, useGetVarietyInsightsQuery } from "../../src/redux/features/varieties/varietiesApi";
import { useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../../src/theme/tokens";
import { formatBdt, LAND_TYPE_LABELS_BN, SEASON_LABELS_BN, toBnNumber, UNIT_LABELS_BN } from "../../src/utils/formatters";

const LAND_TYPES = ["High", "Medium High", "Medium Low", "Low"];
const UNITS = ["bigha", "decimal", "acre", "hectare"];
const SEASONS = ["", "Robi", "Kharif-1", "Kharif-2"];

export default function RecommendScreen() {
  const router = useRouter();
  const loc = useAppSelector((s) => s.location);
  const [tab, setTab] = useState<"recommend" | "varieties">("recommend");

  // Recommendation parameters
  const [area, setArea] = useState("1");
  const [unit, setUnit] = useState("bigha");
  const [landType, setLandType] = useState("Medium High");
  const [season, setSeason] = useState("");
  const [irrigationAvailable, setIrrigationAvailable] = useState(true);

  // Varieties comparison filters
  const [varCropSlug, setVarCropSlug] = useState("potato");
  const [varSort, setVarSort] = useState<"yield" | "resistance" | "duration">("yield");

  const recoQ = useGetCropRecommendationsQuery({
    upazilaId: loc.upazilaId,
    lat: loc.lat,
    lon: loc.lon,
    area: Number(area) || 1,
    unit,
    landType,
    season: season || undefined,
    irrigationAvailable,
  });

  const cropsQ = useGetCropsQuery();
  const varsQ = useGetVarietiesQuery({
    cropSlug: varCropSlug || undefined,
    sort: varSort,
  });
  const insightsQ = useGetVarietyInsightsQuery(varCropSlug || undefined);

  const recos = recoQ.data?.data?.recommendations || [];
  const varieties = varsQ.data?.data || [];
  const insights = insightsQ.data?.data;
  const popularCropsForVars = (cropsQ.data?.data || []).slice(0, 12);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Segmented Header */}
      <View style={styles.header}>
        <Text style={styles.title}>স্মার্ট ফসল সুপারিশ ও জাত তুলনা</Text>
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setTab("recommend")}
            style={[styles.segmentBtn, tab === "recommend" && styles.segmentBtnActive]}
          >
            <Ionicons
              name="sparkles"
              size={16}
              color={tab === "recommend" ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[styles.segmentText, tab === "recommend" && styles.segmentTextActive]}>
              ফসল সুপারিশ
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("varieties")}
            style={[styles.segmentBtn, tab === "varieties" && styles.segmentBtnActive]}
          >
            <Ionicons
              name="git-compare"
              size={16}
              color={tab === "varieties" ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[styles.segmentText, tab === "varieties" && styles.segmentTextActive]}>
              জাত তুলনা (৮০+)
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === "recommend" ? (
          <>
            {/* Input Parameters Card */}
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>
                জমির তথ্য দিন ({loc.upazilaBn}, {loc.districtBn})
              </Text>

              <Text style={styles.label}>জমির পরিমাণ ও একক</Text>
              <View style={styles.rowGap}>
                <TextInput
                  value={area}
                  onChangeText={setArea}
                  keyboardType="numeric"
                  style={styles.areaInput}
                  placeholder="১"
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
                  {UNITS.map((u) => (
                    <Pressable
                      key={u}
                      onPress={() => setUnit(u)}
                      style={[styles.pill, unit === u && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, unit === u && styles.pillTextActive]}>
                        {UNIT_LABELS_BN[u]}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <Text style={styles.label}>জমির ধরন (বন্যার উচ্চতা)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {LAND_TYPES.map((lt) => (
                  <Pressable
                    key={lt}
                    onPress={() => setLandType(lt)}
                    style={[styles.pill, landType === lt && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, landType === lt && styles.pillTextActive]}>
                      {LAND_TYPE_LABELS_BN[lt]}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.label}>মৌসুম</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {SEASONS.map((s) => (
                  <Pressable
                    key={s || "auto"}
                    onPress={() => setSeason(s)}
                    style={[styles.pill, season === s && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, season === s && styles.pillTextActive]}>
                      {s ? SEASON_LABELS_BN[s] : "স্বয়ংক্রিয় (চলতি)"}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>সেচ সুবিধা আছে?</Text>
                <Switch
                  value={irrigationAvailable}
                  onValueChange={setIrrigationAvailable}
                  trackColor={{ true: COLORS.primaryLight, false: COLORS.borderStrong }}
                  thumbColor={irrigationAvailable ? COLORS.primary : "#f4f3f4"}
                />
              </View>

              <ProvenanceBadge provenance={recoQ.data?.provenance} />
            </View>

            {/* Results */}
            {recoQ.isLoading ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
            ) : (
              <View style={{ gap: 12 }}>
                {recos.slice(0, 12).map((item: any, idx: number) => {
                  const breakdown = Object.values(item.scoreBreakdown || {}) as any[];
                  return (
                    <Pressable
                      key={item.slug}
                      onPress={() => router.push(`/crop/${item.slug}`)}
                      style={[
                        styles.resultCard,
                        SHADOWS.card,
                        !item.agronomicGatePassed && { borderColor: "#FCA5A5" },
                      ]}
                    >
                      <View style={styles.resHeader}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.resName}>
                            {toBnNumber(idx + 1)}. {item.nameBn} ({item.categoryBn})
                          </Text>
                          <Text style={styles.resStatus}>
                            {item.suitabilityCategoryBn} •{" "}
                            {item.agronomicGatePassed ? "কৃষিগতভাবে নিরাপদ ✓" : "সতর্কতা ⚠"}
                          </Text>
                        </View>
                        <View
                          style={[
                            styles.scoreCircle,
                            {
                              backgroundColor: item.agronomicGatePassed
                                ? COLORS.primary
                                : COLORS.danger,
                            },
                          ]}
                        >
                          <Text style={styles.scoreCircleText}>
                            {toBnNumber(item.suitabilityScore)}%
                          </Text>
                        </View>
                      </View>

                      {item.gateBlockedReasonBn ? (
                        <View style={styles.gateWarn}>
                          <Text style={styles.gateWarnText}>⚠ {item.gateBlockedReasonBn}</Text>
                        </View>
                      ) : null}

                      {/* 6-Factor Score Bars */}
                      <View style={styles.breakdownGrid}>
                        {breakdown.map((b: any, i: number) => {
                          const pct = Math.round(((b.score || 0) / (b.max || 10)) * 100);
                          return (
                            <View key={i} style={styles.barItem}>
                              <View style={styles.barTop}>
                                <Text style={styles.barLabel} numberOfLines={1}>
                                  {b.labelBn}
                                </Text>
                                <Text style={styles.barScore}>
                                  {toBnNumber(b.score)}/{toBnNumber(b.max)}
                                </Text>
                              </View>
                              <View style={styles.barTrack}>
                                <View style={[styles.barFill, { width: `${pct}%` }]} />
                              </View>
                            </View>
                          );
                        })}
                      </View>

                      <View style={styles.econGrid}>
                        <View style={styles.econCell}>
                          <Text style={styles.econLabel}>খরচ</Text>
                          <Text style={styles.econVal}>{formatBdt(item.economics?.estimatedCostBdt)}</Text>
                        </View>
                        <View style={styles.econCell}>
                          <Text style={styles.econLabel}>উৎপাদন</Text>
                          <Text style={styles.econVal}>
                            {toBnNumber(item.economics?.expectedProductionTon)} টন
                          </Text>
                        </View>
                        <View style={styles.econCell}>
                          <Text style={styles.econLabel}>সম্ভাব্য লাভ</Text>
                          <Text style={[styles.econVal, { color: COLORS.primary }]}>
                            {formatBdt(item.economics?.expectedProfitBdt)}
                          </Text>
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          <>
            {/* Variety Filters */}
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>ফসল ও বৈশিষ্ট্য অনুযায়ী জাত তুলনা</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                <Pressable
                  onPress={() => setVarCropSlug("")}
                  style={[styles.pill, varCropSlug === "" && styles.pillActive]}
                >
                  <Text style={[styles.pillText, varCropSlug === "" && styles.pillTextActive]}>সব ফসল</Text>
                </Pressable>
                {popularCropsForVars.map((c: any) => (
                  <Pressable
                    key={c.slug}
                    onPress={() => setVarCropSlug(c.slug)}
                    style={[styles.pill, varCropSlug === c.slug && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, varCropSlug === c.slug && styles.pillTextActive]}>
                      {c.nameBn}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={styles.label}>সাজানোর ধরন</Text>
              <View style={styles.sortRow}>
                {[
                  { key: "yield", label: "বেশি ফলন" },
                  { key: "resistance", label: "বেশি রোগ প্রতিরোধ" },
                  { key: "duration", label: "কম সময়কাল" },
                ].map((s) => (
                  <Pressable
                    key={s.key}
                    onPress={() => setVarSort(s.key as any)}
                    style={[styles.sortChip, varSort === s.key && styles.sortChipActive]}
                  >
                    <Text style={[styles.sortText, varSort === s.key && styles.sortTextActive]}>
                      {s.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {insights?.highestYieldVariety ? (
                <View style={styles.insightBox}>
                  <Text style={styles.insightTitle}>🏆 শীর্ষ ফলন ও প্রতিরোধ সারসংক্ষেপ</Text>
                  <Text style={styles.insightLine}>
                    • সর্বোচ্চ ফলন: <Text style={{ fontWeight: "800" }}>{insights.highestYieldVariety.nameBn}</Text> (
                    {toBnNumber(insights.highestYieldVariety.yieldPotentialTonHa)} টন/হে.)
                  </Text>
                  {insights.mostDiseaseResistantVariety ? (
                    <Text style={styles.insightLine}>
                      • সর্বোচ্চ রোগ প্রতিরোধী:{" "}
                      <Text style={{ fontWeight: "800" }}>
                        {insights.mostDiseaseResistantVariety.nameBn}
                      </Text>{" "}
                      (রেটিং {toBnNumber(insights.mostDiseaseResistantVariety.diseaseResistanceScore)}/৫)
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </View>

            {varsQ.isLoading ? (
              <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 24 }} />
            ) : (
              <View style={{ gap: 10 }}>
                {varieties.map((v: any) => (
                  <View key={v.code || v._id} style={[styles.varCard, SHADOWS.card]}>
                    <View style={styles.varTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.varName}>{v.nameBn}</Text>
                        <Text style={styles.varSub}>
                          {v.cropNameBn} • উদ্ভাবন: {v.developedBy} {v.releaseYear ? `(${toBnNumber(v.releaseYear)})` : ""}
                        </Text>
                      </View>
                      <View style={styles.yieldBadge}>
                        <Text style={styles.yieldBadgeText}>{toBnNumber(v.yieldPotentialTonHa)} টন/হে.</Text>
                      </View>
                    </View>

                    <View style={styles.varMeta}>
                      <Text style={styles.varMetaText}>⏱ মেয়াদ: {toBnNumber(v.durationDays)} দিন</Text>
                      <Text style={styles.varMetaText}>
                        🛡 রোগ প্রতিরোধ: {"★".repeat(v.diseaseResistanceScore || 3)} ({toBnNumber(v.diseaseResistanceScore)}/৫)
                      </Text>
                    </View>

                    {v.resistantDiseasesBn?.length ? (
                      <Text style={styles.varResist}>
                        সহিষ্ণু রোগ: {v.resistantDiseasesBn.join(", ")}
                      </Text>
                    ) : null}
                    {v.specialNotesBn ? <Text style={styles.varNote}>{v.specialNotesBn}</Text> : null}
                  </View>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 18, fontWeight: "800", color: COLORS.text },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  segmentBtnActive: { backgroundColor: COLORS.primary },
  segmentText: { fontSize: 13.5, fontWeight: "700", color: COLORS.textSecondary },
  segmentTextActive: { color: COLORS.white },
  scrollContent: { padding: SPACING.lg, gap: 14, paddingBottom: 32 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: 6,
  },
  rowGap: { flexDirection: "row", alignItems: "center", gap: 8 },
  areaInput: {
    width: 72,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.text,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.white },
  switchRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  switchLabel: { fontSize: 13.5, fontWeight: "700", color: COLORS.text },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  resName: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  resStatus: { fontSize: 12, fontWeight: "700", color: COLORS.primary, marginTop: 2 },
  scoreCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  scoreCircleText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  gateWarn: {
    backgroundColor: COLORS.dangerSoft,
    padding: 8,
    borderRadius: RADIUS.md,
    marginTop: 8,
  },
  gateWarnText: { fontSize: 12, color: COLORS.danger, fontWeight: "600" },
  breakdownGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: SPACING.md,
  },
  barItem: { width: "48%" },
  barTop: { flexDirection: "row", justifyContent: "space-between" },
  barLabel: { fontSize: 10.5, color: COLORS.textMuted, flex: 1 },
  barScore: { fontSize: 10.5, fontWeight: "700", color: COLORS.text },
  barTrack: {
    height: 5,
    backgroundColor: COLORS.background,
    borderRadius: 3,
    marginTop: 3,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: COLORS.primaryLight, borderRadius: 3 },
  econGrid: {
    flexDirection: "row",
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  econCell: { flex: 1 },
  econLabel: { fontSize: 11, color: COLORS.textMuted },
  econVal: { fontSize: 13.5, fontWeight: "800", color: COLORS.text, marginTop: 2 },

  sortRow: { flexDirection: "row", gap: 8 },
  sortChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
  },
  sortChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  sortText: { fontSize: 11.5, fontWeight: "700", color: COLORS.textSecondary },
  sortTextActive: { color: COLORS.white },
  insightBox: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.primaryTint,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  insightTitle: { fontSize: 13, fontWeight: "800", color: COLORS.primaryDark },
  insightLine: { fontSize: 12.5, color: COLORS.textSecondary },
  varCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  varTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  varName: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  varSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  yieldBadge: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  yieldBadgeText: { fontSize: 11.5, fontWeight: "800", color: COLORS.primaryDark },
  varMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  varMetaText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  varResist: { fontSize: 12, color: COLORS.primary, fontWeight: "600", marginTop: 6 },
  varNote: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 17 },
});
