import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/useTheme";
import type { Confidence } from "@/types";

/**
 * A small pill showing how sure the AI is. The visual weight scales with
 * confidence: HIGH is solid/dark, MEDIUM is filled-muted, LOW is a light outline.
 */
export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const theme = useTheme();

  const style =
    confidence === "HIGH"
      ? { backgroundColor: theme.text, borderColor: theme.text, color: theme.background }
      : confidence === "MEDIUM"
        ? { backgroundColor: theme.border, borderColor: theme.border, color: theme.text }
        : { backgroundColor: "transparent", borderColor: theme.textMuted, color: theme.textMuted };

  return (
    <View style={[styles.pill, { backgroundColor: style.backgroundColor, borderColor: style.borderColor }]}>
      <Text style={[styles.text, { color: style.color }]}>{confidence}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: { fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },
});
