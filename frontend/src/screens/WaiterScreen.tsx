import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/useTheme";
import { useProfiles } from "@/context/ProfileContext";
import { askWaiter, ApiError, NetworkError } from "@/services/api";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import type { WaiterMessage } from "@/types";

type Props = NativeStackScreenProps<RootStackParamList, "Waiter">;

const SUGGESTIONS = [
  "What should I order?",
  "Can anything be made dairy-free?",
  "What's the safest option?",
  "Any hidden nuts I should worry about?",
];

export default function WaiterScreen({ route }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { result, profileNames } = route.params;
  const { selectedProfiles, profiles } = useProfiles();
  const listRef = useRef<FlatList<WaiterMessage>>(null);

  const [messages, setMessages] = useState<WaiterMessage[]>([
    {
      role: "assistant",
      content: `Hi! I'm your AI Waiter for this menu. Ask me anything — like what's safe for ${profileNames.join(
        " & "
      )}, or how to adapt a dish.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Prefer the currently-selected people; fall back to matching by name from the scan.
  const profilesForWaiter =
    selectedProfiles.length > 0
      ? selectedProfiles
      : profiles.filter((p) => profileNames.includes(p.personName));

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const priorHistory = messages.filter((m, i) => !(i === 0 && m.role === "assistant"));
    const next: WaiterMessage[] = [...messages, { role: "user", content: question }];
    setMessages(next);
    setInput("");
    setLoading(true);
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));

    try {
      const answer = await askWaiter(
        result,
        profilesForWaiter.length > 0
          ? profilesForWaiter
          : [{ id: "guest", personName: "Guest", allergies: [], dietaryStyle: "none", emoji: "🧑" }],
        priorHistory,
        question
      );
      setMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch (err) {
      const message =
        err instanceof ApiError || err instanceof NetworkError
          ? err.message
          : "Something went wrong. Please try again.";
      setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${message}` }]);
    } finally {
      setLoading(false);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => <Bubble message={item} theme={theme} />}
        ListFooterComponent={
          loading ? (
            <View style={styles.typing}>
              <ActivityIndicator color={theme.primary} />
              <Text style={{ color: theme.textMuted, marginLeft: 8 }}>Waiter is thinking…</Text>
            </View>
          ) : null
        }
      />

      {messages.length <= 1 && (
        <View style={styles.suggestions}>
          {SUGGESTIONS.map((s) => (
            <Pressable
              key={s}
              onPress={() => send(s)}
              style={[styles.suggestion, { backgroundColor: theme.surface, borderColor: theme.border }]}
            >
              <Text style={{ color: theme.text, fontSize: 13 }}>{s}</Text>
            </Pressable>
          ))}
        </View>
      )}

      <View style={[styles.inputRow, { borderColor: theme.border, paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask about this menu…"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { color: theme.text, backgroundColor: theme.surface, borderColor: theme.border }]}
          onSubmitEditing={() => send(input)}
          returnKeyType="send"
        />
        <Pressable
          onPress={() => send(input)}
          disabled={loading || !input.trim()}
          style={[styles.sendButton, { backgroundColor: theme.primary, opacity: loading || !input.trim() ? 0.5 : 1 }]}
        >
          <Text style={{ color: theme.primaryText, fontWeight: "800" }}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ message, theme }: { message: WaiterMessage; theme: ReturnType<typeof useTheme> }) {
  const isUser = message.role === "user";
  return (
    <View
      style={[
        styles.bubble,
        isUser
          ? { alignSelf: "flex-end", backgroundColor: theme.primary }
          : { alignSelf: "flex-start", backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1 },
      ]}
    >
      <Text style={{ color: isUser ? theme.primaryText : theme.text, fontSize: 15, lineHeight: 21 }}>
        {message.content}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bubble: { maxWidth: "85%", borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 10 },
  typing: { flexDirection: "row", alignItems: "center", paddingVertical: 8, paddingLeft: 4 },
  suggestions: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, marginBottom: 4 },
  suggestion: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  inputRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  input: { flex: 1, borderWidth: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, marginRight: 8 },
  sendButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
});
