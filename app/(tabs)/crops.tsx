import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CropCard } from "../../src/components/CropCard";
import { ProvenanceBadge } from "../../src/components/ProvenanceBadge";
import { useGetCropCategoriesQuery, useGetCropsQuery } from "../../src/redux/features/crops/cropsApi";
import { useToggleFavoriteMutation } from "../../src/redux/features/users/usersApi";
import { useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SPACING } from "../../src/theme/tokens";
import { toBnNumber } from "../../src/utils/formatters";

const SEASONS = [
  { key: "", label: "সব মৌসুম" },
  { key: "Robi", label: "রবি (শীত)" },
  { key: "Kharif-1", label: "খরিফ-১ (গ্রীষ্ম)" },
  { key: "Kharif-2", label: "খরিফ-২ (বর্ষা)" },
];

export default function CropsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const authUser = useAppSelector((s) => s.auth.user);

  const [category, setCategory] = useState<string>(params.category || "");
  const [season, setSeason] = useState<string>("");
  const [search, setSearch] = useState<string>("");

  useEffect(() => {
    if (params.category !== undefined) {
      setCategory(params.category || "");
    }
  }, [params.category]);

  const catsQ = useGetCropCategoriesQuery();
  const cropsQ = useGetCropsQuery({
    category: category || undefined,
    season: season || undefined,
    search: search.trim() || undefined,
  });
  const [toggleFav] = useToggleFavoriteMutation();

  const categories = catsQ.data?.data || [];
  const crops = cropsQ.data?.data || [];
  const favorites = authUser?.favoriteCrops || [];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>সকল ফসল ও শাকসবজি ({toBnNumber(crops.length)}টি)</Text>
        <Text style={styles.subtitle}>ছবি দেখে ফসল চিনুন ও A–Z চাষাবাদ নির্দেশিকা পড়ুন</Text>

        {/* Search Input */}
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="ফসলের নাম লিখুন (যেমন: আলু, ধান, টমেটো)..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Season Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterRow}>
          {SEASONS.map((s) => {
            const active = season === s.key;
            return (
              <Pressable
                key={s.key || "all"}
                onPress={() => setSeason(s.key)}
                style={[styles.seasonChip, active && styles.seasonChipActive]}
              >
                <Text style={[styles.seasonText, active && styles.seasonTextActive]}>{s.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Category Image Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
          <Pressable
            onPress={() => setCategory("")}
            style={[styles.catChip, category === "" && styles.catChipActive]}
          >
            <Text style={[styles.catText, category === "" && styles.catTextActive]}>সব বিভাগ</Text>
          </Pressable>
          {categories.map((cat: any) => {
            const active = category === cat.slug;
            return (
              <Pressable
                key={cat.slug}
                onPress={() => setCategory(active ? "" : cat.slug)}
                style={[styles.catChip, active && styles.catChipActive]}
              >
                {cat.imageUrl ? (
                  <Image source={{ uri: cat.imageUrl }} style={styles.catThumb} contentFit="cover" />
                ) : null}
                <Text style={[styles.catText, active && styles.catTextActive]}>{cat.nameBn}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Grid List */}
      {cropsQ.isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>ফসলের তথ্য লোড হচ্ছে...</Text>
        </View>
      ) : (
        <FlatList
          data={crops}
          numColumns={2}
          keyExtractor={(item) => item.slug}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          onRefresh={() => cropsQ.refetch()}
          refreshing={cropsQ.isFetching}
          ListHeaderComponent={<ProvenanceBadge provenance={cropsQ.data?.provenance} />}
          ListEmptyComponent={
            <View style={styles.center}>
              <Ionicons name="leaf-outline" size={42} color={COLORS.textMuted} />
              <Text style={styles.loadingText}>এই ফিল্টারে কোনো ফসল পাওয়া যায়নি</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.gridCell}>
              <CropCard
                crop={item}
                isFavorite={favorites.includes(item.slug)}
                onToggleFavorite={authUser ? () => toggleFav(item.slug) : undefined}
                onPress={() => router.push(`/crop/${item.slug}`)}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: { fontSize: 19, fontWeight: "800", color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 12,
    height: 46,
    marginTop: SPACING.md,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.text },
  filterRow: { flexDirection: "row", marginTop: SPACING.sm },
  seasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  seasonChipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  seasonText: { fontSize: 12, fontWeight: "700", color: COLORS.textSecondary },
  seasonTextActive: { color: COLORS.white },
  catRow: { flexDirection: "row", marginTop: SPACING.sm },
  catChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  catChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catThumb: { width: 22, height: 22, borderRadius: 11 },
  catText: { fontSize: 12.5, fontWeight: "700", color: COLORS.textSecondary },
  catTextActive: { color: COLORS.white },
  listContent: { padding: SPACING.lg, gap: 12 },
  gridRow: { gap: 12 },
  gridCell: { flex: 1, maxWidth: "49%" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, gap: 10 },
  loadingText: { fontSize: 14, color: COLORS.textMuted, fontWeight: "600" },
});
