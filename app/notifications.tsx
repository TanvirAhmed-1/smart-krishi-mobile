import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { ProvenanceBadge } from "../src/components/ProvenanceBadge";
import { VoiceReadButton } from "../src/components/VoiceReadButton";
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from "../src/redux/features/notifications/notificationsApi";
import { useAppSelector } from "../src/redux/hook";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../src/theme/tokens";

export default function NotificationsScreen() {
  const loc = useAppSelector((s) => s.location);
  const notifQ = useGetNotificationsQuery(loc.upazilaId);
  const [markRead] = useMarkNotificationReadMutation();

  const items = notifQ.data?.data?.notifications || [];

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={notifQ.isFetching} onRefresh={() => { notifQ.refetch(); }} />}
    >
      <ProvenanceBadge provenance={notifQ.data?.provenance} />
      {notifQ.isLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 32 }} />
      ) : items.length === 0 ? (
        <View style={[styles.card, SHADOWS.card, { alignItems: "center", paddingVertical: 32 }]}>
          <Ionicons name="notifications-off-outline" size={38} color={COLORS.textMuted} />
          <Text style={styles.empty}>কোনো সতর্কতা বা বার্তা নেই</Text>
        </View>
      ) : (
        items.map((n: any) => {
          const isWarn = n.severity === "critical" || n.severity === "warning";
          const transient =
            String(n._id).startsWith("wx-") ||
            String(n._id).startsWith("task-") ||
            String(n._id).startsWith("fav-");
          return (
            <View
              key={n._id}
              style={[
                styles.card,
                SHADOWS.card,
                isWarn && { borderColor: "#FCD34D", backgroundColor: "#FFFBEB" },
              ]}
            >
              <View style={styles.row}>
                <Ionicons
                  name={n.category === "weather" ? "rainy" : n.category === "task" ? "checkbox" : "notifications"}
                  size={20}
                  color={isWarn ? COLORS.accent : COLORS.primary}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>{n.titleBn}</Text>
                  <Text style={styles.msg}>{n.messageBn}</Text>
                </View>
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                <VoiceReadButton text={`${n.titleBn}। ${n.messageBn}`} compact />
                {!n.read && !transient ? (
                  <Pressable onPress={() => markRead(n._id)} style={styles.readBtn}>
                    <Text style={styles.readText}>পঠিত হিসেবে চিহ্নিত করুন</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: 12, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  title: { fontSize: 15, fontWeight: "800", color: COLORS.text },
  msg: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 19 },
  empty: { fontSize: 14, color: COLORS.textMuted, marginTop: 8 },
  readBtn: { marginTop: 10, alignSelf: "flex-end", paddingHorizontal: 10, paddingVertical: 4 },
  readText: { fontSize: 12, fontWeight: "700", color: COLORS.primary },
});
