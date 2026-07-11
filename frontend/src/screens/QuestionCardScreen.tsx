import React from "react";
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "QuestionCard">;

/**
 * Full-screen, high-contrast question meant to be turned toward restaurant staff.
 * Deliberately its own bold theme (not the app theme) for maximum readability.
 */
export default function QuestionCardScreen({ route, navigation }: Props) {
  const insets = useSafeAreaInsets();
  const { question, dish } = route.params;

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <Text style={styles.label}>PLEASE ASK</Text>
        {dish ? <Text style={styles.dish}>About: {dish}</Text> : null}
        <Text style={styles.question}>{question}</Text>
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 16 }]}>
        <Pressable
          onPress={() => Share.share({ message: question })}
          style={[styles.button, styles.secondary]}
        >
          <Text style={styles.secondaryText}>Share / Copy</Text>
        </Pressable>
        <Pressable onPress={() => navigation.goBack()} style={[styles.button, styles.primary]}>
          <Text style={styles.primaryText}>Done</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 28 },
  label: { fontSize: 15, fontWeight: "800", letterSpacing: 3, color: "#10B981", textAlign: "center" },
  dish: { fontSize: 16, fontWeight: "600", color: "#6B7280", textAlign: "center", marginTop: 12 },
  question: {
    fontSize: 34,
    fontWeight: "800",
    color: "#111827",
    textAlign: "center",
    lineHeight: 44,
    marginTop: 24,
  },
  actions: { flexDirection: "row", paddingHorizontal: 20, gap: 12 },
  button: { flex: 1, borderRadius: 16, paddingVertical: 16, alignItems: "center" },
  primary: { backgroundColor: "#111827" },
  primaryText: { color: "#FFFFFF", fontWeight: "800", fontSize: 16 },
  secondary: { backgroundColor: "#F3F4F6" },
  secondaryText: { color: "#111827", fontWeight: "700", fontSize: 16 },
});
