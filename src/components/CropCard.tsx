import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, RADIUS, SHADOWS, SPACING } from "../theme/tokens";
import { SEASON_LABELS_BN, toBnNumber } from "../utils/formatters";

interface CropCardProps {
  crop: any;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  compact?: boolean;
}

export function CropCard({ crop, onPress, isFavorite, onToggleFavorite, compact }: CropCardProps) {
  const duration =
    crop.durationDays?.min && crop.durationDays?.max
      ? `${toBnNumber(crop.durationDays.min)}–${toBnNumber(crop.durationDays.max)} দিন`
      : null;
  const yieldTxt =
    crop.expectedYieldTonPerHa?.min && crop.expectedYieldTonPerHa?.max
      ? `${toBnNumber(crop.expectedYieldTonPerHa.min)}–${toBnNumber(crop.expectedYieldTonPerHa.max)} টন/হেক্টর`
      : null;
  const diseaseCount = crop.diseases?.length || 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCompact,
        SHADOWS.card,
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={styles.imageWrap}>
        {crop.imageUrl ? (
          <Image
            source={{ uri: crop.imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={250}
          />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name="leaf" size={32} color={COLORS.primary} />
          </View>
        )}
        <View style={styles.catBadge}>
          <Text style={styles.catText} numberOfLines={1}>
            {crop.categoryBn || crop.category || "ফসল"}
          </Text>
        </View>
        {onToggleFavorite && (
          <Pressable onPress={onToggleFavorite} hitSlop={8} style={styles.favBtn}>
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={18}
              color={isFavorite ? COLORS.danger : COLORS.white}
            />
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        <Text style={styles.nameBn} numberOfLines={1}>
          {crop.nameBn}
        </Text>
        <Text style={styles.nameEn} numberOfLines={1}>
          {crop.nameEn}
        </Text>

        <View style={styles.seasonRow}>
          {(crop.seasons || []).slice(0, 2).map((s: string) => (
            <View key={s} style={styles.seasonPill}>
              <Text style={styles.seasonText}>{SEASON_LABELS_BN[s]?.split(" ")[0] || s}</Text>
            </View>
          ))}
        </View>

        <View style={styles.metaFooter}>
          {yieldTxt ? (
            <View style={styles.metaItem}>
              <Ionicons name="trending-up" size={12} color={COLORS.primary} />
              <Text style={styles.metaText} numberOfLines={1}>
                {yieldTxt}
              </Text>
            </View>
          ) : null}
          {duration ? (
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={12} color={COLORS.accent} />
              <Text style={styles.metaText}>{duration}</Text>
            </View>
          ) : null}
          {diseaseCount > 0 ? (
            <View style={styles.metaItem}>
              <Ionicons name="medkit-outline" size={12} color={COLORS.danger} />
              <Text style={styles.metaText}>{toBnNumber(diseaseCount)}টি রোগ তথ্য</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  cardCompact: {
    width: 195,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
    marginRight: SPACING.md,
  },
  imageWrap: {
    height: 120,
    backgroundColor: COLORS.primarySoft,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  catBadge: {
    position: "absolute",
    left: 8,
    bottom: 8,
    backgroundColor: "rgba(6, 78, 59, 0.85)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    maxWidth: "75%",
  },
  catText: {
    color: COLORS.white,
    fontSize: 10.5,
    fontWeight: "700",
  },
  favBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(15, 36, 25, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: SPACING.md,
    gap: 4,
  },
  nameBn: {
    fontSize: 15.5,
    fontWeight: "700",
    color: COLORS.text,
  },
  nameEn: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  seasonRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  seasonPill: {
    backgroundColor: COLORS.primaryTint,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  seasonText: {
    fontSize: 10.5,
    fontWeight: "600",
    color: COLORS.primaryDark,
  },
  metaFooter: {
    marginTop: 6,
    gap: 3,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: "500",
  },
});
