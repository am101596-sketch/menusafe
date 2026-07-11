import React, { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { useTheme } from "@/theme/useTheme";
import { GLOSSARY } from "@/constants/glossary";

export default function GlossaryScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.hides.toLowerCase().includes(q) ||
        e.note.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <Text style={[styles.intro, { color: theme.textMuted }]}>
          Menu words that secretly signal an allergen.
        </Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search terms or allergens…"
          placeholderTextColor={theme.textMuted}
          style={[styles.search, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.term}
        contentContainerStyle={{ padding: 16, paddingTop: 4 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.term, { color: theme.text }]}>{item.term}</Text>
              <View style={[styles.pill, { backgroundColor: theme.avoidBg }]}>
                <Text style={[styles.pillText, { color: theme.avoid }]}>{item.hides}</Text>
              </View>
            </View>
            <Text style={[styles.note, { color: theme.textMuted }]}>{item.note}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  intro: { fontSize: 13, marginBottom: 10 },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  term: { fontSize: 16, fontWeight: "700", flex: 1 },
  pill: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4, marginLeft: 8 },
  pillText: { fontSize: 12, fontWeight: "700" },
  note: { fontSize: 13, marginTop: 6, lineHeight: 19 },
});
