import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from "react-native";
import { useTheme } from "@/theme/useTheme";
import {
  REASONING_LABEL,
  STATUS_ICON,
  STATUS_LABEL,
  STATUS_TONE,
  Tone,
} from "@/theme/colors";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";
import type { DishAnalysis, PersonDishResult } from "@/types";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const TONE_BG: Record<Tone, "safeBg" | "cautionBg" | "avoidBg"> = {
  safe: "safeBg",
  caution: "cautionBg",
  avoid: "avoidBg",
};

const REASONING_ICON: Record<string, string> = {
  EXPLICIT_INGREDIENT: "📋",
  LIKELY_INFERENCE: "🔎",
  SHARED_EQUIPMENT_RISK: "♨️",
  NONE: "",
};

export function DishCard({
  dish,
  index,
  onShowQuestion,
}: {
  dish: DishAnalysis;
  index: number;
  onShowQuestion: (question: string, dishName: string) => void;
}) {
  const theme = useTheme();
  const [expanded, setExpanded] = useState(false);

  const tone = STATUS_TONE[dish.overallStatus];
  const accent = theme[tone];
  const accentBg = theme[TONE_BG[tone]];

  const enter = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 360,
      delay: Math.min(index, 8) * 55,
      useNativeDriver: true,
    }).start();
  }, [enter, index]);

  function toggle() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((e) => !e);
  }

  const single = dish.perPerson.length === 1 ? dish.perPerson[0] : null;

  return (
    <Animated.View
      style={{
        opacity: enter,
        transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
      }}
    >
      <Pressable
        onPress={toggle}
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}
      >
        <View style={styles.headerRow}>
          <View style={[styles.badge, { backgroundColor: accentBg }]}>
            <Text style={[styles.badgeIcon, { color: accent }]}>{STATUS_ICON[dish.overallStatus]}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.dishName, { color: theme.text }]}>{dish.dish}</Text>
            {dish.originalDish ? (
              <Text style={[styles.originalName, { color: theme.textMuted }]}>{dish.originalDish}</Text>
            ) : null}
            <View style={styles.statusLine}>
              <Text style={[styles.statusLabel, { color: accent }]}>
                {STATUS_LABEL[dish.overallStatus]}
              </Text>
              {single && <ConfidenceBadge confidence={single.confidence} />}
              {single && single.reasoningType !== "NONE" && (
                <Text style={[styles.reasonInline, { color: theme.textMuted }]}>
                  {REASONING_ICON[single.reasoningType]} {REASONING_LABEL[single.reasoningType]}
                </Text>
              )}
            </View>
          </View>
          <Text style={[styles.chevron, { color: theme.textMuted }]}>{expanded ? "▲" : "▼"}</Text>
        </View>

        {single && !expanded && single.explanation ? (
          <Text style={[styles.previewExplanation, { color: theme.textMuted }]} numberOfLines={2}>
            {single.explanation}
          </Text>
        ) : null}

        {expanded && (
          <View style={styles.details}>
            {dish.perPerson.map((p, i) => (
              <PersonBlock
                key={i}
                person={p}
                showName={dish.perPerson.length > 1}
                onShowQuestion={() => p.clarifyingQuestion && onShowQuestion(p.clarifyingQuestion, dish.dish)}
                theme={theme}
              />
            ))}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

function PersonBlock({
  person,
  showName,
  onShowQuestion,
  theme,
}: {
  person: PersonDishResult;
  showName: boolean;
  onShowQuestion: () => void;
  theme: ReturnType<typeof useTheme>;
}) {
  const tone = STATUS_TONE[person.status];
  const accent = theme[tone];

  return (
    <View style={[styles.personBlock, { borderTopColor: theme.border }]}>
      {showName && (
        <View style={styles.personHeader}>
          <Text style={[styles.personName, { color: theme.text }]}>{person.personName}</Text>
          <Text style={[styles.personStatus, { color: accent }]}>{STATUS_LABEL[person.status]}</Text>
        </View>
      )}

      <View style={styles.metaRow}>
        <ConfidenceBadge confidence={person.confidence} />
        {person.reasoningType !== "NONE" && (
          <View style={[styles.reasonChip, { backgroundColor: theme.background, borderColor: theme.border }]}>
            <Text style={[styles.reasonChipText, { color: theme.textMuted }]}>
              {REASONING_ICON[person.reasoningType]} {REASONING_LABEL[person.reasoningType]}
            </Text>
          </View>
        )}
      </View>

      {person.explanation ? (
        <Text style={[styles.explanation, { color: theme.text }]}>{person.explanation}</Text>
      ) : null}

      {person.flaggedIngredients.length > 0 && (
        <Text style={[styles.flagged, { color: theme.textMuted }]}>
          Flagged: {person.flaggedIngredients.join(", ")}
        </Text>
      )}

      {person.clarifyingQuestion ? (
        <Pressable
          onPress={onShowQuestion}
          style={[styles.askBox, { backgroundColor: theme.cautionBg }]}
        >
          <Text style={[styles.askText, { color: theme.text }]}>
            🗣️ Ask your server: {person.clarifyingQuestion}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 12 },
  headerRow: { flexDirection: "row", alignItems: "center" },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  badgeIcon: { fontSize: 18, fontWeight: "800" },
  dishName: { fontSize: 16, fontWeight: "700" },
  originalName: { fontSize: 13, fontStyle: "italic", marginTop: 1 },
  statusLine: { flexDirection: "row", alignItems: "center", marginTop: 4, flexWrap: "wrap", gap: 8 },
  statusLabel: { fontSize: 13, fontWeight: "800" },
  reasonInline: { fontSize: 12, fontWeight: "600" },
  chevron: { fontSize: 12, marginLeft: 8 },
  previewExplanation: { fontSize: 13, lineHeight: 18, marginTop: 10 },
  details: { marginTop: 4 },
  personBlock: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, marginTop: 8 },
  personHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  personName: { fontSize: 15, fontWeight: "800" },
  personStatus: { fontSize: 13, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  reasonChip: { borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  reasonChipText: { fontSize: 12, fontWeight: "600" },
  explanation: { fontSize: 14, lineHeight: 20 },
  flagged: { fontSize: 13, marginTop: 6 },
  askBox: { borderRadius: 10, padding: 10, marginTop: 10 },
  askText: { fontSize: 13, lineHeight: 19, fontWeight: "600" },
});
