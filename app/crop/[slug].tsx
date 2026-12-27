import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { CropMarketProfitMobile } from "../../src/components/CropMarketProfitMobile";
import { CropRotationMobile } from "../../src/components/CropRotationMobile";
import { LocationModal } from "../../src/components/LocationModal";
import { ProvenanceBadge } from "../../src/components/ProvenanceBadge";
import { VoiceReadButton } from "../../src/components/VoiceReadButton";
import { useCheckPlantingWindowQuery, useGenerateTasksQuery, useGetCropBySlugQuery } from "../../src/redux/features/crops/cropsApi";
import { useStartCultivationMutation } from "../../src/redux/features/farms/farmsApi";
import { useCalculateFertilizerQuery } from "../../src/redux/features/soil/soilApi";
import { useToggleFavoriteMutation } from "../../src/redux/features/users/usersApi";
import { updateAuthUser } from "../../src/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../../src/theme/tokens";
import { formatBdt, formatSalinityBn, formatWaterReqBn, toBnNumber, UNIT_LABELS_BN } from "../../src/utils/formatters";

const UNITS = ["bigha", "decimal", "acre", "hectare"];

export default function CropDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const loc = useAppSelector((s) => s.location);
  const [tab, setTab] = useState<"guide" | "market" | "rotation" | "fert" | "varieties" | "diseases" | "yields">("guide");
  const [fertArea, setFertArea] = useState("1");
  const [fertUnit, setFertUnit] = useState("bigha");
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [growOpen, setGrowOpen] = useState(false);
  const [plantDateInput, setPlantDateInput] = useState(() => new Date().toISOString().slice(0, 10));
  const [cultResult, setCultResult] = useState<any>(null);

  const cropQ = useGetCropBySlugQuery(slug || "");
  const fertQ = useCalculateFertilizerQuery(
    { cropSlug: slug || "potato", area: Number(fertArea) || 1, unit: fertUnit },
    { skip: !slug },
  );
  const tasksPreviewQ = useGenerateTasksQuery(
    { cropSlug: slug || "potato", area: Number(fertArea) || 1, unit: fertUnit, plantingDate: plantDateInput },
    { skip: !slug },
  );
  const [startCultivation, { isLoading: startingCult }] = useStartCultivationMutation();
  const plantingQ = useCheckPlantingWindowQuery(
    { slug: slug || "potato", upazilaId: loc.upazilaId, lat: loc.lat, lon: loc.lon },
    { skip: !slug },
  );
  const [toggleFav] = useToggleFavoriteMutation();

  const crop = cropQ.data?.data;
  const fert = fertQ.data?.data;
  const planting = plantingQ.data?.data;
  const isFav = authUser?.favoriteCrops?.includes(slug || "");

  if (cropQ.isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>ফসলের তথ্য লোড হচ্ছে...</Text>
      </View>
    );
  }

  if (!crop) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>ফসলের তথ্য পাওয়া যায়নি।</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Stack.Screen
        options={{
          title: crop.nameBn || "ফসলের বিবরণ",
          headerRight: authUser
            ? () => (
                <Pressable
                  onPress={async () => {
                    try {
                      const res = await toggleFav(crop.slug).unwrap();
                      if (res?.user) dispatch(updateAuthUser(res.user));
                    } catch {}
                  }}
                  style={{ paddingHorizontal: 8 }}
                >
                  <Ionicons
                    name={isFav ? "heart" : "heart-outline"}
                    size={22}
                    color={isFav ? "#FDA4AF" : COLORS.white}
                  />
                </Pressable>
              )
            : undefined,
        }}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 36 }}>
        {/* Hero Image */}
        <View style={styles.heroWrap}>
          {crop.imageUrl ? (
            <Image source={{ uri: crop.imageUrl }} style={styles.heroImg} contentFit="cover" />
          ) : (
            <View style={[styles.heroImg, { backgroundColor: COLORS.primarySoft }]} />
          )}
          <View style={styles.heroOverlay} />
          <View style={styles.heroCaption}>
            <Text style={styles.catBadge}>{crop.categoryBn}</Text>
            <Text style={styles.heroTitle}>
              {crop.nameBn} ({crop.nameEn})
            </Text>
            <Text style={styles.sciName}>{crop.scientificName}</Text>
          </View>
        </View>

        {/* Quick Stats Strip */}
        <View style={styles.statsStrip}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>জীবনকাল</Text>
            <Text style={styles.statVal}>
              {toBnNumber(crop.durationDays?.min)}–{toBnNumber(crop.durationDays?.max)} দিন
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>গড় ফলন</Text>
            <Text style={styles.statVal}>
              {toBnNumber(crop.expectedYieldTonPerHa?.min)}–{toBnNumber(crop.expectedYieldTonPerHa?.max)} টন/হে.
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>বাজার দর</Text>
            <Text style={styles.statVal}>
              {toBnNumber(crop.referenceMarketPriceBdtPerKg?.min)}–{toBnNumber(crop.referenceMarketPriceBdtPerKg?.max)} ৳/কেজি
            </Text>
          </View>
        </View>

        {/* Live 5-Day Planting Safety & Location Advisor */}
        <View style={[styles.card, SHADOWS.card, { marginHorizontal: SPACING.lg, marginTop: SPACING.md }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <Text style={[styles.cardTitle, { flex: 1, marginBottom: 0 }]}>
              এখন কি {crop.nameBn} লাগানো যাবে? (৫ দিনের আবহাওয়া)
            </Text>
            <Pressable
              onPress={() => setLocModalOpen(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: COLORS.primary,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: RADIUS.pill,
              }}
            >
              <Ionicons name="location" size={14} color={COLORS.white} />
              <Text style={{ color: COLORS.white, fontSize: 11.5, fontWeight: "700" }}>
                {loc.upazilaBn} (GPS/বদলান)
              </Text>
            </Pressable>
          </View>

          {plantingQ.isLoading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 12 }} />
          ) : planting ? (
            <View style={{ marginTop: 10, gap: 8 }}>
              <View
                style={{
                  backgroundColor: planting.canPlantNowCalendar ? COLORS.primaryTint : COLORS.warningSoft,
                  padding: 10,
                  borderRadius: RADIUS.md,
                }}
              >
                <Text style={{ fontSize: 12.5, fontWeight: "800", color: COLORS.text }}>
                  ১. সময় যাচাই ({planting.currentMonthBn} • {planting.activeSeasonBn}):
                </Text>
                <Text style={{ fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 }}>
                  {planting.calendarMessageBn}
                </Text>
              </View>

              <View
                style={{
                  backgroundColor:
                    planting.verdict === "SAFE"
                      ? COLORS.primaryTint
                      : planting.verdict === "CAUTION"
                        ? COLORS.warningSoft
                        : COLORS.dangerSoft,
                  padding: 10,
                  borderRadius: RADIUS.md,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "800", color: COLORS.text }}>
                  ২. {planting.verdictTitleBn}
                </Text>
                <Text style={{ fontSize: 12.5, color: COLORS.primaryDark, fontWeight: "700", marginTop: 4 }}>
                  💡 {planting.recommendationBn}
                </Text>
                <View style={{ marginTop: 8 }}>
                  <VoiceReadButton
                    text={`${planting.calendarMessageBn} ${planting.verdictTitleBn}। ${planting.recommendationBn}`}
                    compact
                  />
                </View>
              </View>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {(planting.forecast5Days || []).map((d: any) => (
                  <View
                    key={d.date}
                    style={{
                      borderWidth: 1,
                      borderColor: d.status === "SAFE" ? COLORS.borderStrong : "#F59E0B",
                      backgroundColor: d.status === "SAFE" ? COLORS.surfaceAlt : COLORS.warningSoft,
                      borderRadius: RADIUS.md,
                      padding: 8,
                      marginRight: 8,
                      minWidth: 102,
                    }}
                  >
                    <Text style={{ fontSize: 11, fontWeight: "800", color: COLORS.text }}>{d.dateBn}</Text>
                    <Text style={{ fontSize: 11.5, fontWeight: "700", color: COLORS.primaryDark, marginTop: 2 }}>
                      {toBnNumber(Math.round(d.tempMaxC))}°/{toBnNumber(Math.round(d.tempMinC))}°C
                    </Text>
                    <Text style={{ fontSize: 10.5, color: COLORS.sky }}>
                      বৃষ্টি: {toBnNumber(d.precipitationMm)} মিমি ({toBnNumber(d.rainProbabilityPercent)}%)
                    </Text>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "800",
                        marginTop: 2,
                        color: d.status === "SAFE" ? COLORS.primary : COLORS.warning,
                      }}
                    >
                      {d.status === "SAFE" ? "✓ নিরাপদ" : "⚠ সতর্কতা"}
                    </Text>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>

        {/* Interactive Start Cultivation & Notification Reminders Card */}
        <View style={[styles.card, SHADOWS.card, { marginHorizontal: SPACING.lg, marginTop: SPACING.md, borderColor: COLORS.primaryLight }]}>
          <Text style={styles.cardTitle}>🌱 আপনি কি {crop.nameBn} ফলাতে চান?</Text>
          <Text style={styles.subMuted}>
            কবে লাগাবেন ও জমির মাপ দিলে কত দিন পর কোন সার, ওষুধ ও সেচ দিতে হবে তা ঠিক করে সময়ে সময়ে নোটিফিকেশন পাবেন।
          </Text>
          <Pressable
            onPress={() => {
              if (!growOpen && planting?.recommendedStartDate) {
                setPlantDateInput(planting.recommendedStartDate);
              }
              setGrowOpen((v) => !v);
            }}
            style={{
              backgroundColor: COLORS.primary,
              paddingVertical: 11,
              borderRadius: RADIUS.md,
              alignItems: "center",
              marginTop: 4,
            }}
          >
            <Text style={{ color: COLORS.white, fontWeight: "800", fontSize: 13.5 }}>
              {growOpen ? "ফর্ম বন্ধ করুন" : `হ্যাঁ, ${crop.nameBn} ফলাতে চাই (শুরু করুন)`}
            </Text>
          </Pressable>

          {growOpen ? (
            <View style={{ marginTop: 12, gap: 8 }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: COLORS.textSecondary }}>
                জমির পরিমাণ ও একক নির্বাচন করুন:
              </Text>
              <View style={styles.fertInputRow}>
                <TextInput
                  value={fertArea}
                  onChangeText={setFertArea}
                  keyboardType="numeric"
                  style={styles.areaInput}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {UNITS.map((u) => (
                    <Pressable
                      key={u}
                      onPress={() => setFertUnit(u)}
                      style={[styles.unitPill, fertUnit === u && styles.unitPillActive]}
                    >
                      <Text style={[styles.unitText, fertUnit === u && { color: COLORS.white }]}>
                        {UNIT_LABELS_BN[u]}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <Text style={{ fontSize: 12, fontWeight: "700", color: COLORS.textSecondary }}>
                রোপণের তারিখ (YYYY-MM-DD):
              </Text>
              <TextInput
                value={plantDateInput}
                onChangeText={setPlantDateInput}
                style={[styles.areaInput, { width: "100%" }]}
              />

              {tasksPreviewQ.data?.data?.summaryInputs ? (
                <View style={{ backgroundColor: COLORS.primaryTint, padding: 10, borderRadius: RADIUS.md, gap: 3 }}>
                  <Text style={{ fontSize: 12.5, fontWeight: "800", color: COLORS.primaryDark }}>
                    প্রয়োজনীয় মোট পরিমাণ ({toBnNumber(tasksPreviewQ.data.data.summaryInputs.area)} {tasksPreviewQ.data.data.summaryInputs.unitLabelBn}):
                  </Text>
                  <Text style={{ fontSize: 12, color: COLORS.text }}>
                    • বীজ: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.seedKg)} কেজি • গোবর: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.compostKg)} কেজি
                  </Text>
                  <Text style={{ fontSize: 12, color: COLORS.text }}>
                    • ইউরিয়া: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.ureaTotalKg)} কেজি • টিএসপি: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.tspTotalKg)} কেজি • এমওপি: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.mopTotalKg)} কেজি
                  </Text>
                  <Text style={{ fontSize: 12, color: COLORS.accent, fontWeight: "700" }}>
                    • বালাইনাশক স্প্রে পানি: {toBnNumber(tasksPreviewQ.data.data.summaryInputs.sprayWaterLiters)} লিটার
                  </Text>
                </View>
              ) : null}

              <Pressable
                onPress={async () => {
                  const res = await startCultivation({
                    upazilaId: loc.upazilaId,
                    cropSlug: crop.slug,
                    plantingDate: plantDateInput,
                    area: Number(fertArea) || 1,
                    unit: fertUnit,
                  }).unwrap();
                  setCultResult(res);
                }}
                disabled={startingCult}
                style={{
                  backgroundColor: COLORS.accent,
                  paddingVertical: 12,
                  borderRadius: RADIUS.md,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.white, fontWeight: "800", fontSize: 13.5 }}>
                  {startingCult ? "সংরক্ষণ হচ্ছে..." : "চাষ শুরু ও সময়ে-সময়ে নোটিফিকেশন চালু করুন"}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {cultResult ? (
            <View style={{ marginTop: 12, backgroundColor: COLORS.primaryTint, padding: 12, borderRadius: RADIUS.md, gap: 6 }}>
              <Text style={{ fontSize: 13.5, fontWeight: "800", color: COLORS.primaryDark }}>
                ✓ {crop.nameBn} চাষাবাদ ও {toBnNumber(cultResult.notificationsCreated)}টি নোটিফিকেশন চালু হয়েছে!
              </Text>
              {(cultResult.schedule?.tasks || []).map((t: any) => (
                <View key={t.id} style={{ backgroundColor: COLORS.white, padding: 8, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border }}>
                  <Text style={{ fontSize: 12.5, fontWeight: "800", color: COLORS.text }}>{t.titleBn}</Text>
                  <Text style={{ fontSize: 11, fontWeight: "700", color: COLORS.primary }}>{t.daysAfterLabelBn} ({t.scheduledDate})</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: "700", color: COLORS.accent, marginTop: 2 }}>{t.quantitySummaryBn}</Text>
                  <Text style={{ fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 }}>{t.instructionsBn}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        {/* Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsRow}>
          {[
            { key: "guide", label: "চাষাবাদ গাইড" },
            { key: "market", label: "বাজারদর ও লাভ" },
            { key: "rotation", label: "ফসল পর্যায়ক্রম" },
            { key: "fert", label: "সার ক্যালকুলেটর" },
            { key: "varieties", label: `জাত (${toBnNumber(crop.varieties?.length || 0)})` },
            { key: "diseases", label: `রোগবালাই (${toBnNumber(crop.diseases?.length || 0)})` },
            { key: "yields", label: "FAOSTAT ফলন" },
          ].map((t) => {
            const active = tab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key as any)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.content}>
          {tab === "guide" && (
            <>
              <View style={[styles.card, SHADOWS.card]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <Text style={[styles.cardTitle, { flex: 1, marginBottom: 0 }]}>পরিচিতি ও অনুকূল পরিবেশ</Text>
                  <VoiceReadButton
                    text={`${crop.nameBn}। ${crop.descriptionBn || ""}। উপযুক্ত মাটি: ${crop.soilRequirementsBn || ""}। জমি তৈরি: ${crop.landPreparationBn || ""}। সেচ: ${crop.irrigationGuideBn || ""}। সংগ্রহ: ${crop.harvestingGuideBn || ""}`}
                    compact
                  />
                </View>
                {crop.descriptionBn ? <Text style={styles.para}>{crop.descriptionBn}</Text> : null}
                <Text style={styles.para}>
                  • উপযুক্ত মাটির pH: {toBnNumber(crop.soilPh?.min)} – {toBnNumber(crop.soilPh?.max)}
                </Text>
                <Text style={styles.para}>
                  • তাপমাত্রা: {toBnNumber(crop.tempRangeC?.min)}° – {toBnNumber(crop.tempRangeC?.max)}° সে.
                </Text>
                <Text style={styles.para}>
                  • বীজ হার: প্রতি হেক্টরে {toBnNumber(crop.seedRateKgPerHa)} কেজি
                </Text>
                <Text style={styles.para}>
                  • পানির চাহিদা: {formatWaterReqBn(crop.waterRequirement)}
                </Text>
                <Text style={styles.para}>
                  • লবণাক্ততা সহিষ্ণুতা: {formatSalinityBn(crop.salinityTolerance)}
                </Text>
                {crop.soilRequirementsBn ? (
                  <Text style={styles.para}>• মাটি: {crop.soilRequirementsBn}</Text>
                ) : null}
                {crop.landPreparationImageUrl ? (
                  <Image
                    source={{ uri: crop.landPreparationImageUrl }}
                    style={{ width: "100%", height: 165, borderRadius: 12, marginTop: 10, marginBottom: 4 }}
                    contentFit="cover"
                  />
                ) : null}
                {crop.landPreparationBn ? (
                  <Text style={styles.para}>• জমি তৈরি: {crop.landPreparationBn}</Text>
                ) : null}
                {crop.irrigationGuideBn ? (
                  <Text style={styles.para}>• সেচ ব্যবস্থাপনা: {crop.irrigationGuideBn}</Text>
                ) : null}
                {crop.harvestingGuideBn ? (
                  <Text style={styles.para}>• ফসল সংগ্রহ: {crop.harvestingGuideBn}</Text>
                ) : null}
                <ProvenanceBadge provenance={cropQ.data?.provenance} />
              </View>

              {crop.growthStages?.length ? (
                <View style={[styles.card, SHADOWS.card]}>
                  <Text style={styles.cardTitle}>ফসলের বৃদ্ধি ধাপ — কবে কেমন বড় হবে</Text>
                  {crop.growthStages.map((st: any, idx: number) => (
                    <View key={idx} style={{ marginTop: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, overflow: "hidden", backgroundColor: COLORS.surfaceAlt }}>
                      {st.imageUrl ? (
                        <Image
                          source={{ uri: st.imageUrl }}
                          style={{ width: "100%", height: 150 }}
                          contentFit="cover"
                        />
                      ) : null}
                      <View style={[styles.stageRow, { borderTopWidth: 0, padding: SPACING.sm }]}>
                        <View style={styles.stageDot}>
                          <Text style={styles.stageDotText}>{toBnNumber(idx + 1)}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.stageName}>{st.nameBn}</Text>
                          <Text style={styles.stageDays}>
                            দিন {toBnNumber(st.dayStart)} – {toBnNumber(st.dayEnd)}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              ) : null}
            </>
          )}

          {tab === "fert" && (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <Text style={[styles.cardTitle, { flex: 1, marginBottom: 0 }]}>BARC FRG-2024 সার ক্যালকুলেটর</Text>
                {fert?.fertilizers?.length ? (
                  <VoiceReadButton
                    text={`${crop.nameBn}-এর ${fertArea} ${UNIT_LABELS_BN[fertUnit]} জমির সারের হিসাব: ${fert.fertilizers
                      .map((f: any) => `${f.nameBn} ${f.totalKg} কেজি (${f.timingBn})`)
                      .join("। ")}`}
                    compact
                  />
                ) : null}
              </View>
              <Text style={styles.subMuted}>আপনার জমির পরিমাণ লিখে সঠিক সারের মাপ দেখুন</Text>
              <View style={styles.fertInputRow}>
                <TextInput
                  value={fertArea}
                  onChangeText={setFertArea}
                  keyboardType="numeric"
                  style={styles.areaInput}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {UNITS.map((u) => (
                    <Pressable
                      key={u}
                      onPress={() => setFertUnit(u)}
                      style={[styles.unitPill, fertUnit === u && styles.unitPillActive]}
                    >
                      <Text style={[styles.unitText, fertUnit === u && { color: COLORS.white }]}>
                        {UNIT_LABELS_BN[u]}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {fert?.fertilizers?.map((f: any, idx: number) => (
                <View key={idx} style={styles.fertRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fertName}>{f.nameBn}</Text>
                    <Text style={styles.fertTiming}>{f.timingBn}</Text>
                  </View>
                  <Text style={styles.fertQty}>{toBnNumber(f.totalKg)} কেজি</Text>
                </View>
              ))}
            </View>
          )}

          {tab === "varieties" && (
            <View style={{ gap: 10 }}>
              {(crop.varieties || []).map((v: any, idx: number) => (
                <View key={idx} style={[styles.card, SHADOWS.card]}>
                  <Text style={styles.cardTitle}>{v.nameBn || v.name}</Text>
                  {v.developedBy ? <Text style={styles.subMuted}>উদ্ভাবক: {v.developedBy}</Text> : null}
                  {v.yieldPotentialTonHa ? (
                    <Text style={styles.para}>ফলন: {toBnNumber(v.yieldPotentialTonHa)} টন/হেক্টর</Text>
                  ) : null}
                  {v.specialNotesBn ? <Text style={styles.para}>{v.specialNotesBn}</Text> : null}
                </View>
              ))}
            </View>
          )}

          {tab === "diseases" && (
            <View style={{ gap: 10 }}>
              {(crop.diseases || []).map((d: any, idx: number) => (
                <View key={idx} style={[styles.card, SHADOWS.card]}>
                  {d.imageUrl ? (
                    <Image
                      source={{ uri: d.imageUrl }}
                      style={{ width: "100%", height: 160, borderRadius: 12, marginBottom: 8 }}
                      contentFit="cover"
                    />
                  ) : null}
                  <Text style={[styles.cardTitle, { color: COLORS.danger }]}>🦠 {d.nameBn}</Text>
                  <Text style={styles.para}>
                    <Text style={{ fontWeight: "700" }}>লক্ষণ:</Text> {d.symptomsBn}
                  </Text>
                  <Text style={[styles.para, { color: COLORS.primaryDark }]}>
                    <Text style={{ fontWeight: "700" }}>সমন্বিত দমন (IPM):</Text> {d.ipmBn}
                  </Text>
                  <View style={{ marginTop: 8 }}>
                    <VoiceReadButton
                      text={`${crop.nameBn}-এর ${d.nameBn}। লক্ষণ: ${d.symptomsBn}। সমন্বিত দমন বা সমাধান: ${d.ipmBn}`}
                      compact
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {tab === "market" && (
            <CropMarketProfitMobile cropSlug={crop.slug} cropNameBn={crop.nameBn} />
          )}

          {tab === "rotation" && (
            <CropRotationMobile cropSlug={crop.slug} cropNameBn={crop.nameBn} />
          )}

          {tab === "yields" && (
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>বাংলাদেশ জাতীয় উৎপাদন রেকর্ড (FAOSTAT)</Text>
              <Text style={styles.subMuted}>
                গুরুত্বপূর্ণ: এটি জাতীয় পর্যায়ের সরকারি পরিসংখ্যান, উপজিলা পর্যায়ের তথ্য নয়।
              </Text>
              {(crop.historicalYields || []).length === 0 ? (
                <Text style={styles.para}>এই ফসলের FAOSTAT রেকর্ড পাওয়া যায়নি।</Text>
              ) : (
                crop.historicalYields.map((y: any) => (
                  <View key={y.year} style={styles.fertRow}>
                    <Text style={styles.fertName}>{toBnNumber(y.year)} সাল</Text>
                    <Text style={styles.fertQty}>{toBnNumber(y.yieldTonnesPerHa)} টন/হেক্টর</Text>
                  </View>
                ))
              )}
              {crop.estimatedCostBdtPerHa ? (
                <Text style={[styles.para, { marginTop: 10 }]}>
                  হেক্টর প্রতি আনুমানিক খরচ: {formatBdt(crop.estimatedCostBdtPerHa)}
                </Text>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>
      <LocationModal visible={locModalOpen} onClose={() => setLocModalOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
  loadingText: { fontSize: 14, color: COLORS.textMuted },
  heroWrap: { height: 220, position: "relative" },
  heroImg: { width: "100%", height: "100%" },
  heroOverlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(6, 78, 59, 0.45)" },
  heroCaption: { position: "absolute", left: 16, right: 16, bottom: 16 },
  catBadge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.accentBright,
    color: COLORS.primaryDark,
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    overflow: "hidden",
    marginBottom: 6,
  },
  heroTitle: { color: COLORS.white, fontSize: 22, fontWeight: "800" },
  sciName: { color: COLORS.primarySoft, fontSize: 12.5, fontStyle: "italic", marginTop: 2 },
  statsStrip: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    marginTop: -18,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  statBox: { flex: 1, alignItems: "center" },
  statLabel: { fontSize: 11, color: COLORS.textMuted },
  statVal: { fontSize: 13, fontWeight: "800", color: COLORS.primaryDark, marginTop: 2 },
  tabsRow: { flexDirection: "row", paddingHorizontal: SPACING.lg, marginTop: SPACING.md },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  tabPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white },
  content: { padding: SPACING.lg, gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text, marginBottom: 6 },
  subMuted: { fontSize: 12, color: COLORS.textMuted, marginBottom: 8 },
  para: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 21, marginTop: 4 },
  stageRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  stageDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  stageDotText: { fontSize: 12, fontWeight: "800", color: COLORS.primary },
  stageName: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  stageDays: { fontSize: 11.5, color: COLORS.textMuted },
  fertInputRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  areaInput: {
    width: 68,
    height: 40,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    fontSize: 15,
    fontWeight: "700",
  },
  unitPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  unitPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  unitText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  fertRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  fertName: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  fertTiming: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  fertQty: { fontSize: 14.5, fontWeight: "800", color: COLORS.primary },
});
