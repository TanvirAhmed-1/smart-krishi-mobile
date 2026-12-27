import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { baseApi } from "../src/redux/api/baseApi";
import { logout, updateAuthUser } from "../src/redux/features/auth/authSlice";
import { useGetFarmCropsQuery, useGetFarmsQuery } from "../src/redux/features/farms/farmsApi";
import { useGetNotificationsQuery } from "../src/redux/features/notifications/notificationsApi";
import { useCreateReviewMutation } from "../src/redux/features/reviews/reviewsApi";
import {
  getDefaultApiBaseUrl,
  resetApiBaseUrl,
  resolveEffectiveApiBaseUrl,
  setApiBaseUrl,
} from "../src/redux/features/settings/settingsSlice";
import { useGetFavoritesQuery, useToggleFavoriteMutation } from "../src/redux/features/users/usersApi";
import { useAppDispatch, useAppSelector } from "../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";
import { toBnNumber } from "../src/utils/formatters";

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const auth = useAppSelector((s) => s.auth);
  const apiBaseUrl = useAppSelector((s) => resolveEffectiveApiBaseUrl(s.settings.apiBaseUrl));

  const [serverInput, setServerInput] = useState(apiBaseUrl);
  const [rating, setRating] = useState(5);
  const [commentBn, setCommentBn] = useState("");

  const loc = useAppSelector((s) => s.location);
  const favQ = useGetFavoritesQuery(undefined, { skip: !auth.token });
  const farmsQ = useGetFarmsQuery(undefined, { skip: !auth.token });
  const farmCropsQ = useGetFarmCropsQuery(undefined, { skip: !auth.token });
  const notifQ = useGetNotificationsQuery(auth.user?.upazilaId || loc.upazilaId, { skip: !auth.token });
  const [toggleFav] = useToggleFavoriteMutation();
  const [createReview, { isLoading: savingReview }] = useCreateReviewMutation();

  const favorites = favQ.data?.data || [];
  const myFarms = farmsQ.data?.data || [];
  const myCrops = farmCropsQ.data?.data || [];
  const unreadNotifs = notifQ.data?.data?.unreadCount || 0;

  const handleSaveServer = () => {
    dispatch(setApiBaseUrl(serverInput));
    dispatch(baseApi.util.resetApiState());
    Alert.alert("সংরক্ষিত", "ব্যাকএন্ড সার্ভারের ঠিকানা আপডেট হয়েছে।");
  };

  const handleSubmitReview = async () => {
    if (!auth.token) {
      router.push("/auth");
      return;
    }
    if (!commentBn.trim()) {
      Alert.alert("মতামত লিখুন", "অনুগ্রহ করে আপনার অভিজ্ঞতা লিখুন।");
      return;
    }
    try {
      await createReview({
        rating,
        commentBn: commentBn.trim(),
        cropNameBn: "স্মার্ট কৃষি অ্যাপ অভিজ্ঞতা",
      }).unwrap();
      setCommentBn("");
      Alert.alert("ধন্যবাদ!", "আপনার রিভিউ হোম পেজে যুক্ত হয়েছে।");
    } catch {
      Alert.alert("ত্রুটি", "রিভিউ জমা দেওয়া যায়নি।");
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Account Card */}
      <View style={[styles.card, SHADOWS.card]}>
        {auth.user ? (
          <>
            <View style={styles.userRow}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={28} color={COLORS.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{auth.user.fullName}</Text>
                <Text style={styles.meta}>
                  {auth.user.phone || auth.user.email} • {auth.user.role}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => {
                dispatch(logout());
                dispatch(baseApi.util.resetApiState());
              }}
              style={[styles.btn, { backgroundColor: COLORS.dangerSoft, marginTop: 12 }]}
            >
              <Text style={[styles.btnText, { color: COLORS.danger }]}>লগআউট করুন</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.name}>কৃষক অ্যাকাউন্টে লগইন করুন</Text>
            <Text style={styles.meta}>
              পছন্দের ফসল সংরক্ষণ ও নিজের রিভিউ দিতে লগইন বা নিবন্ধন করুন।
            </Text>
            <Pressable onPress={() => router.push("/auth")} style={[styles.btn, { marginTop: 12 }]}>
              <Text style={styles.btnText}>লগইন / নতুন অ্যাকাউন্ট</Text>
            </Pressable>
          </>
        )}
      </View>

      {/* Favorites & Farms Summary */}
      {auth.user ? (
        <>
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>
              আমার খামার ({toBnNumber(myFarms.length)}) ও চলমান ফসল ({toBnNumber(myCrops.length)})
            </Text>
            <Text style={styles.meta}>
              অপঠিত সতর্কতা ও নোটিফিকেশন: {toBnNumber(unreadNotifs)}টি
            </Text>
            <View style={styles.rowGap}>
              <Pressable onPress={() => router.push("/(tabs)/farms")} style={[styles.btn, { flex: 1 }]}>
                <Text style={styles.btnText}>খামার ও চাষ শুরু করুন</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push("/notifications")}
                style={[styles.btn, { backgroundColor: COLORS.accent }]}
              >
                <Text style={styles.btnText}>নোটিফিকেশন</Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>পছন্দের ফসল ({toBnNumber(favorites.length)})</Text>
            {favorites.length === 0 ? (
              <Text style={styles.meta}>এখনো কোনো ফসল পছন্দ তালিকাভুক্ত করেননি।</Text>
            ) : (
              <View style={styles.favRow}>
                {favorites.map((c: any) => (
                  <View key={c.slug} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Pressable
                      onPress={() => router.push(`/crop/${c.slug}`)}
                      style={styles.favChip}
                    >
                      <Text style={styles.favChipText}>❤️ {c.nameBn}</Text>
                    </Pressable>
                    <Pressable
                      onPress={async () => {
                        try {
                          const res = await toggleFav(c.slug).unwrap();
                          if (res?.user) dispatch(updateAuthUser(res.user));
                        } catch {}
                      }}
                      accessibilityLabel={`${c.nameBn} সরান`}
                      style={{ padding: 4 }}
                    >
                      <Ionicons name="close-circle" size={18} color={COLORS.danger} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      ) : null}

      {/* Review Card */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>আপনার অভিজ্ঞতা ও রিভিউ দিন</Text>
        <View style={styles.stars}>
          {[1, 2, 3, 4, 5].map((r) => (
            <Pressable key={r} onPress={() => setRating(r)} style={{ padding: 4 }}>
              <Ionicons
                name={r <= rating ? "star" : "star-outline"}
                size={26}
                color={COLORS.accentBright}
              />
            </Pressable>
          ))}
        </View>
        <TextInput
          value={commentBn}
          onChangeText={setCommentBn}
          placeholder="অ্যাপ ও ফসলের তথ্য কেমন লাগছে লিখুন..."
          multiline
          style={styles.textArea}
          placeholderTextColor={COLORS.textMuted}
        />
        <Pressable
          onPress={handleSubmitReview}
          disabled={savingReview}
          style={[styles.btn, { marginTop: 10 }]}
        >
          <Text style={styles.btnText}>রিভিউ জমা দিন</Text>
        </Pressable>
      </View>

      {/* Backend Server Configurator */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>ব্যাকএন্ড সার্ভার সেটিংস (Dev / LAN)</Text>
        <Text style={styles.meta}>
          অ্যান্ড্রয়েড ইমুলেটর: http://10.0.2.2:4000/api/v1 • ওয়েব/iOS: http://127.0.0.1:4000/api/v1
        </Text>
        <TextInput
          value={serverInput}
          onChangeText={setServerInput}
          style={styles.input}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.rowGap}>
          <Pressable onPress={handleSaveServer} style={[styles.btn, { flex: 1 }]}>
            <Text style={styles.btnText}>সার্ভার সেভ</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              const defaultUrl = getDefaultApiBaseUrl();
              dispatch(resetApiBaseUrl());
              dispatch(baseApi.util.resetApiState());
              setServerInput(defaultUrl);
            }}
            style={[styles.btn, { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.borderStrong }]}
          >
            <Text style={[styles.btnText, { color: COLORS.text }]}>রিসেট</Text>
          </Pressable>
        </View>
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
  userRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 17, fontWeight: "800", color: COLORS.text },
  meta: { fontSize: 12.5, color: COLORS.textMuted, marginTop: 3, lineHeight: 18 },
  cardTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text, marginBottom: 4 },
  btn: {
    backgroundColor: COLORS.primary,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
  favRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  favChip: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  favChipText: { fontSize: 13, fontWeight: "700", color: COLORS.primaryDark },
  stars: { flexDirection: "row", marginVertical: 6 },
  textArea: {
    minHeight: 74,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    padding: 10,
    fontSize: 14,
    textAlignVertical: "top",
  },
  input: {
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    marginTop: 8,
    fontSize: 13.5,
  },
  rowGap: { flexDirection: "row", gap: 8, marginTop: 10 },
});
