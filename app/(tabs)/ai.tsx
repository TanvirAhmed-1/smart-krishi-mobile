import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProvenanceBadge } from "../../src/components/ProvenanceBadge";
import { VoiceReadButton } from "../../src/components/VoiceReadButton";
import {
  useAnalyzeDiseaseImageMutation,
  useAskAiMutation,
  useGetAiConversationsQuery,
  type ImageAssetInput,
} from "../../src/redux/features/ai/aiApi";
import { useGetCropsQuery } from "../../src/redux/features/crops/cropsApi";
import { useAppSelector } from "../../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../../src/theme/tokens";

const QUICK_PROMPTS = [
  "আলুর মড়ক রোগের লক্ষণ ও দমন কী?",
  "বোরো ধানে কখন ও কতটুকু ইউরিয়া সার দেব?",
  "টমেটোর পাতা কোঁকড়ানো রোগের সমাধান",
  "এই মৌসুমে আমার উপজিলায় কোন ফসল বেশি লাভজনক?",
];

export default function AiAndDiseaseScreen() {
  const loc = useAppSelector((s) => s.location);
  const [mode, setMode] = useState<"chat" | "scan">("chat");
  const [question, setQuestion] = useState("");
  const [selectedCropSlug, setSelectedCropSlug] = useState("potato");
  const [pickedAsset, setPickedAsset] = useState<ImageAssetInput | null>(null);

  const cropsQ = useGetCropsQuery();
  const convQ = useGetAiConversationsQuery();
  const [askAi, { isLoading: asking }] = useAskAiMutation();
  const [analyzeImage, { data: scanRes, isLoading: scanning }] = useAnalyzeDiseaseImageMutation();

  const crops = (cropsQ.data?.data || []).slice(0, 15);
  const conversations = convQ.data?.data || [];

  const handleAsk = async (text?: string) => {
    const q = (text ?? question).trim();
    if (!q) return;
    try {
      await askAi({
        question: q,
        upazilaId: loc.upazilaId,
        cropSlug: selectedCropSlug || undefined,
      }).unwrap();
      if (!text) setQuestion("");
    } catch {
      Alert.alert("ত্রুটি", "AI উত্তর আনতে সমস্যা হয়েছে।");
    }
  };

  const pickImage = async (fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert("অনুমতি প্রয়োজন", "ছবি তোলার জন্য ক্যামেরার অনুমতি দিন।");
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0];
          setPickedAsset({ uri: a.uri, fileName: a.fileName, mimeType: a.mimeType });
        }
      } else {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0];
          setPickedAsset({ uri: a.uri, fileName: a.fileName, mimeType: a.mimeType });
        }
      }
    } catch {
      Alert.alert("ত্রুটি", "ছবি নির্বাচন করা যায়নি।");
    }
  };

  const handleScanUpload = async () => {
    if (!pickedAsset) {
      Alert.alert("ছবি দিন", "অনুগ্রহ করে আক্রান্ত পাতার একটি ছবি তুলুন বা গ্যালারি থেকে নিন।");
      return;
    }
    try {
      await analyzeImage({
        asset: pickedAsset,
        cropSlug: selectedCropSlug,
        upazilaId: loc.upazilaId,
      }).unwrap();
    } catch {
      Alert.alert("ত্রুটি", "রোগ বিশ্লেষণ করা যায়নি। ব্যাকএন্ড সংযোগ পরীক্ষা করুন।");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>বাংলা AI কৃষিবিদ ও রোগ স্ক্যান</Text>
        <View style={styles.segmentWrap}>
          <Pressable
            onPress={() => setMode("chat")}
            style={[styles.segmentBtn, mode === "chat" && styles.segmentBtnActive]}
          >
            <Ionicons
              name="chatbubbles"
              size={16}
              color={mode === "chat" ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[styles.segmentText, mode === "chat" && styles.segmentTextActive]}>
              AI পরামর্শ চ্যাট
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode("scan")}
            style={[styles.segmentBtn, mode === "scan" && styles.segmentBtnActive]}
          >
            <Ionicons
              name="camera"
              size={16}
              color={mode === "scan" ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[styles.segmentText, mode === "scan" && styles.segmentTextActive]}>
              ছবিতে রোগ শনাক্ত
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {mode === "chat" ? (
          <>
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>
                সরাসরি বাংলায় প্রশ্ন করুন ({loc.upazilaBn})
              </Text>
              <TextInput
                value={question}
                onChangeText={setQuestion}
                placeholder="ফসল, সার, সেচ বা রোগ সম্পর্কে লিখুন..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                style={styles.chatInput}
              />
              <Pressable
                onPress={() => handleAsk()}
                disabled={asking}
                style={styles.primaryBtn}
              >
                {asking ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="send" size={16} color={COLORS.white} />
                    <Text style={styles.primaryBtnText}>জিজ্ঞাসা করুন</Text>
                  </>
                )}
              </Pressable>

              <Text style={styles.quickLabel}>দ্রুত প্রশ্ন ট্যাপ করুন:</Text>
              <View style={styles.quickWrap}>
                {QUICK_PROMPTS.map((q) => (
                  <Pressable key={q} onPress={() => handleAsk(q)} style={styles.quickChip}>
                    <Text style={styles.quickChipText}>{q}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {conversations.map((c: any, idx: number) => (
              <View key={c._id || idx} style={[styles.convCard, SHADOWS.card]}>
                <View style={styles.userBubble}>
                  <Text style={styles.userQ}>আপনি: {c.question}</Text>
                </View>
                <View style={styles.aiBubble}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <Text style={styles.aiMode}>
                      🤖 {c.mode === "GEMINI_GROUNDED" ? "Gemini Grounded AI" : "Verified Agri Knowledge"}
                    </Text>
                    <VoiceReadButton text={c.answerBn || ""} compact />
                  </View>
                  <Text style={styles.aiA}>{c.answerBn}</Text>
                </View>
              </View>
            ))}
          </>
        ) : (
          <>
            <View style={[styles.card, SHADOWS.card]}>
              <Text style={styles.cardTitle}>১. ফসল নির্বাচন করুন</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {crops.map((c: any) => (
                  <Pressable
                    key={c.slug}
                    onPress={() => setSelectedCropSlug(c.slug)}
                    style={[styles.pill, selectedCropSlug === c.slug && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, selectedCropSlug === c.slug && styles.pillTextActive]}>
                      {c.nameBn}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Text style={[styles.cardTitle, { marginTop: 14 }]}>২. আক্রান্ত পাতার ছবি দিন</Text>
              <View style={styles.pickerRow}>
                <Pressable onPress={() => pickImage(true)} style={styles.pickerBtn}>
                  <Ionicons name="camera" size={22} color={COLORS.primary} />
                  <Text style={styles.pickerText}>ক্যামেরা</Text>
                </Pressable>
                <Pressable onPress={() => pickImage(false)} style={styles.pickerBtn}>
                  <Ionicons name="images" size={22} color={COLORS.accent} />
                  <Text style={styles.pickerText}>গ্যালারি</Text>
                </Pressable>
              </View>

              {pickedAsset ? (
                <Image
                  source={{ uri: pickedAsset.uri }}
                  style={styles.previewImg}
                  contentFit="cover"
                />
              ) : null}

              <Pressable
                onPress={handleScanUpload}
                disabled={scanning}
                style={[styles.primaryBtn, { marginTop: 14 }]}
              >
                {scanning ? (
                  <ActivityIndicator color={COLORS.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="scan" size={18} color={COLORS.white} />
                    <Text style={styles.primaryBtnText}>Cloudinary + AI বিশ্লেষণ করুন</Text>
                  </>
                )}
              </Pressable>
            </View>

            {scanRes?.data ? (
              <View style={[styles.card, SHADOWS.card]}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Text style={[styles.cardTitle, { flex: 1 }]}>বিশ্লেষণ ফলাফল — {scanRes.data.cropNameBn}</Text>
                  <VoiceReadButton
                    text={`${scanRes.data.cropNameBn} রোগ বিশ্লেষণ: ${scanRes.data.analysisBn}। ${(scanRes.data.verifiedDiseases || [])
                      .map((d: any) => `${d.nameBn}। লক্ষণ: ${d.symptomsBn}। সমাধান: ${d.ipmBn}`)
                      .join(" ")}`}
                    compact
                  />
                </View>
                <Text style={styles.aiA}>{scanRes.data.analysisBn}</Text>
                {scanRes.data.verifiedDiseases?.length ? (
                  <View style={{ marginTop: 10, gap: 8 }}>
                    {scanRes.data.verifiedDiseases.map((d: any, i: number) => (
                      <View key={i} style={styles.diseaseItem}>
                        <Text style={styles.disName}>🦠 {d.nameBn}</Text>
                        <Text style={styles.disMeta}>লক্ষণ: {d.symptomsBn}</Text>
                        <Text style={styles.disIpm}>সমাধান (IPM): {d.ipmBn}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                <Text style={styles.disclaimer}>{scanRes.data.disclaimerBn}</Text>
                <ProvenanceBadge provenance={scanRes.provenance} />
              </View>
            ) : null}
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
  scrollContent: { padding: SPACING.lg, gap: 14, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: { fontSize: 15.5, fontWeight: "800", color: COLORS.text },
  chatInput: {
    minHeight: 74,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.background,
    padding: 12,
    marginTop: 10,
    fontSize: 14,
    color: COLORS.text,
    textAlignVertical: "top",
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    height: 46,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  primaryBtnText: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
  quickLabel: { fontSize: 12, fontWeight: "700", color: COLORS.textMuted, marginTop: 12 },
  quickWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 },
  quickChip: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickChipText: { fontSize: 12, color: COLORS.primaryDark, fontWeight: "600" },
  convCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  userBubble: {
    backgroundColor: COLORS.primaryTint,
    padding: 10,
    borderRadius: RADIUS.md,
  },
  userQ: { fontSize: 13.5, fontWeight: "700", color: COLORS.primaryDark },
  aiBubble: { padding: 4 },
  aiMode: { fontSize: 11, fontWeight: "800", color: COLORS.accent, marginBottom: 4 },
  aiA: { fontSize: 13.5, color: COLORS.textSecondary, lineHeight: 20, marginTop: 4 },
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
  pickerRow: { flexDirection: "row", gap: 10, marginTop: 10 },
  pickerBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: RADIUS.lg,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.borderStrong,
    backgroundColor: COLORS.surfaceAlt,
  },
  pickerText: { fontSize: 14, fontWeight: "700", color: COLORS.text },
  previewImg: {
    width: "100%",
    height: 200,
    borderRadius: RADIUS.lg,
    marginTop: 12,
  },
  diseaseItem: {
    backgroundColor: COLORS.dangerSoft,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 3,
  },
  disName: { fontSize: 14, fontWeight: "800", color: COLORS.danger },
  disMeta: { fontSize: 12.5, color: COLORS.text },
  disIpm: { fontSize: 12.5, color: COLORS.primaryDark, fontWeight: "700" },
  disclaimer: { fontSize: 11.5, color: COLORS.warning, marginTop: 10 },
});
