import React, { useMemo, useState } from "react";
import { FlatList, Image, Pressable, Share, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/useTheme";
import { DishCard } from "@/components/DishCard";
import { Chip } from "@/components/Chip";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import type { Status } from "@/types";

type Props = NativeStackScreenProps<RootStackParamList, "Results">;

type Filter = Status | "ALL";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "SAFE", label: "Safe" },
  { value: "WARNING", label: "Warning" },
  { value: "DANGEROUS", label: "Danger" },
];

export default function ResultsScreen({ route, navigation }: Props) {
  const theme = useTheme();
  const { imageUri, profileNames, result } = route.params;
  const [filter, setFilter] = useState<Filter>("ALL");

  const dishes = useMemo(
    () => (filter === "ALL" ? result.dishes : result.dishes.filter((d) => d.overallStatus === filter)),
    [filter, result.dishes]
  );

  const counts = useMemo(
    () =>
      result.dishes.reduce(
        (acc, d) => {
          acc[d.overallStatus] += 1;
          return acc;
        },
        { SAFE: 0, WARNING: 0, DANGEROUS: 0 } as Record<Status, number>
      ),
    [result.dishes]
  );

  async function shareSafeList() {
    const safe = result.dishes.filter((d) => d.overallStatus === "SAFE").map((d) => `• ${d.dish}`);
    const body =
      safe.length > 0
        ? `MenuSafe AI — dishes likely safe for ${profileNames.join(", ")}:\n\n${safe.join(
            "\n"
          )}\n\n(Always confirm with restaurant staff.)`
        : `MenuSafe AI didn't find any clearly-safe dishes here — verify options with staff.`;
    await Share.share({ message: body });
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={dishes}
        keyExtractor={(item, i) => `${item.dish}-${i}`}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <View style={styles.summaryRow}>
              <Image source={{ uri: imageUri }} style={styles.thumb} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.forLabel, { color: theme.textMuted }]}>
                  Results for {profileNames.join(", ")}
                </Text>
                <Text style={[styles.counts, { color: theme.text }]}>
                  <Text style={{ color: theme.safe }}>{counts.SAFE} safe</Text> ·{" "}
                  <Text style={{ color: theme.caution }}>{counts.WARNING} warn</Text> ·{" "}
                  <Text style={{ color: theme.avoid }}>{counts.DANGEROUS} danger</Text>
                </Text>
                <Pressable onPress={shareSafeList}>
                  <Text style={[styles.share, { color: theme.primary }]}>⇪ Share safe list</Text>
                </Pressable>
              </View>
            </View>

            {result.wasTranslated && (
              <View style={[styles.translateBox, { backgroundColor: theme.cautionBg }]}>
                <Text style={[styles.translateText, { color: theme.text }]}>
                  🌍 Travel mode: menu detected in {result.detectedLanguage} and translated to English.
                  Original dish names are shown under each item.
                </Text>
              </View>
            )}

            {result.restaurantNotes ? (
              <View style={[styles.notesBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.notesText, { color: theme.text }]}>{result.restaurantNotes}</Text>
              </View>
            ) : null}

            <Pressable
              onPress={() => navigation.navigate("Waiter", { result, profileNames })}
              style={[styles.waiterButton, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.waiterButtonText, { color: theme.primaryText }]}>
                💬 Ask the AI Waiter
              </Text>
            </Pressable>

            <View style={styles.filterRow}>
              {FILTERS.map((f) => (
                <Chip
                  key={f.value}
                  label={f.label}
                  selected={filter === f.value}
                  onPress={() => setFilter(f.value)}
                />
              ))}
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <DishCard
            dish={item}
            index={index}
            onShowQuestion={(question, dishName) =>
              navigation.navigate("QuestionCard", { question, dish: dishName })
            }
          />
        )}
        ListEmptyComponent={
          <Text style={{ color: theme.textMuted, textAlign: "center", marginTop: 20 }}>
            No dishes in this category.
          </Text>
        }
        ListFooterComponent={
          <Text style={[styles.disclaimer, { color: theme.textMuted }]}>
            This analysis is based on available menu information and AI inference. Always confirm
            allergies with restaurant staff before ordering.
          </Text>
        }
      />
      <Pressable
        onPress={() => navigation.popToTop()}
        style={[styles.scanAgainButton, { backgroundColor: theme.primary }]}
      >
        <Text style={{ color: theme.primaryText, fontWeight: "700", fontSize: 15 }}>
          Scan another menu
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 20, paddingBottom: 90 },
  summaryRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  thumb: { width: 64, height: 64, borderRadius: 12 },
  forLabel: { fontSize: 12, fontWeight: "600", textTransform: "uppercase" },
  counts: { fontSize: 15, fontWeight: "700", marginTop: 2 },
  share: { fontSize: 13, fontWeight: "700", marginTop: 4 },
  translateBox: { borderRadius: 14, padding: 12, marginBottom: 12 },
  translateText: { fontSize: 13, lineHeight: 19 },
  notesBox: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 },
  notesText: { fontSize: 13, lineHeight: 19 },
  waiterButton: { borderRadius: 14, paddingVertical: 14, alignItems: "center", marginBottom: 14 },
  waiterButtonText: { fontSize: 15, fontWeight: "700" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 4 },
  disclaimer: { fontSize: 11, textAlign: "center", marginTop: 8, lineHeight: 16 },
  scanAgainButton: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 20,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },
});
