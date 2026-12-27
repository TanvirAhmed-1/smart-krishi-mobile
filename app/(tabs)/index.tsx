import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CropCard } from "../../src/components/CropCard";
import { LocationModal } from "../../src/components/LocationModal";
import { ProvenanceBadge } from "../../src/components/ProvenanceBadge";
import { SectionHeader } from "../../src/components/SectionHeader";
import { useGetCropCategoriesQuery, useGetCropsQuery } from "../../src/redux/features/crops/cropsApi";
import { useGetFarmCropsQuery, useGetFarmsQuery } from "../../src/redux/features/farms/farmsApi";
import { useGetCropRecommendationsQuery } from "../../src/redux/features/recommendations/recommendationsApi";
import { useGetReviewsQuery } from "../../src/redux/features/reviews/reviewsApi";
import { useGetNotificationsQuery } from "../../src/redux/features/notifications/notificationsApi";
import { useGetSoilProfileQuery } from "../../src/redux/features/soil/soilApi";
import { useToggleFavoriteMutation } from "../../src/redux/features/users/usersApi";
import { updateAuthUser } from "../../src/redux/features/auth/authSlice";
import { useGetWeatherQuery } from "../../src/redux/features/weather/weatherApi";
import { useAppDispatch, useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../../src/theme/tokens";
import { formatBdt, SEASON_LABELS_BN, toBnNumber, weatherCodeLabelBn } from "../../src/utils/formatters";

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loc = useAppSelector((s) => s.location);
  const authUser = useAppSelector((s) => s.auth.user);
  const [locModalOpen, setLocModalOpen] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);

  const weatherQ = useGetWeatherQuery({ upazilaId: loc.upazilaId, lat: loc.lat, lon: loc.lon });
  const soilQ = useGetSoilProfileQuery({ upazilaId: loc.upazilaId, lat: loc.lat, lon: loc.lon });
  const catsQ = useGetCropCategoriesQuery();
  const cropsQ = useGetCropsQuery();
  const recoQ = useGetCropRecommendationsQuery({
    upazilaId: loc.upazilaId,
    lat: loc.lat,
    lon: loc.lon,
    area: 1,
    unit: "bigha",
  });
  const reviewsQ = useGetReviewsQuery();
  const notifQ = useGetNotificationsQuery(loc.upazilaId);
  const farmsQ = useGetFarmsQuery(undefined, { skip: !authUser });
  const farmCropsQ = useGetFarmCropsQuery(undefined, { skip: !authUser });
  const [toggleFav] = useToggleFavoriteMutation();
  const unreadAlerts = notifQ.data?.data?.unreadCount || 0;
  const topAlert = notifQ.data?.data?.notifications?.[0];
  const myFarmsCount = farmsQ.data?.data?.length || 0;
  const myActiveCropsCount = farmCropsQ.data?.data?.length || 0;

  const reviews = reviewsQ.data?.data || [];
  useEffect(() => {
    if (reviews.length <= 1) return;
    const timer = setInterval(() => {
      setReviewIdx((i) => (i + 1) % reviews.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [reviews.length]);

  const refreshing =
    weatherQ.isFetching || soilQ.isFetching || catsQ.isFetching || recoQ.isFetching;

  const onRefresh = () => {
    weatherQ.refetch();
    soilQ.refetch();
    catsQ.refetch();
    cropsQ.refetch();
    recoQ.refetch();
    reviewsQ.refetch();
  };

  const weather = weatherQ.data?.data;
  const currentW = weather?.current;
  const wLabel = weatherCodeLabelBn(currentW?.weatherCode);
  const soil = soilQ.data?.data;
  const categories = catsQ.data?.data || [];
  const allCrops = cropsQ.data?.data || [];
  const topRecos = (recoQ.data?.data?.recommendations || []).slice(0, 3);
  const activeSeason = recoQ.data?.data?.activeSeason;
  const favorites = authUser?.favoriteCrops || [];
  const currentReview = reviews[reviewIdx];

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Hero Emerald Gradient */}
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary, "#118A63"]} style={styles.hero}>
          <SafeAreaView edges={["top"]}>
            <View style={styles.topBar}>
              <View style={{ flex: 1 }}>
                <Text style={styles.brandTag}>স্মার্ট কৃষি AI • বাংলাদেশ</Text>
                <Text style={styles.greeting}>
                  {authUser ? `আসসালামু আলাইকুম, ${authUser.fullName.split(" ")[0]}` : "কৃষক বন্ধু, স্বাগতম!"}
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <Pressable
                  onPress={() => router.push("/notifications")}
                  style={styles.avatarBtn}
                  accessibilityLabel="নোটিফিকেশন"
                >
                  <Ionicons name="notifications-outline" size={23} color={COLORS.white} />
                  {unreadAlerts > 0 ? (
                    <View style={styles.badgeDot}>
                      <Text style={styles.badgeDotText}>{toBnNumber(unreadAlerts)}</Text>
                    </View>
                  ) : null}
                </Pressable>
                <Pressable
                  onPress={() => router.push("/profile")}
                  style={styles.avatarBtn}
                  accessibilityLabel="প্রোফাইল এবং সেটিংস"
                >
                  <Ionicons name="person-circle-outline" size={26} color={COLORS.white} />
                </Pressable>
              </View>
            </View>

            {/* Location Selector Pill */}
            <Pressable
              onPress={() => setLocModalOpen(true)}
              style={({ pressed }) => [styles.locBanner, pressed && { opacity: 0.9 }]}
            >
              <View style={styles.locLeft}>
                <View style={styles.locIconWrap}>
                  <Ionicons name="location" size={18} color={COLORS.primaryDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.locTitle} numberOfLines={1}>
                    {loc.upazilaBn}, {loc.districtBn}
                  </Text>
                  <Text style={styles.locSub} numberOfLines={1}>
                    {loc.aezCode || "AEZ"} • {loc.aezNameBn || "অঞ্চল পরিবর্তন করতে ট্যাপ করুন"}
                  </Text>
                </View>
              </View>
              <View style={styles.changePill}>
                <Text style={styles.changePillText}>বদলান</Text>
              </View>
            </Pressable>

            {/* Live Weather Card inside Hero */}
            <Pressable
              onPress={() => router.push("/weather")}
              style={({ pressed }) => [styles.weatherCard, SHADOWS.elevated, pressed && { opacity: 0.96 }]}
            >
              {weatherQ.isLoading ? (
                <ActivityIndicator color={COLORS.primary} style={{ paddingVertical: 20 }} />
              ) : weatherQ.isError ? (
                <View style={styles.errRow}>
                  <Ionicons name="cloud-offline-outline" size={20} color={COLORS.danger} />
                  <Text style={styles.errText}>
                    ব্যাকএন্ড সার্ভারে সংযোগ পাওয়া যায়নি। প্রোফাইল → সার্ভার লিংক দেখুন।
                  </Text>
                </View>
              ) : (
                <>
                  <View style={styles.wTop}>
                    <View style={styles.wTempRow}>
                      <View style={styles.wIconCircle}>
                        <Ionicons name={wLabel.icon as any} size={28} color={COLORS.accent} />
                      </View>
                      <View>
                        <Text style={styles.wTemp}>{toBnNumber(currentW?.temperatureC)}°সে.</Text>
                        <Text style={styles.wCondition}>{wLabel.label}</Text>
                      </View>
                    </View>
                    <View style={styles.seasonTag}>
                      <Ionicons name="sunny-outline" size={13} color={COLORS.warning} />
                      <Text style={styles.seasonTagText}>
                        {SEASON_LABELS_BN[activeSeason] || "চলতি মৌসুম"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.wMetricsRow}>
                    <View style={styles.wMetric}>
                      <Text style={styles.wMetricLabel}>আর্দ্রতা</Text>
                      <Text style={styles.wMetricVal}>{toBnNumber(currentW?.humidityPercent)}%</Text>
                    </View>
                    <View style={styles.wDivider} />
                    <View style={styles.wMetric}>
                      <Text style={styles.wMetricLabel}>বৃষ্টিপাত</Text>
                      <Text style={styles.wMetricVal}>{toBnNumber(currentW?.rainMm ?? 0)} মি.মি.</Text>
                    </View>
                    <View style={styles.wDivider} />
                    <View style={styles.wMetric}>
                      <Text style={styles.wMetricLabel}>মাটির রস</Text>
                      <Text style={styles.wMetricVal}>
                        {currentW?.soilMoisture0to7cm !== undefined
                          ? `${toBnNumber(Math.round(currentW.soilMoisture0to7cm * 100))}%`
                          : "—"}
                      </Text>
                    </View>
                    <View style={styles.wDivider} />
                    <View style={styles.wMetric}>
                      <Text style={styles.wMetricLabel}>বায়ু</Text>
                      <Text style={styles.wMetricVal}>{toBnNumber(currentW?.windSpeedKmh)} কিমি</Text>
                    </View>
                  </View>

                  {weather?.forecastDaily?.length ? (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginTop: 10 }}
                    >
                      {weather.forecastDaily.slice(0, 5).map((day: any) => (
                        <View key={day.date} style={styles.forecastPill}>
                          <Text style={styles.fDate}>{day.date.slice(5)}</Text>
                          <Text style={styles.fTemp}>
                            {toBnNumber(Math.round(day.tempMaxC))}°/{toBnNumber(Math.round(day.tempMinC))}°
                          </Text>
                          <Text style={styles.fRain}>💧{toBnNumber(day.rainProbabilityPercent ?? 0)}%</Text>
                        </View>
                      ))}
                    </ScrollView>
                  ) : null}

                  <ProvenanceBadge provenance={weatherQ.data?.provenance} />
                  <Text style={styles.weatherMore}>১০ দিনের পূর্বাভাস ও সেচ পরামর্শ দেখতে ট্যাপ করুন →</Text>
                </>
              )}
            </Pressable>
          </SafeAreaView>
        </LinearGradient>

        {/* Body Content */}
        <View style={styles.body}>
          {/* 4 Quick Action Hub Tiles */}
          <View style={styles.quickGrid}>
            <Pressable
              onPress={() => router.push("/diseases")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.dangerSoft }]}>
                <Ionicons name="camera" size={22} color={COLORS.danger} />
              </View>
              <Text style={styles.quickTitle}>রোগ স্ক্যান</Text>
              <Text style={styles.quickSub}>ছবি দিয়ে শনাক্ত</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(tabs)/ai")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.primarySoft }]}>
                <Ionicons name="chatbubble-ellipses" size={22} color={COLORS.primary} />
              </View>
              <Text style={styles.quickTitle}>AI কৃষিবিদ</Text>
              <Text style={styles.quickSub}>বাংলায় প্রশ্ন</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(tabs)/recommend")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.accentSoft }]}>
                <Ionicons name="git-compare" size={22} color={COLORS.accent} />
              </View>
              <Text style={styles.quickTitle}>জাত তুলনা</Text>
              <Text style={styles.quickSub}>৮০+ উন্নত জাত</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(tabs)/farms")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.primaryTint }]}>
                <Ionicons name="briefcase" size={22} color={COLORS.primaryDark} />
              </View>
              <Text style={styles.quickTitle}>খামার ও লাভ</Text>
              <Text style={styles.quickSub}>কাজ, খরচ ও সংগ্রহ</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/market")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.skySoft }]}>
                <Ionicons name="stats-chart" size={22} color={COLORS.sky} />
              </View>
              <Text style={styles.quickTitle}>বাজার ও ফলন</Text>
              <Text style={styles.quickSub}>দর ও FAOSTAT</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/data-sources")}
              style={({ pressed }) => [styles.quickTile, SHADOWS.card, pressed && { opacity: 0.9 }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: COLORS.purpleSoft }]}>
                <Ionicons name="shield-checkmark" size={22} color={COLORS.purple} />
              </View>
              <Text style={styles.quickTitle}>১০০% ডাটা সোর্স</Text>
              <Text style={styles.quickSub}>স্বচ্ছতা ও প্রোভেন্যান্স</Text>
            </Pressable>
          </View>

          {/* Logged-in Farmer Personalized Dashboard Summary */}
          {authUser ? (
            <View style={[styles.soilCard, SHADOWS.card, { borderColor: COLORS.primaryLight, backgroundColor: COLORS.primaryTint }]}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 15, fontWeight: "800", color: COLORS.primaryDark }}>
                  আমার কৃষি ড্যাশবোর্ড
                </Text>
                <Pressable onPress={() => router.push("/profile")}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: COLORS.primary }}>প্রোফাইল →</Text>
                </Pressable>
              </View>
              <Text style={{ fontSize: 12.5, color: COLORS.text, marginTop: 4 }}>
                খামার: {toBnNumber(myFarmsCount)}টি • চলমান ফসল: {toBnNumber(myActiveCropsCount)}টি • প্রিয় ফসল: {toBnNumber(favorites.length)}টি
              </Text>
              {topAlert ? (
                <Pressable
                  onPress={() => router.push("/notifications")}
                  style={{ marginTop: 8, backgroundColor: COLORS.white, padding: 10, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "800", color: COLORS.primaryDark }} numberOfLines={1}>
                    🔔 {topAlert.titleBn}
                  </Text>
                  <Text style={{ fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 }} numberOfLines={2}>
                    {topAlert.messageBn}
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {/* 9 Crop Categories with Photos */}
          <SectionHeader
            title="ফসলের ৯টি প্রধান বিভাগ"
            subtitle="আপনার পছন্দের ফসলের ছবি দেখে খুঁজুন"
            actionLabel="সব দেখুন"
            onAction={() => router.push("/(tabs)/crops")}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((cat: any) => (
              <Pressable
                key={cat.slug}
                onPress={() =>
                  router.push({ pathname: "/(tabs)/crops", params: { category: cat.slug } })
                }
                style={({ pressed }) => [
                  styles.catCard,
                  SHADOWS.card,
                  pressed && { transform: [{ scale: 0.97 }] },
                ]}
              >
                {cat.imageUrl ? (
                  <Image source={{ uri: cat.imageUrl }} style={styles.catImg} contentFit="cover" />
                ) : (
                  <View style={[styles.catImg, { backgroundColor: COLORS.primarySoft }]} />
                )}
                <View style={styles.catOverlay} />
                <View style={styles.catLabelWrap}>
                  <Text style={styles.catLabel} numberOfLines={1}>
                    {cat.nameBn}
                  </Text>
                  <Text style={styles.catCount}>{toBnNumber(cat.cropCount || 0)}টি ফসল</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>

          {/* Top 3 Recommended Crops */}
          <SectionHeader
            title={`${loc.upazilaBn}-এর সেরা সুপারিশ`}
            subtitle="মাটি, মৌসুম ও আবহাওয়া যাচাই করে সেরা ফসল"
            actionLabel="আরও ফসল"
            onAction={() => router.push("/(tabs)/recommend")}
          />
          {recoQ.isLoading ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
          ) : (
            <View style={{ gap: 12 }}>
              {topRecos.map((rec: any, idx: number) => {
                const matchedCrop = allCrops.find((c: any) => c.slug === rec.slug);
                return (
                  <Pressable
                    key={rec.slug}
                    onPress={() => router.push(`/crop/${rec.slug}`)}
                    style={({ pressed }) => [
                      styles.recoCard,
                      SHADOWS.card,
                      pressed && { opacity: 0.92 },
                    ]}
                  >
                    {matchedCrop?.imageUrl ? (
                      <Image
                        source={{ uri: matchedCrop.imageUrl }}
                        style={styles.recoImg}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={[styles.recoImg, { backgroundColor: COLORS.primarySoft }]} />
                    )}
                    <View style={styles.recoBody}>
                      <View style={styles.recoTopRow}>
                        <Text style={styles.recoRank}>#{toBnNumber(idx + 1)}</Text>
                        <Text style={styles.recoName} numberOfLines={1}>
                          {rec.nameBn}
                        </Text>
                        <View style={styles.scoreBadge}>
                          <Text style={styles.scoreBadgeText}>{toBnNumber(rec.suitabilityScore)}%</Text>
                        </View>
                      </View>
                      <Text style={styles.recoStatus}>{rec.suitabilityCategoryBn}</Text>
                      <View style={styles.recoEconRow}>
                        <Text style={styles.recoEcon}>
                          সম্ভাব্য লাভ: <Text style={{ color: COLORS.primary, fontWeight: "800" }}>{formatBdt(rec.economics?.expectedProfitBdt)}</Text> / বিঘা
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Featured Crops Carousel */}
          <SectionHeader
            title="জনপ্রিয় ফসল ও চাষাবাদ গাইড"
            subtitle="মোট ৫১টি ফসলের A–Z সম্পূর্ণ তথ্য"
            actionLabel="৫১টি ফসল"
            onAction={() => router.push("/(tabs)/crops")}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {allCrops.slice(0, 8).map((crop: any) => (
              <CropCard
                key={crop.slug}
                crop={crop}
                compact
                isFavorite={favorites.includes(crop.slug)}
                onToggleFavorite={
                  authUser
                    ? async () => {
                        try {
                          const res = await toggleFav(crop.slug).unwrap();
                          if (res?.user) dispatch(updateAuthUser(res.user));
                        } catch {}
                      }
                    : undefined
                }
                onPress={() => router.push(`/crop/${crop.slug}`)}
              />
            ))}
          </ScrollView>

          {/* Soil & AEZ Snapshot Card */}
          <SectionHeader
            title="মাটি ও AEZ বিশ্লেষণ"
            subtitle="উপজিলা ভিত্তিক মাটির গুণাগুণ (SoilGrids + SRDI)"
          />
          <View style={[styles.soilCard, SHADOWS.card]}>
            {soil ? (
              <>
                <View style={styles.soilHeader}>
                  <View style={styles.soilPill}>
                    <Ionicons name="layers" size={15} color={COLORS.primary} />
                    <Text style={styles.soilPillText}>মাটির ধরন: {soil.textureClassBn}</Text>
                  </View>
                  <Text style={styles.soilPh}>pH: {toBnNumber(soil.ph)}</Text>
                </View>
                <View style={styles.soilMetrics}>
                  <View style={styles.soilBox}>
                    <Text style={styles.soilBoxLabel}>জৈব কার্বন</Text>
                    <Text style={styles.soilBoxVal}>{toBnNumber(soil.organicCarbonGPerKg)} g/kg</Text>
                  </View>
                  <View style={styles.soilBox}>
                    <Text style={styles.soilBoxLabel}>নাইট্রোজেন</Text>
                    <Text style={styles.soilBoxVal}>{toBnNumber(soil.nitrogenGPerKg)} g/kg</Text>
                  </View>
                  <View style={styles.soilBox}>
                    <Text style={styles.soilBoxLabel}>কাদা / বালি</Text>
                    <Text style={styles.soilBoxVal}>
                      {toBnNumber(soil.clayPercent)}% / {toBnNumber(soil.sandPercent)}%
                    </Text>
                  </View>
                </View>
                {soil.recommendationsBn?.[0] ? (
                  <Text style={styles.soilNote}>💡 {soil.recommendationsBn[0]}</Text>
                ) : null}
                <ProvenanceBadge provenance={soilQ.data?.provenance} />
              </>
            ) : (
              <Text style={styles.errText}>মাটির তথ্য লোড হচ্ছে...</Text>
            )}
          </View>

          {/* Auto-Sliding Farmer Review Card */}
          {currentReview ? (
            <>
              <SectionHeader
                title="কৃষকদের অভিজ্ঞতা ও রিভিউ"
                actionLabel="রিভিউ দিন"
                onAction={() => router.push("/profile")}
              />
              <View style={[styles.reviewCard, SHADOWS.card]}>
                <View style={styles.reviewHead}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewerName}>{currentReview.reviewerName}</Text>
                    <Text style={styles.reviewLoc}>
                      {currentReview.locationBn} • {currentReview.cropNameBn}
                    </Text>
                  </View>
                  <View style={styles.starRow}>
                    <Ionicons name="star" size={14} color={COLORS.accentBright} />
                    <Text style={styles.starText}>{toBnNumber(currentReview.rating)}.০</Text>
                  </View>
                </View>
                <Text style={styles.reviewComment}>“{currentReview.commentBn}”</Text>
                <View style={styles.dotsRow}>
                  {reviews.map((_: any, i: number) => (
                    <Pressable
                      key={i}
                      onPress={() => setReviewIdx(i)}
                      style={[styles.dot, i === reviewIdx && styles.dotActive]}
                    />
                  ))}
                </View>
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>

      <LocationModal visible={locModalOpen} onClose={() => setLocModalOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  hero: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SPACING.sm,
  },
  brandTag: {
    color: COLORS.primarySoft,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  greeting: {
    color: COLORS.white,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 2,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  badgeDot: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.accentBright,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeDotText: { color: COLORS.primaryDark, fontSize: 10, fontWeight: "900" },
  weatherMore: { fontSize: 11.5, color: COLORS.primary, fontWeight: "700", marginTop: 8, textAlign: "right" },
  locBanner: {
    marginTop: SPACING.md,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  locLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  locIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  locTitle: { color: COLORS.white, fontSize: 15, fontWeight: "700" },
  locSub: { color: COLORS.primarySoft, fontSize: 11.5, marginTop: 1 },
  changePill: {
    backgroundColor: COLORS.accentBright,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  changePillText: { color: COLORS.primaryDark, fontWeight: "800", fontSize: 12 },
  weatherCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  wTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  wTempRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  wIconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  wTemp: { fontSize: 26, fontWeight: "800", color: COLORS.text },
  wCondition: { fontSize: 13, fontWeight: "600", color: COLORS.textMuted },
  seasonTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  seasonTagText: { fontSize: 11.5, fontWeight: "700", color: COLORS.warning },
  wMetricsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  wMetric: { flex: 1, alignItems: "center" },
  wMetricLabel: { fontSize: 11, color: COLORS.textMuted },
  wMetricVal: { fontSize: 13.5, fontWeight: "800", color: COLORS.text, marginTop: 2 },
  wDivider: { width: 1, height: 26, backgroundColor: COLORS.border },
  forecastPill: {
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    alignItems: "center",
  },
  fDate: { fontSize: 10.5, color: COLORS.textMuted, fontWeight: "600" },
  fTemp: { fontSize: 12.5, fontWeight: "800", color: COLORS.text, marginTop: 2 },
  fRain: { fontSize: 10.5, color: COLORS.sky, fontWeight: "600", marginTop: 1 },
  errRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8 },
  errText: { color: COLORS.danger, fontSize: 12.5, flex: 1, fontWeight: "600" },

  body: { paddingHorizontal: SPACING.lg },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: SPACING.lg,
  },
  quickTile: {
    width: "48.3%",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  quickTitle: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  quickSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },

  catCard: {
    width: 132,
    height: 112,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    marginRight: SPACING.md,
    position: "relative",
    backgroundColor: COLORS.primaryDark,
  },
  catImg: { width: "100%", height: "100%" },
  catOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(6, 78, 59, 0.42)",
  },
  catLabelWrap: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
  },
  catLabel: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  catCount: { color: COLORS.primarySoft, fontSize: 11, fontWeight: "700" },

  recoCard: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  recoImg: { width: 92, height: 96, backgroundColor: COLORS.primarySoft },
  recoBody: { flex: 1, padding: SPACING.md, justifyContent: "center" },
  recoTopRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  recoRank: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  recoName: { flex: 1, fontSize: 16, fontWeight: "800", color: COLORS.text },
  scoreBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  scoreBadgeText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
  recoStatus: { fontSize: 12, fontWeight: "600", color: COLORS.primary, marginTop: 3 },
  recoEconRow: { marginTop: 5 },
  recoEcon: { fontSize: 12.5, color: COLORS.textSecondary, fontWeight: "600" },

  soilCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  soilHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  soilPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  soilPillText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  soilPh: { fontSize: 15, fontWeight: "800", color: COLORS.accent },
  soilMetrics: { flexDirection: "row", gap: 8 },
  soilBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  soilBoxLabel: { fontSize: 11, color: COLORS.textMuted },
  soilBoxVal: { fontSize: 13, fontWeight: "800", color: COLORS.text, marginTop: 2 },
  soilNote: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 10, lineHeight: 18 },

  reviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
  },
  reviewHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  reviewerName: { fontSize: 14.5, fontWeight: "800", color: COLORS.text },
  reviewLoc: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  starRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.accentSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  starText: { fontSize: 12, fontWeight: "800", color: COLORS.warning },
  reviewComment: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginTop: SPACING.sm,
    fontStyle: "italic",
  },
  dotsRow: { flexDirection: "row", gap: 6, marginTop: SPACING.md, justifyContent: "center" },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.borderStrong },
  dotActive: { width: 20, backgroundColor: COLORS.primary },
});
