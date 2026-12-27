import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { setSelectedLocation } from "../redux/features/location/locationSlice";
import {
  useGetDistrictsQuery,
  useGetDivisionsQuery,
  useGetUpazilasQuery,
  useLazyResolveLocationQuery,
} from "../redux/features/locations/locationsApi";
import { useAppDispatch, useAppSelector } from "../redux/hook";
import { COLORS, RADIUS, SPACING } from "../theme/tokens";

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function LocationModal({ visible, onClose }: Props) {
  const dispatch = useAppDispatch();
  const currentLoc = useAppSelector((s) => s.location);

  const [divId, setDivId] = useState(currentLoc.divisionId || "1");
  const [distId, setDistId] = useState(currentLoc.districtId || "1");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const { data: divsRes } = useGetDivisionsQuery(undefined, { skip: !visible });
  const { data: distsRes, isFetching: loadingDists } = useGetDistrictsQuery(divId, {
    skip: !visible || !divId,
  });
  const { data: upazilasRes, isFetching: loadingUpz } = useGetUpazilasQuery(distId, {
    skip: !visible || !distId,
  });
  const [resolveLocation] = useLazyResolveLocationQuery();

  const divisions = divsRes?.data || [];
  const districts = distsRes?.data || [];
  const upazilas = upazilasRes?.data || [];

  useEffect(() => {
    if (districts.length && !districts.some((d) => d.id === distId)) {
      setDistId(districts[0].id);
    }
  }, [districts, distId]);

  const handleSelectUpazila = async (u: any) => {
    const div = divisions.find((d) => d.id === divId);
    const dist = districts.find((d) => d.id === distId);
    try {
      const resolved = await resolveLocation({ upazilaId: u.id }).unwrap();
      const d = resolved?.data;
      dispatch(
        setSelectedLocation({
          divisionId: d?.division?.id || divId,
          divisionBn: d?.division?.bn_name || div?.bn_name || currentLoc.divisionBn,
          districtId: d?.district?.id || distId,
          districtBn: d?.district?.bn_name || dist?.bn_name || currentLoc.districtBn,
          upazilaId: d?.upazila?.id || u.id,
          upazilaBn: d?.upazila?.bn_name || u.bn_name,
          lat: Number(d?.coordinates?.lat ?? u.lat),
          lon: Number(d?.coordinates?.lon ?? u.lon),
          aezCode: d?.aez?.code,
          aezNameBn: d?.aez?.nameBn,
        }),
      );
    } catch {
      dispatch(
        setSelectedLocation({
          divisionId: divId,
          divisionBn: div?.bn_name || currentLoc.divisionBn,
          districtId: distId,
          districtBn: dist?.bn_name || currentLoc.districtBn,
          upazilaId: u.id,
          upazilaBn: u.bn_name,
          lat: Number(u.lat),
          lon: Number(u.lon),
        }),
      );
    }
    onClose();
  };

  const handleGpsDetect = async () => {
    setGpsError(null);
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setGpsError("লোকেশন অনুমতি দেওয়া হয়নি। নিচে থেকে উপজিলা বাছাই করুন।");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const resolved = await resolveLocation({
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
      }).unwrap();
      const d = resolved?.data;
      if (d?.upazila?.id) {
        dispatch(
          setSelectedLocation({
            divisionId: d.division?.id || "1",
            divisionBn: d.division?.bn_name || "",
            districtId: d.district?.id || "1",
            districtBn: d.district?.bn_name || "",
            upazilaId: d.upazila.id,
            upazilaBn: d.upazila.bn_name,
            lat: Number(d.coordinates?.lat ?? pos.coords.latitude),
            lon: Number(d.coordinates?.lon ?? pos.coords.longitude),
            aezCode: d.aez?.code,
            aezNameBn: d.aez?.nameBn,
          }),
        );
        onClose();
      } else {
        setGpsError("জিপিএস থেকে উপজিলা নির্ণয় করা যায়নি।");
      }
    } catch {
      setGpsError("জিপিএস পাওয়া যায়নি। তালিকা থেকে উপজিলা নির্বাচন করুন।");
    } finally {
      setGpsLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>এলাকা ও উপজিলা নির্বাচন</Text>
            <Text style={styles.subtitle}>সঠিক আবহাওয়া, মাটি ও AEZ অঞ্চলের তথ্য পেতে</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={22} color={COLORS.text} />
          </Pressable>
        </View>

        <View style={styles.gpsBox}>
          <Pressable
            onPress={handleGpsDetect}
            disabled={gpsLoading}
            style={({ pressed }) => [styles.gpsBtn, pressed && { opacity: 0.9 }]}
          >
            {gpsLoading ? (
              <ActivityIndicator color={COLORS.white} size="small" />
            ) : (
              <Ionicons name="navigate" size={18} color={COLORS.white} />
            )}
            <Text style={styles.gpsBtnText}>
              {gpsLoading ? "অবস্থান খোঁজা হচ্ছে..." : "জিপিএস (GPS) দিয়ে বর্তমান উপজিলা খুঁজুন"}
            </Text>
          </Pressable>
          {gpsError ? <Text style={styles.errorText}>{gpsError}</Text> : null}
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 32 }}>
          <Text style={styles.sectionLabel}>১. বিভাগ নির্বাচন করুন</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            {divisions.map((div) => {
              const active = div.id === divId;
              return (
                <Pressable
                  key={div.id}
                  onPress={() => setDivId(div.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{div.bn_name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Text style={styles.sectionLabel}>২. জেলা নির্বাচন করুন</Text>
          {loadingDists ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 12 }} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {districts.map((dist) => {
                const active = dist.id === distId;
                return (
                  <Pressable
                    key={dist.id}
                    onPress={() => setDistId(dist.id)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{dist.bn_name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          <Text style={styles.sectionLabel}>৩. উপজিলায় ট্যাপ করুন</Text>
          {loadingUpz ? (
            <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 20 }} />
          ) : (
            <View style={styles.upazilaGrid}>
              {upazilas.map((u) => {
                const selected = u.id === currentLoc.upazilaId;
                return (
                  <Pressable
                    key={u.id}
                    onPress={() => handleSelectUpazila(u)}
                    style={[styles.upazilaCard, selected && styles.upazilaCardActive]}
                  >
                    <Ionicons
                      name={selected ? "location" : "location-outline"}
                      size={16}
                      color={selected ? COLORS.white : COLORS.primary}
                    />
                    <Text style={[styles.upazilaText, selected && styles.upazilaTextActive]}>
                      {u.bn_name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  title: { fontSize: 18, fontWeight: "700", color: COLORS.text },
  subtitle: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsBox: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    paddingVertical: 13,
    paddingHorizontal: SPACING.md,
  },
  gpsBtnText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  errorText: { color: COLORS.danger, fontSize: 12, marginTop: 6 },
  scroll: { flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.md },
  sectionLabel: {
    fontSize: 13.5,
    fontWeight: "700",
    color: COLORS.textSecondary,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  chipRow: { flexDirection: "row", marginBottom: SPACING.xs },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white },
  upazilaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  upazilaCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: "47%",
  },
  upazilaCardActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primaryDark },
  upazilaText: { fontSize: 13.5, fontWeight: "600", color: COLORS.text },
  upazilaTextActive: { color: COLORS.white },
});
