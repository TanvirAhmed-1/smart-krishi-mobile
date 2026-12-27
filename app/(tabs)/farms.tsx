import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useGetCropsQuery } from "../../src/redux/features/crops/cropsApi";
import {
  useAddFarmCropMutation,
  useAddFarmExpenseMutation,
  useAddFarmHarvestMutation,
  useCreateFarmMutation,
  useDeleteFarmExpenseMutation,
  useDeleteFarmHarvestMutation,
  useDeleteFarmMutation,
  useGetFarmCropsQuery,
  useGetFarmExpensesQuery,
  useGetFarmHarvestsQuery,
  useGetFarmsQuery,
  useGetSavedTasksQuery,
  useUpdateTaskStatusMutation,
} from "../../src/redux/features/farms/farmsApi";
import { useCalculateProfitMutation } from "../../src/redux/features/marketYield/marketYieldApi";
import { useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../../src/theme/tokens";
import { formatBdt, toBnNumber, UNIT_LABELS_BN } from "../../src/utils/formatters";

const EXPENSE_CATEGORIES = [
  { key: "Seed", label: "বীজ" },
  { key: "Fertilizer", label: "সার" },
  { key: "Pesticide", label: "বালাইনাশক" },
  { key: "Irrigation", label: "সেচ" },
  { key: "Labor", label: "শ্রমিক" },
  { key: "LandPrep", label: "জমি তৈরি" },
  { key: "Other", label: "অন্যান্য" },
];

export default function FarmsScreen() {
  const loc = useAppSelector((s) => s.location);
  const [section, setSection] = useState<"farms" | "tasks" | "expenses" | "harvests" | "profit">("farms");

  // Forms state
  const [farmName, setFarmName] = useState("");
  const [farmArea, setFarmArea] = useState("1");
  const [selectedCropSlug, setSelectedCropSlug] = useState("potato");
  const [expAmount, setExpAmount] = useState("");
  const [expCat, setExpCat] = useState("Fertilizer");
  const [expNote, setExpNote] = useState("");
  const [harvKg, setHarvKg] = useState("");
  const [harvPrice, setHarvPrice] = useState("");
  const [harvMarket, setHarvMarket] = useState("");
  const [profitArea, setProfitArea] = useState("1");

  const farmsQ = useGetFarmsQuery();
  const farmCropsQ = useGetFarmCropsQuery();
  const tasksQ = useGetSavedTasksQuery();
  const expensesQ = useGetFarmExpensesQuery();
  const harvestsQ = useGetFarmHarvestsQuery();
  const cropsQ = useGetCropsQuery();

  const [createFarm, { isLoading: creatingFarm }] = useCreateFarmMutation();
  const [deleteFarm] = useDeleteFarmMutation();
  const [addFarmCrop, { isLoading: addingCrop }] = useAddFarmCropMutation();
  const [updateTaskStatus] = useUpdateTaskStatusMutation();
  const [addExpense, { isLoading: addingExp }] = useAddFarmExpenseMutation();
  const [deleteExpense] = useDeleteFarmExpenseMutation();
  const [addHarvest, { isLoading: addingHarv }] = useAddFarmHarvestMutation();
  const [deleteHarvest] = useDeleteFarmHarvestMutation();
  const [calcProfit, { data: profitRes, isLoading: calcLoading }] = useCalculateProfitMutation();

  const farms = farmsQ.data?.data || [];
  const farmCrops = farmCropsQ.data?.data || [];
  const tasks = tasksQ.data?.data || [];
  const expenses = expensesQ.data?.data || [];
  const harvests = harvestsQ.data?.data || [];
  const allCrops = cropsQ.data?.data || [];

  const totalExpenseBdt = expenses.reduce((sum: number, e: any) => sum + (Number(e.amountBdt) || 0), 0);
  const activeFarmId = farms[0]?._id;

  const handleCreateFarm = async () => {
    if (!farmName.trim()) {
      Alert.alert("তথ্য দিন", "অনুগ্রহ করে খামারের একটি নাম লিখুন।");
      return;
    }
    try {
      await createFarm({
        farmName: farmName.trim(),
        upazilaId: loc.upazilaId,
        lat: loc.lat,
        lon: loc.lon,
        area: Number(farmArea) || 1,
        unit: "bigha",
      }).unwrap();
      setFarmName("");
    } catch {
      Alert.alert("ত্রুটি", "খামার সংরক্ষণ করা যায়নি।");
    }
  };

  const handleStartCrop = async (farmId: string) => {
    try {
      const res = await addFarmCrop({
        farmId,
        body: {
          cropSlug: selectedCropSlug,
          plantingDate: new Date().toISOString().slice(0, 10),
          area: Number(farmArea) || 1,
          unit: "bigha",
        },
      }).unwrap();
      Alert.alert("সফল", `চাষাবাদ শুরু হয়েছে এবং ${res.tasksCreated || 0}টি কাজের তালিকা যুক্ত হয়েছে!`);
      setSection("tasks");
    } catch {
      Alert.alert("ত্রুটি", "ফসল যুক্ত করা যায়নি।");
    }
  };

  const handleAddExpense = async () => {
    if (!activeFarmId) {
      Alert.alert("খামার নেই", "প্রথমে একটি খামার তৈরি করুন।");
      return;
    }
    if (!Number(expAmount)) {
      Alert.alert("টাকার পরিমাণ দিন", "খরচের সঠিক পরিমাণ লিখুন।");
      return;
    }
    try {
      await addExpense({
        farmId: activeFarmId,
        body: {
          category: expCat,
          amountBdt: Number(expAmount),
          note: expNote.trim(),
        },
      }).unwrap();
      setExpAmount("");
      setExpNote("");
    } catch {
      Alert.alert("ত্রুটি", "খরচ সংরক্ষণ করা যায়নি।");
    }
  };

  const handleAddHarvest = async () => {
    if (!activeFarmId) {
      Alert.alert("খামার নেই", "প্রথমে একটি খামার তৈরি করুন।");
      return;
    }
    if (!Number(harvKg) || !Number(harvPrice)) {
      Alert.alert("সঠিক তথ্য দিন", "ফলনের পরিমাণ (কেজি) ও বিক্রয় দর (৳/কেজি) লিখুন।");
      return;
    }
    try {
      await addHarvest({
        farmId: activeFarmId,
        body: {
          cropSlug: selectedCropSlug,
          harvestedKg: Number(harvKg),
          actualPriceBdtPerKg: Number(harvPrice),
          marketName: harvMarket.trim() || "স্থানীয় বাজার",
        },
      }).unwrap();
      setHarvKg("");
      setHarvPrice("");
      setHarvMarket("");
    } catch {
      Alert.alert("ত্রুটি", "ফসল সংগ্রহের তথ্য সংরক্ষণ করা যায়নি।");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>আমার খামার, কাজ ও খরচ ব্যবস্থাপনা</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
          {[
            { key: "farms", label: `খামার (${toBnNumber(farms.length)})`, icon: "leaf" },
            { key: "tasks", label: `কাজ (${toBnNumber(tasks.length)})`, icon: "checkbox" },
            { key: "expenses", label: `খরচ (${formatBdt(totalExpenseBdt)})`, icon: "wallet" },
            { key: "harvests", label: `সংগ্রহ (${toBnNumber(harvests.length)})`, icon: "basket" },
            { key: "profit", label: "লাভ হিসাব", icon: "trending-up" },
          ].map((item) => {
            const active = section === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setSection(item.key as any)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={14}
                  color={active ? COLORS.white : COLORS.textSecondary}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={farmsQ.isFetching || tasksQ.isFetching}
            onRefresh={() => {
              farmsQ.refetch();
              farmCropsQ.refetch();
              tasksQ.refetch();
              expensesQ.refetch();
            }}
          />
        }
      >
        {section === "farms" && (
          <>
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>নতুন খামার যোগ করুন ({loc.upazilaBn})</Text>
              <TextInput
                value={farmName}
                onChangeText={setFarmName}
                placeholder="খামারের নাম (যেমন: পূর্ব পাড়ার আলুর জমি)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <View style={styles.rowGap}>
                <TextInput
                  value={farmArea}
                  onChangeText={setFarmArea}
                  keyboardType="numeric"
                  placeholder="জমির পরিমাণ (বিঘা)"
                  style={[styles.input, { flex: 1, marginTop: 0 }]}
                />
                <Pressable onPress={handleCreateFarm} disabled={creatingFarm} style={styles.primaryBtn}>
                  {creatingFarm ? (
                    <ActivityIndicator color={COLORS.white} size="small" />
                  ) : (
                    <Text style={styles.primaryBtnText}>সংরক্ষণ করুন</Text>
                  )}
                </Pressable>
              </View>
            </View>

            {farms.map((farm: any) => {
              const cropsOnFarm = farmCrops.filter((fc: any) => fc.farmId === farm._id);
              return (
                <View key={farm._id} style={[styles.card, SHADOWS.card]}>
                  <View style={styles.farmTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.farmTitle}>{farm.farmName}</Text>
                      <Text style={styles.farmMeta}>
                        {farm.upazilaBn}, {farm.districtBn} • {toBnNumber(farm.area)}{" "}
                        {UNIT_LABELS_BN[farm.unit] || farm.unit} • {farm.aezCode}
                      </Text>
                    </View>
                    <Pressable onPress={() => deleteFarm(farm._id)} style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                    </Pressable>
                  </View>

                  {cropsOnFarm.length ? (
                    <View style={styles.activeCropsWrap}>
                      {cropsOnFarm.map((fc: any) => (
                        <View key={fc._id} style={styles.activeCropPill}>
                          <Text style={styles.activeCropText}>🌱 {fc.cropNameBn}</Text>
                        </View>
                      ))}
                    </View>
                  ) : null}

                  <Text style={styles.subLabel}>এই খামারে নতুন ফসল চালু করুন (স্বয়ংক্রিয় কাজ তৈরি হবে):</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 6 }}>
                    {allCrops.slice(0, 10).map((c: any) => (
                      <Pressable
                        key={c.slug}
                        onPress={() => setSelectedCropSlug(c.slug)}
                        style={[styles.miniPill, selectedCropSlug === c.slug && styles.miniPillActive]}
                      >
                        <Text
                          style={[
                            styles.miniPillText,
                            selectedCropSlug === c.slug && { color: COLORS.white },
                          ]}
                        >
                          {c.nameBn}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                  <Pressable
                    onPress={() => handleStartCrop(farm._id)}
                    disabled={addingCrop}
                    style={styles.accentBtn}
                  >
                    <Text style={styles.accentBtnText}>ফসল চালু ও সময়সূচি তৈরি করুন</Text>
                  </Pressable>
                </View>
              );
            })}
          </>
        )}

        {section === "tasks" && (
          <View style={{ gap: 10 }}>
            {tasks.length === 0 ? (
              <View style={[styles.card, SHADOWS.card, { alignItems: "center", paddingVertical: 32 }]}>
                <Ionicons name="calendar-outline" size={40} color={COLORS.textMuted} />
                <Text style={styles.emptyText}>
                  এখনো কোনো কাজের সময়সূচি নেই। খামার ট্যাব থেকে একটি ফসল চালু করুন!
                </Text>
              </View>
            ) : (
              tasks.map((t: any) => {
                const done = t.status === "Completed";
                return (
                  <Pressable
                    key={t._id}
                    onPress={() =>
                      updateTaskStatus({ id: t._id, status: done ? "Upcoming" : "Completed" })
                    }
                    style={[styles.taskCard, SHADOWS.card, done && { opacity: 0.72 }]}
                  >
                    <Ionicons
                      name={done ? "checkmark-circle" : "ellipse-outline"}
                      size={24}
                      color={done ? COLORS.primary : COLORS.accent}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.taskTitle, done && { textDecorationLine: "line-through" }]}>
                        {t.titleBn}
                      </Text>
                      <Text style={styles.taskMeta}>
                        {t.cropNameBn} • {t.scheduledDate} • {t.stageBn}
                      </Text>
                      {t.instructionsBn ? <Text style={styles.taskDesc}>{t.instructionsBn}</Text> : null}
                    </View>
                  </Pressable>
                );
              })
            )}
          </View>
        )}

        {section === "expenses" && (
          <>
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>নতুন খরচ লিখুন</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {EXPENSE_CATEGORIES.map((c) => (
                  <Pressable
                    key={c.key}
                    onPress={() => setExpCat(c.key)}
                    style={[styles.miniPill, expCat === c.key && styles.miniPillActive]}
                  >
                    <Text style={[styles.miniPillText, expCat === c.key && { color: COLORS.white }]}>
                      {c.label}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <TextInput
                value={expAmount}
                onChangeText={setExpAmount}
                keyboardType="numeric"
                placeholder="টাকার পরিমাণ (BDT)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <TextInput
                value={expNote}
                onChangeText={setExpNote}
                placeholder="বিবরণ (ঐচ্ছিক, যেমন: ২ বস্তা ইউরিয়া)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <Pressable
                onPress={handleAddExpense}
                disabled={addingExp}
                style={[styles.primaryBtn, { marginTop: 10, width: "100%" }]}
              >
                <Text style={styles.primaryBtnText}>খরচ সংরক্ষণ করুন</Text>
              </Pressable>
            </View>

            {expenses.map((exp: any) => (
              <View key={exp._id} style={[styles.expRow, SHADOWS.card]}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.expCat}>
                    {EXPENSE_CATEGORIES.find((c) => c.key === exp.category)?.label || exp.category}
                  </Text>
                  {exp.note ? <Text style={styles.expNote}>{exp.note}</Text> : null}
                </View>
                <Text style={styles.expAmt}>{formatBdt(exp.amountBdt)}</Text>
                <Pressable onPress={() => deleteExpense(exp._id)} style={{ padding: 6 }}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                </Pressable>
              </View>
            ))}
          </>
        )}

        {section === "harvests" && (
          <>
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>ফসল সংগ্রহ ও অনুমান বনাম প্রকৃত লাভ</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {allCrops.slice(0, 10).map((c: any) => (
                  <Pressable
                    key={c.slug}
                    onPress={() => setSelectedCropSlug(c.slug)}
                    style={[styles.miniPill, selectedCropSlug === c.slug && styles.miniPillActive]}
                  >
                    <Text
                      style={[
                        styles.miniPillText,
                        selectedCropSlug === c.slug && { color: COLORS.white },
                      ]}
                    >
                      {c.nameBn}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
              <TextInput
                value={harvKg}
                onChangeText={setHarvKg}
                keyboardType="numeric"
                placeholder="সংগৃহীত মোট ফলন (কেজি)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <TextInput
                value={harvPrice}
                onChangeText={setHarvPrice}
                keyboardType="numeric"
                placeholder="বিক্রয় দর (৳ / কেজি)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <TextInput
                value={harvMarket}
                onChangeText={setHarvMarket}
                placeholder="বাজারের নাম (ঐচ্ছিক)"
                style={styles.input}
                placeholderTextColor={COLORS.textMuted}
              />
              <Pressable
                onPress={handleAddHarvest}
                disabled={addingHarv}
                style={[styles.primaryBtn, { marginTop: 10, width: "100%" }]}
              >
                <Text style={styles.primaryBtnText}>সংগ্রহ সংরক্ষণ করুন</Text>
              </Pressable>
            </View>

            {harvests.map((h: any) => (
              <View key={h._id} style={[styles.card, SHADOWS.card]}>
                <View style={styles.farmTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.farmTitle}>{h.cropNameBn} — {h.marketName}</Text>
                    <Text style={styles.farmMeta}>
                      প্রকৃত ফলন: {toBnNumber(h.harvestedKg)} কেজি (অনুমিত {toBnNumber(h.estimatedKg)} কেজি)
                    </Text>
                    <Text style={styles.farmMeta}>
                      প্রকৃত আয়: {formatBdt(h.actualRevenueBdt)} • নিট লাভ:{" "}
                      <Text style={{ color: h.actualProfitBdt >= 0 ? COLORS.primary : COLORS.danger, fontWeight: "800" }}>
                        {formatBdt(h.actualProfitBdt)}
                      </Text>
                    </Text>
                  </View>
                  <Pressable onPress={() => deleteHarvest(h._id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                  </Pressable>
                </View>
              </View>
            ))}
          </>
        )}

        {section === "profit" && (
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>লাভ ও ব্রেক-ইভেন ক্যালকুলেটর</Text>
            <Text style={styles.subLabel}>ফসল নির্বাচন করুন:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {allCrops.slice(0, 12).map((c: any) => (
                <Pressable
                  key={c.slug}
                  onPress={() => setSelectedCropSlug(c.slug)}
                  style={[styles.miniPill, selectedCropSlug === c.slug && styles.miniPillActive]}
                >
                  <Text
                    style={[
                      styles.miniPillText,
                      selectedCropSlug === c.slug && { color: COLORS.white },
                    ]}
                  >
                    {c.nameBn}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <TextInput
              value={profitArea}
              onChangeText={setProfitArea}
              keyboardType="numeric"
              placeholder="জমির পরিমাণ (বিঘা)"
              style={styles.input}
            />
            <Pressable
              onPress={() =>
                calcProfit({
                  cropSlug: selectedCropSlug,
                  area: Number(profitArea) || 1,
                  unit: "bigha",
                })
              }
              disabled={calcLoading}
              style={[styles.primaryBtn, { marginTop: 10, width: "100%" }]}
            >
              <Text style={styles.primaryBtnText}>লাভ-ক্ষতি হিসাব করুন</Text>
            </Pressable>

            {profitRes?.data ? (
              <View style={styles.profitBox}>
                <Text style={styles.profitLine}>
                  • মোট ব্যয়: {formatBdt(profitRes.data.totalCostBdt)}
                </Text>
                <Text style={styles.profitLine}>
                  • সম্ভাব্য আয়: {formatBdt(profitRes.data.expectedRevenueBdt)}
                </Text>
                <Text style={[styles.profitLine, { color: COLORS.primary, fontWeight: "800", fontSize: 16 }]}>
                  • নিট লাভ: {formatBdt(profitRes.data.expectedProfitBdt)}
                </Text>
                <Text style={styles.profitLine}>
                  • ব্রেক-ইভেন দর: {formatBdt(profitRes.data.breakEvenPriceBdtPerKg)} / কেজি
                </Text>
              </View>
            ) : null}
          </View>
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
  tabPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  tabPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white },
  scrollContent: { padding: SPACING.lg, gap: 12, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  input: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    marginTop: 10,
    fontSize: 14,
    color: COLORS.text,
  },
  rowGap: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    height: 46,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "800", fontSize: 13.5 },
  accentBtn: {
    backgroundColor: COLORS.accent,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  accentBtnText: { color: COLORS.white, fontWeight: "800", fontSize: 13 },
  farmTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  farmTitle: { fontSize: 16, fontWeight: "800", color: COLORS.text },
  farmMeta: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  deleteBtn: { padding: 8, backgroundColor: COLORS.dangerSoft, borderRadius: RADIUS.md },
  activeCropsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  activeCropPill: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  activeCropText: { fontSize: 12, fontWeight: "700", color: COLORS.primaryDark },
  subLabel: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary, marginTop: 10 },
  miniPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 6,
  },
  miniPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  miniPillText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  emptyText: { fontSize: 13.5, color: COLORS.textMuted, textAlign: "center", marginTop: 10 },
  taskCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskTitle: { fontSize: 14.5, fontWeight: "800", color: COLORS.text },
  taskMeta: { fontSize: 11.5, color: COLORS.primary, fontWeight: "600", marginTop: 2 },
  taskDesc: { fontSize: 12, color: COLORS.textMuted, marginTop: 4, lineHeight: 17 },
  expRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  expCat: { fontSize: 14.5, fontWeight: "800", color: COLORS.text },
  expNote: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  expAmt: { fontSize: 15, fontWeight: "800", color: COLORS.accent },
  profitBox: {
    marginTop: 14,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.primaryTint,
    gap: 6,
  },
  profitLine: { fontSize: 13.5, color: COLORS.textSecondary, fontWeight: "600" },
});
