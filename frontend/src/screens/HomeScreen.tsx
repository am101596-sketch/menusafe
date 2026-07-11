import React from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { home } from "@/theme/colors";
import { useProfiles } from "@/context/ProfileContext";
import { useMenuScan } from "@/hooks/useMenuScan";
import { FallingLeaves } from "@/components/FallingLeaves";
import { TreeHero } from "@/components/TreeHero";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { profiles, selectedIds, selectedProfiles, toggleSelected } = useProfiles();
  const { scanning, scanFrom } = useMenuScan();

  const treeWidth = Math.min(width * 0.86, 360);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[home.skyTop, home.skyMid, home.skyBottom]}
        style={StyleSheet.absoluteFill}
      />
      {/* Sun */}
      <View style={[styles.sun, { top: insets.top + 20, right: 28 }]} />
      <FallingLeaves width={width} height={height} count={16} />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brand}>AllergyLens</Text>
            <Text style={styles.tagline}>Eat out, worry less 🌿</Text>
          </View>
          <View style={styles.topActions}>
            <RoundButton label="🕘" onPress={() => navigation.navigate("History")} />
            <RoundButton label="📖" onPress={() => navigation.navigate("Glossary")} />
          </View>
        </View>

        {/* Tree hero with scan button on the trunk */}
        <View style={styles.treeWrap}>
          <TreeHero
            width={treeWidth}
            scanning={scanning}
            onScanPress={() => scanFrom("camera")}
          />
        </View>

        {/* Choose-from-photos + who we're scanning for */}
        <View style={styles.panel}>
          <Text style={styles.panelLabel}>SCANNING FOR</Text>
          <View style={styles.peopleRow}>
            {profiles.map((p) => {
              const on = selectedIds.includes(p.id);
              return (
                <Pressable
                  key={p.id}
                  onPress={() => toggleSelected(p.id)}
                  style={[styles.personChip, on && styles.personChipOn]}
                >
                  <Text style={styles.personEmoji}>{p.emoji}</Text>
                  <Text style={[styles.personName, on && styles.personNameOn]}>
                    {p.personName}
                  </Text>
                  {on && <Text style={styles.check}>✓</Text>}
                </Pressable>
              );
            })}
            <Pressable
              onPress={() => navigation.navigate("ProfileList")}
              style={[styles.personChip, styles.addChip]}
            >
              <Text style={styles.personName}>＋ Manage</Text>
            </Pressable>
          </View>
          {selectedProfiles.length > 1 && (
            <Text style={styles.multiHint}>
              Multi-person mode: we'll highlight dishes safe for all {selectedProfiles.length}.
            </Text>
          )}

          <Pressable
            onPress={() => scanFrom("library")}
            disabled={scanning}
            style={styles.libraryButton}
          >
            <Text style={styles.libraryButtonText}>🖼️  Choose menu from photos</Text>
          </Pressable>
        </View>

        <Text style={styles.disclaimer}>
          Analysis is based on menu info and AI inference. Always confirm allergies with restaurant
          staff before ordering.
        </Text>
      </ScrollView>
    </View>
  );
}

function RoundButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.roundButton}>
      <Text style={{ fontSize: 18 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  sun: {
    position: "absolute",
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: home.sun,
    shadowColor: home.sun,
    shadowOpacity: 0.9,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 0 },
  },
  content: { paddingHorizontal: 20, minHeight: "100%" },
  topBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  brand: { fontSize: 28, fontWeight: "900", color: "#1F2937", letterSpacing: -0.5 },
  tagline: { fontSize: 14, fontWeight: "600", color: "#374151", marginTop: 2 },
  topActions: { flexDirection: "row" },
  roundButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  treeWrap: { alignItems: "center", marginTop: 6, marginBottom: 4 },
  panel: {
    backgroundColor: "rgba(255,255,255,0.72)",
    borderRadius: 24,
    padding: 18,
    marginTop: 8,
  },
  panelLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#6B7280",
    marginBottom: 10,
  },
  peopleRow: { flexDirection: "row", flexWrap: "wrap" },
  personChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  personChipOn: { borderColor: "#10B981", backgroundColor: "#ECFDF5" },
  addChip: { backgroundColor: "rgba(255,255,255,0.6)" },
  personEmoji: { fontSize: 16, marginRight: 6 },
  personName: { fontSize: 14, fontWeight: "700", color: "#374151" },
  personNameOn: { color: "#047857" },
  check: { marginLeft: 6, color: "#10B981", fontWeight: "900" },
  multiHint: { fontSize: 12, color: "#4B5563", marginTop: 2, marginBottom: 6 },
  libraryButton: {
    marginTop: 10,
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: "center",
  },
  libraryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  disclaimer: {
    fontSize: 11,
    lineHeight: 16,
    color: "#4B5563",
    textAlign: "center",
    marginTop: 18,
    paddingHorizontal: 8,
  },
});
