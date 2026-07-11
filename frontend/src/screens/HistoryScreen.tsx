import React from "react";
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/useTheme";
import { useHistory } from "@/context/HistoryContext";
import { normalizeResult } from "@/services/normalize";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "History">;

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function HistoryScreen({ navigation }: Props) {
  const theme = useTheme();
  const { history, deleteScan, clearHistory } = useHistory();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => {
          // Normalize so pre-F1 records still render with the new schema.
          const result = normalizeResult(item.result);
          const counts = result.dishes.reduce(
            (acc, d) => ((acc[d.overallStatus] = (acc[d.overallStatus] || 0) + 1), acc),
            {} as Record<string, number>
          );
          return (
            <Pressable
              onLongPress={() =>
                Alert.alert("Delete scan", "Remove this scan from history?", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => deleteScan(item.id) },
                ])
              }
              onPress={() =>
                navigation.navigate("Results", {
                  imageUri: item.imageUri,
                  profileNames: item.profileNames,
                  result,
                })
              }
              style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Image source={{ uri: item.imageUri }} style={styles.thumb} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.people, { color: theme.text }]}>
                  {item.profileNames.join(", ")}
                </Text>
                <Text style={[styles.meta, { color: theme.textMuted }]}>
                  {result.dishes.length} dishes · {timeAgo(item.createdAt)}
                </Text>
                <Text style={[styles.meta, { color: theme.textMuted }]}>
                  <Text style={{ color: theme.safe }}>{counts.SAFE || 0} safe</Text> ·{" "}
                  <Text style={{ color: theme.caution }}>{counts.WARNING || 0} warn</Text> ·{" "}
                  <Text style={{ color: theme.avoid }}>{counts.DANGEROUS || 0} danger</Text>
                </Text>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 42 }}>🕘</Text>
            <Text style={{ color: theme.textMuted, marginTop: 8, textAlign: "center" }}>
              No scans yet. Your scanned menus will appear here.
            </Text>
          </View>
        }
        ListFooterComponent={
          history.length > 0 ? (
            <Pressable
              onPress={() =>
                Alert.alert("Clear history", "Delete all saved scans?", [
                  { text: "Cancel", style: "cancel" },
                  { text: "Clear all", style: "destructive", onPress: clearHistory },
                ])
              }
              style={styles.clearButton}
            >
              <Text style={{ color: theme.avoid, fontWeight: "700" }}>Clear all history</Text>
            </Pressable>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 12 },
  thumb: { width: 56, height: 56, borderRadius: 10 },
  people: { fontSize: 16, fontWeight: "700" },
  meta: { fontSize: 13, marginTop: 3 },
  empty: { alignItems: "center", marginTop: 80, paddingHorizontal: 40 },
  clearButton: { alignItems: "center", paddingVertical: 14 },
});
