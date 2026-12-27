import { useRouter } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { baseApi } from "../src/redux/api/baseApi";
import { useLoginMutation, useRegisterMutation } from "../src/redux/features/auth/authApi";
import { setCredentials } from "../src/redux/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";

export default function AuthScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const loc = useAppSelector((s) => s.location);
  const [mode, setMode] = useState<"login" | "register">("login");

  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [login, { isLoading: loggingIn }] = useLoginMutation();
  const [register, { isLoading: registering }] = useRegisterMutation();

  const handleSubmit = async () => {
    try {
      if (mode === "login") {
        const res = await login({ identifier: identifier.trim(), password }).unwrap();
        dispatch(baseApi.util.resetApiState());
        dispatch(setCredentials({ user: res.user, token: res.token }));
        router.replace("/(tabs)");
      } else {
        if (!fullName.trim() || !phone.trim() || password.length < 6) {
          Alert.alert("সঠিক তথ্য দিন", "নাম, মোবাইল নম্বর ও কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।");
          return;
        }
        const res = await register({
          fullName: fullName.trim(),
          phone: phone.trim(),
          password,
          upazilaId: loc.upazilaId,
        }).unwrap();
        dispatch(baseApi.util.resetApiState());
        dispatch(setCredentials({ user: res.user, token: res.token }));
        router.replace("/(tabs)");
      }
    } catch (e: any) {
      Alert.alert("ব্যর্থ", e?.data?.message || "লগইন বা নিবন্ধন সম্পন্ন হয়নি।");
    }
  };

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.seg}>
          <Pressable
            onPress={() => setMode("login")}
            style={[styles.segBtn, mode === "login" && styles.segActive]}
          >
            <Text style={[styles.segText, mode === "login" && styles.segTextActive]}>লগইন</Text>
          </Pressable>
          <Pressable
            onPress={() => setMode("register")}
            style={[styles.segBtn, mode === "register" && styles.segActive]}
          >
            <Text style={[styles.segText, mode === "register" && styles.segTextActive]}>নিবন্ধন</Text>
          </Pressable>
        </View>

        {mode === "register" ? (
          <>
            <Text style={styles.label}>পূর্ণ নাম</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="যেমন: মো: করিম মিয়া"
              style={styles.input}
            />
            <Text style={styles.label}>মোবাইল নম্বর</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="017XXXXXXXX"
              style={styles.input}
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>মোবাইল নম্বর বা ইমেইল</Text>
            <TextInput
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
              placeholder="মোবাইল নম্বর বা ইমেইল লিখুন"
              style={styles.input}
            />
          </>
        )}

        <Text style={styles.label}>পাসওয়ার্ড</Text>
        <TextInput
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="পাসওয়ার্ড লিখুন"
          style={styles.input}
        />

        <Pressable
          onPress={handleSubmit}
          disabled={loggingIn || registering}
          style={styles.submitBtn}
        >
          {loggingIn || registering ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.submitText}>
              {mode === "login" ? "অ্যাকাউন্টে প্রবেশ করুন" : "নতুন কৃষক অ্যাকাউন্ট খুলুন"}
            </Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, paddingTop: 28 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  seg: {
    flexDirection: "row",
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    padding: 4,
    marginBottom: 16,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, alignItems: "center" },
  segActive: { backgroundColor: COLORS.primary },
  segText: { fontSize: 14, fontWeight: "700", color: COLORS.textSecondary },
  segTextActive: { color: COLORS.white },
  label: { fontSize: 13, fontWeight: "700", color: COLORS.textSecondary, marginTop: 12 },
  input: {
    height: 46,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    marginTop: 6,
    fontSize: 14.5,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  submitText: { color: COLORS.white, fontSize: 15, fontWeight: "800" },
});
