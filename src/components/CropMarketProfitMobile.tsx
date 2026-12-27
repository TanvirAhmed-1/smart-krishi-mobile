import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  useGetCropPriceInsightsQuery,
  useSubmitFarmerPriceReportMutation,
} from "../redux/features/marketYield/marketYieldApi";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../theme/tokens";
import { formatBdt, toBnNumber, UNIT_LABELS_BN } from "../utils/formatters";

const LAND_UNITS: { key: "bigha" | "decimal" | "acre" | "hectare"; ha: number }[] = [
  { key: "bigha", ha: 0.133546 },
  { key: "decimal", ha: 0.00404686 },
  { key: "acre", ha: 0.404686 },
  { key: "hectare", ha: 1 },
];

interface CropMarketProfitMobileProps {
  cropSlug: string;
  cropNameBn: string;
}

export function CropMarketProfitMobile({ cropSlug, cropNameBn }: CropMarketProfitMobileProps) {
  const { data: env, isLoading, isError } = useGetCropPriceInsightsQuery(cropSlug);
  const [submitReport, { isLoading: submitting }] = useSubmitFarmerPriceReportMutation();

  const [priceUnit, setPriceUnit] = useState<"maund" | "kg">("maund");
  const [areaStr, setAreaStr] = useState("1");
  const [landUnit, setLandUnit] = useState<"bigha" | "decimal" | "acre" | "hectare">("bigha");
  const [customCostStr, setCustomCostStr] = useState("");
  const [customPriceStr, setCustomPriceStr] = useState("");

  const [reportOpen, setReportOpen] = useState(false);
  const [districtBn, setDistrictBn] = useState("");
  const [marketName, setMarketName] = useState("");
  const [reportPrice, setReportPrice] = useState("");
  const [reportMsg, setReportMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (isLoading) {
    return (
      <View style={[styles.card, SHADOWS.card, { alignItems: "center", paddingVertical: 28 }]}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={styles.mutedText}>বাজারদর ও লাভের হিসাব লোড হচ্ছে...</Text>
      </View>
    );
  }

  const insights = env?.data;
  if (isError || !insights) {
    return (
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={{ color: COLORS.danger, fontWeight: "700", textAlign: "center" }}>
          বাজারদরের তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ যাচাই করুন।
        </Text>
      </View>
    );
  }

  const mult = priceUnit === "maund" ? 40 : 1;
  const unitShort = priceUnit === "maund" ? "মণ" : "কেজি";
  const forecast = insights.forecast;
  const history: any[] = insights.priceHistory || [];
  const maxBarPrice = Math.max(
    1,
    ...history.map((r) => Number(r.maxPriceBdtPerKg) * mult),
  );

  const areaNum = Math.max(0.1, Number(areaStr) || 1);
  const unitObj = LAND_UNITS.find((u) => u.key === landUnit) || LAND_UNITS[0];
  const hectares = areaNum * unitObj.ha;

  const defaultTotalCost = Math.round((insights.costTemplate?.totalBdtPerHa || 60000) * hectares);
  const totalCostBdt =
    customCostStr.trim() !== "" && Number(customCostStr) > 0
      ? Math.round(Number(customCostStr))
      : defaultTotalCost;

  const yieldKg = Math.round((insights.defaultYieldTonPerHa || 3) * 1000 * hectares);
  const expectedPriceKg =
    customPriceStr.trim() !== "" && Number(customPriceStr) > 0
      ? Number(customPriceStr) / mult
      : forecast.expectedPriceBdtPerKg || 0;
  const lowPriceKg = forecast.lowPriceBdtPerKg || expectedPriceKg * 0.85;
  const highPriceKg = forecast.highPriceBdtPerKg || expectedPriceKg * 1.15;

  const breakEvenKg = yieldKg > 0 ? totalCostBdt / yieldKg : 0;
  const lowProfit = Math.round(yieldKg * 0.9 * lowPriceKg - totalCostBdt);
  const expectedProfit = Math.round(yieldKg * expectedPriceKg - totalCostBdt);
  const highProfit = Math.round(yieldKg * 1.08 * highPriceKg - totalCostBdt);
  const roiPct = totalCostBdt > 0 ? ((expectedProfit / totalCostBdt) * 100).toFixed(1) : "0";

  const verdict =
    lowProfit > 0 && Number(roiPct) >= 20
      ? {
          bg: COLORS.successSoft,
          color: COLORS.primaryDark,
          icon: "checkmark-circle" as const,
          title: "আপনার জন্য লাভজনক — কম ঝুঁকি",
          desc: `কম দাম থাকলেও আনুমানিক লাভ ${formatBdt(lowProfit)}`,
        }
      : expectedProfit > 0
        ? {
            bg: COLORS.warningSoft,
            color: COLORS.warning,
            icon: "alert-circle" as const,
            title: "লাভ হতে পারে — মাঝারি ঝুঁকি",
            desc: `লস এড়াতে অন্তত ${formatBdt(Math.round(breakEvenKg * mult))}/${unitShort} বিক্রি করুন`,
          }
        : {
            bg: COLORS.dangerSoft,
            color: COLORS.danger,
            icon: "trending-down" as const,
            title: "সতর্ক থাকুন — লসের ঝুঁকি বেশি",
            desc: "খরচ কমান বা বিক্রয়মূল্য যাচাই করে সিদ্ধান্ত নিন।",
          };

  const handleSubmitReport = async () => {
    setReportMsg(null);
    const num = Number(reportPrice);
    if (!districtBn.trim() || !num || num <= 0) {
      setReportMsg({ ok: false, text: "জেলা ও সঠিক বিক্রয়মূল্য লিখুন।" });
      return;
    }
    try {
      const priceBdtPerKg = priceUnit === "maund" ? num / 40 : num;
      const res = await submitReport({
        slug: cropSlug,
        body: {
          districtBn: districtBn.trim(),
          marketName: marketName.trim() || "স্থানীয় বাজার",
          priceBdtPerKg: Number(priceBdtPerKg.toFixed(2)),
        },
      }).unwrap();
      setReportMsg({ ok: true, text: res?.messageBn || "ধন্যবাদ! অ্যাডমিন যাচাইয়ের পর যুক্ত হবে।" });
      setDistrictBn("");
      setMarketName("");
      setReportPrice("");
    } catch {
      setReportMsg({ ok: false, text: "তথ্য পাঠানো যায়নি। আবার চেষ্টা করুন।" });
    }
  };

  return (
    <View style={{ gap: SPACING.md }}>
      {/* Unit Switch */}
      <View style={styles.switchRow}>
        <Pressable
          onPress={() => {
            setPriceUnit("maund");
            setCustomPriceStr("");
          }}
          style={[styles.switchPill, priceUnit === "maund" && styles.switchPillActive]}
        >
          <Text style={[styles.switchText, priceUnit === "maund" && styles.switchTextActive]}>
            প্রতি মণ (৪০ কেজি)
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setPriceUnit("kg");
            setCustomPriceStr("");
          }}
          style={[styles.switchPill, priceUnit === "kg" && styles.switchPillActive]}
        >
          <Text style={[styles.switchText, priceUnit === "kg" && styles.switchTextActive]}>
            প্রতি কেজি
          </Text>
        </Pressable>
      </View>

      {/* One-Glance Farmer Verdict */}
      <View style={[styles.verdictCard, { backgroundColor: verdict.bg }]}>
        <Ionicons name={verdict.icon} size={24} color={verdict.color} />
        <View style={{ flex: 1 }}>
          <Text style={[styles.verdictTitle, { color: verdict.color }]}>{verdict.title}</Text>
          <Text style={styles.verdictDesc}>{verdict.desc}</Text>
          <Text style={styles.confidenceChip}>নির্ভরযোগ্যতা: {forecast.confidenceLabelBn}</Text>
        </View>
      </View>

      {/* Forecast Probability Cards */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>
          {cropNameBn} — সম্ভাব্য বাজারদর (প্রতি {unitShort})
        </Text>
        <Text style={styles.mutedText}>{forecast.basisNoteBn}</Text>
        <View style={styles.tripleRow}>
          <View style={[styles.miniBox, { backgroundColor: COLORS.warningSoft }]}>
            <Text style={[styles.miniLabel, { color: COLORS.warning }]}>কম বাজার</Text>
            <Text style={styles.miniValue}>{formatBdt(Math.round(lowPriceKg * mult))}</Text>
          </View>
          <View style={[styles.miniBox, { backgroundColor: COLORS.successSoft, borderWidth: 1.5, borderColor: COLORS.primary }]}>
            <Text style={[styles.miniLabel, { color: COLORS.primaryDark }]}>সম্ভাব্য গড়</Text>
            <Text style={[styles.miniValue, { color: COLORS.primaryDark }]}>
              {formatBdt(Math.round((forecast.expectedPriceBdtPerKg || 0) * mult))}
            </Text>
          </View>
          <View style={[styles.miniBox, { backgroundColor: COLORS.skySoft }]}>
            <Text style={[styles.miniLabel, { color: COLORS.sky }]}>ভালো বাজার</Text>
            <Text style={styles.miniValue}>{formatBdt(Math.round(highPriceKg * mult))}</Text>
          </View>
        </View>
      </View>

      {/* 3-Year Price History Bars */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>গত ৩ বছরের বিক্রয়মূল্য ({unitShort})</Text>
        {insights.usingBaselineReference && (
          <Text style={styles.baselineNotice}>
            * রেফারেন্স বেসলাইন প্রদর্শিত হচ্ছে — DAM অফিসিয়াল ডেটা আপডেট হলে স্বয়ংক্রিয়ভাবে ভেরিফায়েড দেখাবে।
          </Text>
        )}
        <View style={{ gap: SPACING.sm, marginTop: SPACING.sm }}>
          {history.map((row) => {
            const avg = Math.round(Number(row.avgPriceBdtPerKg) * mult);
            const pct = Math.min(100, Math.round((avg / maxBarPrice) * 100));
            return (
              <View key={row._id || row.year} style={styles.barItem}>
                <View style={styles.barHeader}>
                  <Text style={styles.barYear}>
                    {toBnNumber(row.year)} ({row.season})
                  </Text>
                  <Text style={styles.barPrice}>
                    গড় {formatBdt(avg)} / {unitShort}
                  </Text>
                </View>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.barSub}>
                  সর্বনিম্ন {formatBdt(Math.round(row.minPriceBdtPerKg * mult))} • সর্বোচ্চ{" "}
                  {formatBdt(Math.round(row.maxPriceBdtPerKg * mult))}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Interactive Profit Calculator */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>খরচ ও লাভ ক্যালকুলেটর</Text>

        <View style={styles.inputRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>জমির পরিমাণ</Text>
            <TextInput
              keyboardType="decimal-pad"
              value={areaStr}
              onChangeText={setAreaStr}
              style={styles.input}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>নিজের খরচ (ঐচ্ছিক)</Text>
            <TextInput
              keyboardType="numeric"
              placeholder={`${defaultTotalCost}`}
              value={customCostStr}
              onChangeText={setCustomCostStr}
              style={styles.input}
            />
          </View>
        </View>

        <View style={styles.unitChips}>
          {LAND_UNITS.map((u) => (
            <Pressable
              key={u.key}
              onPress={() => setLandUnit(u.key)}
              style={[styles.unitChip, landUnit === u.key && styles.unitChipActive]}
            >
              <Text style={[styles.unitChipText, landUnit === u.key && styles.unitChipTextActive]}>
                {UNIT_LABELS_BN[u.key] || u.key}
              </Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.kpiBox}>
          <Text style={styles.kpiRowText}>
            মোট খরচ: <Text style={styles.kpiBold}>{formatBdt(totalCostBdt)}</Text>
          </Text>
          <Text style={styles.kpiRowText}>
            সম্ভাব্য ফলন:{" "}
            <Text style={styles.kpiBold}>{toBnNumber(Number((yieldKg / 40).toFixed(1)))} মণ</Text>
          </Text>
          <Text style={[styles.kpiRowText, { color: COLORS.warning }]}>
            ব্রেক-ইভেন দাম:{" "}
            <Text style={styles.kpiBold}>
              {formatBdt(Math.round(breakEvenKg * mult))} / {unitShort}
            </Text>
          </Text>
        </View>

        <View style={styles.tripleRow}>
          <View style={[styles.miniBox, { backgroundColor: COLORS.warningSoft }]}>
            <Text style={styles.miniLabel}>কম দামে</Text>
            <Text style={[styles.miniValue, { color: lowProfit >= 0 ? COLORS.primaryDark : COLORS.danger }]}>
              {lowProfit >= 0 ? "+" : "-"}
              {formatBdt(Math.abs(lowProfit))}
            </Text>
          </View>
          <View style={[styles.miniBox, { backgroundColor: COLORS.successSoft }]}>
            <Text style={styles.miniLabel}>গড় লাভ (ROI {toBnNumber(roiPct)}%)</Text>
            <Text style={[styles.miniValue, { color: expectedProfit >= 0 ? COLORS.primaryDark : COLORS.danger }]}>
              {expectedProfit >= 0 ? "+" : "-"}
              {formatBdt(Math.abs(expectedProfit))}
            </Text>
          </View>
          <View style={[styles.miniBox, { backgroundColor: COLORS.skySoft }]}>
            <Text style={styles.miniLabel}>ভালো দামে</Text>
            <Text style={[styles.miniValue, { color: highProfit >= 0 ? COLORS.primaryDark : COLORS.danger }]}>
              {highProfit >= 0 ? "+" : "-"}
              {formatBdt(Math.abs(highProfit))}
            </Text>
          </View>
        </View>
      </View>

      {/* Farmer Price Report */}
      <View style={[styles.card, SHADOWS.card]}>
        <Pressable
          onPress={() => setReportOpen((v) => !v)}
          style={styles.reportToggle}
        >
          <Text style={styles.cardTitle}>বিক্রয়মূল্য জানান (অন্য কৃষকের সহায়তায়)</Text>
          <Ionicons
            name={reportOpen ? "chevron-up" : "chevron-down"}
            size={20}
            color={COLORS.primary}
          />
        </Pressable>

        {reportOpen && (
          <View style={{ gap: SPACING.sm, marginTop: SPACING.sm }}>
            <TextInput
              placeholder="জেলার নাম (যেমন: বগুড়া) *"
              value={districtBn}
              onChangeText={setDistrictBn}
              style={styles.input}
            />
            <TextInput
              placeholder="হাট/বাজারের নাম"
              value={marketName}
              onChangeText={setMarketName}
              style={styles.input}
            />
            <TextInput
              keyboardType="decimal-pad"
              placeholder={`বিক্রয়মূল্য (টাকা/${unitShort}) *`}
              value={reportPrice}
              onChangeText={setReportPrice}
              style={styles.input}
            />
            <Pressable
              onPress={handleSubmitReport}
              disabled={submitting}
              style={styles.submitBtn}
            >
              <Text style={styles.submitBtnText}>
                {submitting ? "জমা হচ্ছে..." : "যাচাইয়ের জন্য পাঠান"}
              </Text>
            </Pressable>
            {reportMsg && (
              <Text style={{ color: reportMsg.ok ? COLORS.success : COLORS.danger, fontSize: 13, fontWeight: "600" }}>
                {reportMsg.text}
              </Text>
            )}
          </View>
        )}
      </View>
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
    gap: SPACING.xs,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },
  mutedText: {
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 18,
  },
  switchRow: {
    flexDirection: "row",
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    gap: 4,
  },
  switchPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    alignItems: "center",
  },
  switchPillActive: {
    backgroundColor: COLORS.primary,
  },
  switchText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  switchTextActive: {
    color: COLORS.white,
  },
  verdictCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
  },
  verdictTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  verdictDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  confidenceChip: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textMuted,
    marginTop: 4,
  },
  tripleRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  miniBox: {
    flex: 1,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    alignItems: "center",
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  miniValue: {
    fontSize: 14,
    fontWeight: "900",
    color: COLORS.text,
    marginTop: 4,
  },
  baselineNotice: {
    fontSize: 11,
    color: COLORS.warning,
    backgroundColor: COLORS.warningSoft,
    padding: SPACING.xs,
    borderRadius: RADIUS.sm,
  },
  barItem: {
    gap: 3,
  },
  barHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  barYear: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.text,
  },
  barPrice: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.primaryDark,
  },
  barTrack: {
    height: 10,
    backgroundColor: COLORS.primaryTint,
    borderRadius: RADIUS.pill,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
  },
  barSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  inputRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.white,
  },
  unitChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  unitChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  unitChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  unitChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
  },
  unitChipTextActive: {
    color: COLORS.white,
  },
  kpiBox: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    gap: 4,
  },
  kpiRowText: {
    fontSize: 13,
    color: COLORS.text,
  },
  kpiBold: {
    fontWeight: "900",
  },
  reportToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: "center",
  },
  submitBtnText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 14,
  },
});
