import React from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { ProvenanceBadge } from "../src/components/ProvenanceBadge";
import { useGetMarketPricesQuery, useGetYieldsQuery } from "../src/redux/features/marketYield/marketYieldApi";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";
import { toBnNumber } from "../src/utils/formatters";

export default function MarketScreen() {
  const pricesQ = useGetMarketPricesQuery();
  const yieldsQ = useGetYieldsQuery();

  const prices = pricesQ.data?.data || [];
  const yields = (yieldsQ.data?.data || []).slice(0, 20);

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>রেফারেন্স বাজার দর (DAM বেসলাইন)</Text>
        <Text style={styles.warnText}>
          গুরুত্বপূর্ণ: স্থানীয় হাটবাজারের লাইভ দরের সাথে যাচাই করুন; কোনো অনুমানমূলক দৈনিক দর তৈরি করা হয়নি।
        </Text>
        <ProvenanceBadge provenance={pricesQ.data?.provenance} />

        {pricesQ.isLoading ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 16 }} />
        ) : (
          <View style={{ marginTop: 10, gap: 8 }}>
            {prices.slice(0, 25).map((p: any, idx: number) => (
              <View key={p.slug || idx} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{p.nameBn}</Text>
                  <Text style={styles.sub}>{p.nameEn} • গড় ৳ {toBnNumber(p.midPrice)}</Text>
                </View>
                <Text style={styles.price}>
                  ৳ {toBnNumber(p.referenceMinPrice)}–{toBnNumber(p.referenceMaxPrice)} / কেজি
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>বাংলাদেশ জাতীয় ফলন (FAOSTAT ২০১৮–২০২৪)</Text>
        <Text style={styles.sub}>ভৌগোলিক স্তর: জাতীয় (NATIONAL — উপজিলা স্তর নয়)</Text>
        <ProvenanceBadge provenance={yieldsQ.data?.provenance} />

        {yieldsQ.isLoading ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 16 }} />
        ) : (
          <View style={{ marginTop: 10, gap: 6 }}>
            {yields.map((y: any, i: number) => (
              <View key={`${y.item}-${y.year}-${i}`} style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{y.item}</Text>
                  <Text style={styles.sub}>{toBnNumber(y.year)} সাল</Text>
                </View>
                <Text style={styles.yieldVal}>{toBnNumber(y.yieldTonnesPerHa)} টন/হেক্টর</Text>
              </View>
            ))}
          </View>
        )}
      </View>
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
  warnText: { fontSize: 12, color: COLORS.warning, marginTop: 4, lineHeight: 17 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  name: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  sub: { fontSize: 11.5, color: COLORS.textMuted },
  price: { fontSize: 13.5, fontWeight: "800", color: COLORS.accent },
  yieldVal: { fontSize: 13.5, fontWeight: "800", color: COLORS.primary },
});
