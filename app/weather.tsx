import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { ProvenanceBadge } from "../src/components/ProvenanceBadge";
import { VoiceReadButton } from "../src/components/VoiceReadButton";
import { useGetCropsQuery } from "../src/redux/features/crops/cropsApi";
import { useGetIrrigationRecommendationQuery } from "../src/redux/features/notifications/notificationsApi";
import { useGetWeatherQuery } from "../src/redux/features/weather/weatherApi";
import { useAppSelector } from "../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";
import { toBnNumber, weatherCodeLabelBn } from "../src/utils/formatters";

export default function WeatherScreen() {
  const loc = useAppSelector((s) => s.location);
  const [cropSlug, setCropSlug] = useState("potato");
  const [area, setArea] = useState("1");

  const weatherQ = useGetWeatherQuery({ upazilaId: loc.upazilaId, lat: loc.lat, lon: loc.lon });
  const cropsQ = useGetCropsQuery();
  const irrQ = useGetIrrigationRecommendationQuery({
    upazilaId: loc.upazilaId,
    cropSlug,
    area: Number(area) || 1,
    unit: "bigha",
  });

  const w = weatherQ.data?.data;
  const irr = irrQ.data?.data;
  const crops = (cropsQ.data?.data || []).slice(0, 15);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {weatherQ.isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : w ? (
        <>
          {/* Farmer-Friendly Current Weather Hero */}
          <View style={[styles.heroCard, SHADOWS.elevated]}>
            <Text style={styles.heroLoc}>
              {loc.upazilaBn}, {loc.districtBn} • আজকের আবহাওয়া
            </Text>
            <View style={styles.heroMainRow}>
              <Text style={styles.heroTemp}>
                {toBnNumber(Math.round(w.current?.temperatureC ?? 0))}°C
              </Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroCond}>
                  {w.farmerTodayGuide?.conditionBn || "স্বাভাবিক আবহাওয়া"}
                </Text>
                <Text style={styles.heroSub}>
                  অনুভূত {toBnNumber(Math.round(w.current?.apparentTemperatureC ?? w.current?.temperatureC ?? 0))}°C • বৃষ্টির সম্ভাবনা{" "}
                  {toBnNumber(w.forecastDaily?.[0]?.rainProbabilityPercent ?? 0)}%
                </Text>
              </View>
            </View>
            <View style={styles.heroStatsRow}>
              <View style={styles.heroStatBox}>
                <Text style={styles.heroStatLabel}>আর্দ্রতা</Text>
                <Text style={styles.heroStatVal}>{toBnNumber(w.current?.humidityPercent ?? 0)}%</Text>
              </View>
              <View style={styles.heroStatBox}>
                <Text style={styles.heroStatLabel}>বাতাস</Text>
                <Text style={styles.heroStatVal}>{toBnNumber(Math.round(w.current?.windSpeedKmh ?? 0))} কিমি/ঘ</Text>
              </View>
              <View style={styles.heroStatBox}>
                <Text style={styles.heroStatLabel}>মাটির আর্দ্রতা</Text>
                <Text style={styles.heroStatVal}>
                  {w.current?.soilMoisture0to7cm != null
                    ? `${toBnNumber((w.current.soilMoisture0to7cm * 100).toFixed(0))}%`
                    : "—"}
                </Text>
              </View>
            </View>
            {w.farmerTodayGuide?.summaryTipBn ? (
              <View style={{ gap: 8 }}>
                <Text style={styles.heroTip}>{w.farmerTodayGuide.summaryTipBn}</Text>
                <VoiceReadButton
                  text={`${loc.upazilaBn}। আজকের তাপমাত্রা ${Math.round(w.current?.temperatureC ?? 0)} ডিগ্রি, ${w.farmerTodayGuide?.conditionBn || ""}। ${w.farmerTodayGuide.summaryTipBn}। স্প্রে: ${w.farmerTodayGuide.canSpray?.labelBn}। সেচ: ${w.farmerTodayGuide.canIrrigate?.labelBn}। ফসল কাটা: ${w.farmerTodayGuide.canHarvest?.labelBn}।`}
                  label="আজকের পরামর্শ শুনুন 🔊"
                  compact
                />
              </View>
            ) : null}
          </View>

          {/* Today Field Action Guide */}
          {w.farmerTodayGuide ? (
            <View style={styles.actionRow}>
              {[
                { title: "স্প্রে", item: w.farmerTodayGuide.canSpray },
                { title: "সেচ", item: w.farmerTodayGuide.canIrrigate },
                { title: "ফসল কাটা", item: w.farmerTodayGuide.canHarvest },
              ].map(({ title, item }) => {
                const bg =
                  item.status === "GOOD"
                    ? COLORS.successSoft
                    : item.status === "WAIT"
                      ? COLORS.dangerSoft
                      : COLORS.warningSoft;
                const color =
                  item.status === "GOOD"
                    ? COLORS.primaryDark
                    : item.status === "WAIT"
                      ? COLORS.danger
                      : COLORS.warning;
                return (
                  <View key={title} style={[styles.actionCard, { backgroundColor: bg }]}>
                    <Text style={[styles.actionTitle, { color }]}>{title}</Text>
                    <Text style={[styles.actionStatus, { color }]}>{item.labelBn}</Text>
                  </View>
                );
              })}
            </View>
          ) : null}

          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>
              {loc.upazilaBn}, {loc.districtBn} — ১০ দিনের পূর্বাভাস
            </Text>
            <ProvenanceBadge provenance={weatherQ.data?.provenance} />
            <View style={{ marginTop: 10, gap: 8 }}>
              {(w.forecastDaily || []).map((day: any) => {
                const wl = weatherCodeLabelBn(day.weatherCode);
                return (
                  <View key={day.date} style={styles.dayRow}>
                    <Text style={styles.dayDate}>{day.date}</Text>
                    <View style={styles.dayCond}>
                      <Ionicons name={wl.icon as any} size={16} color={COLORS.accent} />
                      <Text style={styles.dayLabel}>{wl.label}</Text>
                    </View>
                    <Text style={styles.dayRain}>
                      💧{toBnNumber(day.rainProbabilityPercent ?? 0)}%
                    </Text>
                    <Text style={styles.dayTemp}>
                      {toBnNumber(Math.round(day.tempMaxC))}° / {toBnNumber(Math.round(day.tempMinC))}°
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Irrigation & Water Advisor */}
          <View style={[styles.card, SHADOWS.card]}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <Text style={[styles.cardTitle, { flex: 1 }]}>💧 স্মার্ট সেচ ও পানি ব্যবস্থাপনা পরামর্শ</Text>
              {irr ? (
                <VoiceReadButton
                  text={`${irr.cropNameBn} সেচ পরামর্শ: ${irr.urgencyBn}। ${irr.recommendationBn} পদ্ধতি: ${irr.methodBn}। ${irr.drainagePrecautionBn}`}
                  compact
                />
              ) : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 8 }}>
              {crops.map((c: any) => (
                <Pressable
                  key={c.slug}
                  onPress={() => setCropSlug(c.slug)}
                  style={[styles.pill, cropSlug === c.slug && styles.pillActive]}
                >
                  <Text style={[styles.pillText, cropSlug === c.slug && styles.pillTextActive]}>
                    {c.nameBn}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <View style={styles.areaRow}>
              <Text style={styles.areaLabel}>জমির পরিমাণ (বিঘা):</Text>
              <TextInput
                value={area}
                onChangeText={setArea}
                keyboardType="numeric"
                style={styles.areaInput}
              />
            </View>
            {irr ? (
              <View
                style={[
                  styles.irrBox,
                  { backgroundColor: irr.irrigationNeededNow ? COLORS.warningSoft : COLORS.primaryTint },
                ]}
              >
                <Text style={styles.irrUrgency}>{irr.urgencyBn}</Text>
                <Text style={styles.irrBody}>{irr.recommendationBn}</Text>
                <Text style={styles.irrMeta}>
                  • পানির গভীরতা: {toBnNumber(irr.recommendedDepthMm)} মিমি (~{toBnNumber(irr.estimatedLiters)} লিটার)
                </Text>
                <Text style={styles.irrMeta}>• পদ্ধতি: {irr.methodBn}</Text>
                <Text style={styles.irrMeta}>• নিষ্কাশন: {irr.drainagePrecautionBn}</Text>
                <Text style={[styles.irrMeta, { fontWeight: "800" }]}>
                  • পরবর্তী যাচাই তারিখ: {irr.nextReviewDate}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Advisories */}
          {(w.advisories || []).length > 0 ? (
            <View style={[styles.card, SHADOWS.card]}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <Text style={[styles.cardTitle, { flex: 1 }]}>⚠ কৃষি আবহাওয়া সতর্কতা</Text>
                <VoiceReadButton
                  text={w.advisories
                    .map((a: any) => `${a.titleBn}। ${a.reasonBn} করণীয়: ${a.recommendedActionBn}`)
                    .join(" ")}
                  compact
                />
              </View>
              {w.advisories.map((adv: any, i: number) => (
                <View key={i} style={styles.advBox}>
                  <Text style={styles.advTitle}>{adv.titleBn}</Text>
                  <Text style={styles.advDesc}>{adv.reasonBn}</Text>
                  <Text style={styles.advAction}>করণীয়: {adv.recommendedActionBn}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Historical Reanalysis */}
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>বিগত ১০ দিনের আবহাওয়া (ERA5 Reanalysis)</Text>
            <View style={{ marginTop: 8, gap: 6 }}>
              {(w.historicalDaily || []).map((row: any) => (
                <View key={row.date} style={styles.dayRow}>
                  <Text style={styles.dayDate}>{row.date}</Text>
                  <Text style={styles.dayRain}>বৃষ্টি: {toBnNumber(row.precipitationMm)} মিমি</Text>
                  <Text style={styles.dayTemp}>
                    {toBnNumber(row.tempMaxC)}° / {toBnNumber(row.tempMinC)}°
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: 14, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  dayDate: { fontSize: 12, fontWeight: "700", color: COLORS.text, width: 84 },
  dayCond: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1 },
  dayLabel: { fontSize: 12, color: COLORS.textSecondary },
  dayRain: { fontSize: 12, color: COLORS.sky, fontWeight: "700", marginRight: 8 },
  dayTemp: { fontSize: 13, fontWeight: "800", color: COLORS.primaryDark },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.white },
  areaRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 6 },
  areaLabel: { fontSize: 13, fontWeight: "700", color: COLORS.textSecondary },
  areaInput: {
    width: 72,
    height: 38,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingHorizontal: 10,
    fontSize: 14,
    fontWeight: "700",
    backgroundColor: COLORS.background,
  },
  irrBox: { borderRadius: RADIUS.lg, padding: SPACING.md, marginTop: 8, gap: 4 },
  irrUrgency: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  irrBody: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  irrMeta: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 17 },
  advBox: {
    marginTop: 8,
    backgroundColor: COLORS.dangerSoft,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 3,
  },
  advTitle: { fontSize: 13.5, fontWeight: "800", color: COLORS.danger },
  advDesc: { fontSize: 12.5, color: COLORS.text },
  advAction: { fontSize: 12.5, fontWeight: "700", color: COLORS.primaryDark },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xxl,
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  heroLoc: { fontSize: 12, fontWeight: "700", color: "#D1FAE5" },
  heroMainRow: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  heroTemp: { fontSize: 44, fontWeight: "900", color: COLORS.white },
  heroCond: { fontSize: 18, fontWeight: "800", color: COLORS.white },
  heroSub: { fontSize: 12, color: "#ECFDF5", marginTop: 2 },
  heroStatsRow: { flexDirection: "row", gap: SPACING.xs, marginTop: 4 },
  heroStatBox: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: RADIUS.md,
    paddingVertical: 8,
    alignItems: "center",
  },
  heroStatLabel: { fontSize: 11, color: "#D1FAE5" },
  heroStatVal: { fontSize: 13, fontWeight: "800", color: COLORS.white, marginTop: 2 },
  heroTip: {
    fontSize: 12.5,
    fontWeight: "700",
    color: COLORS.white,
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    lineHeight: 18,
  },
  actionRow: { flexDirection: "row", gap: SPACING.xs },
  actionCard: {
    flex: 1,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    gap: 2,
  },
  actionTitle: { fontSize: 11, fontWeight: "800" },
  actionStatus: { fontSize: 12, fontWeight: "700", lineHeight: 16 },
});
