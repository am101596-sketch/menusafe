import React from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/useTheme";
import { useProfiles } from "@/context/ProfileContext";
import type { RootStackParamList } from "@/navigation/RootNavigator";
import type { AllergyProfile } from "@/types";

type Props = NativeStackScreenProps<RootStackParamList, "ProfileList">;

export default function ProfileListScreen({ navigation }: Props) {
  const theme = useTheme();
  const { profiles, selectedIds, toggleSelected, deleteProfile } = useProfiles();

  function confirmDelete(profile: AllergyProfile) {
    Alert.alert("Delete profile", `Remove "${profile.personName}"?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteProfile(profile.id) },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.hint, { color: theme.textMuted }]}>
        Tap to include someone in the next scan. Select several for multi-person mode.
      </Text>
      <FlatList
        data={profiles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20, paddingTop: 6 }}
        renderItem={({ item }) => {
          const on = selectedIds.includes(item.id);
          return (
            <Pressable
              onPress={() => toggleSelected(item.id)}
              style={[
                styles.card,
                {
                  backgroundColor: theme.surface,
                  borderColor: on ? theme.safe : theme.border,
                  borderWidth: on ? 2 : 1,
                },
              ]}
            >
              <Text style={styles.emoji}>{item.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: theme.text }]}>{item.personName}</Text>
                <Text style={[styles.detail, { color: theme.textMuted }]}>
                  {item.allergies.length > 0 ? item.allergies.join(", ") : "No allergies listed"}
                  {item.dietaryStyle !== "none" ? ` · ${item.dietaryStyle}` : ""}
                </Text>
              </View>
              {on && <Text style={[styles.selectedTick, { color: theme.safe }]}>✓</Text>}
              <Pressable
                onPress={() => navigation.navigate("ProfileForm", { profileId: item.id })}
                hitSlop={10}
                style={styles.iconButton}
              >
                <Text style={{ color: theme.primary, fontWeight: "700" }}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => confirmDelete(item)} hitSlop={10} style={styles.iconButton}>
                <Text style={{ color: theme.avoid, fontWeight: "700" }}>Delete</Text>
              </Pressable>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={{ color: theme.textMuted, textAlign: "center", marginTop: 40 }}>
            No profiles yet.
          </Text>
        }
      />
      <Pressable
        onPress={() => navigation.navigate("ProfileForm", {})}
        style={[styles.addButton, { backgroundColor: theme.primary }]}
      >
        <Text style={{ color: theme.primaryText, fontWeight: "700", fontSize: 16 }}>+ Add person</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hint: { fontSize: 13, paddingHorizontal: 20, paddingTop: 14, lineHeight: 18 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  emoji: { fontSize: 26, marginRight: 12 },
  name: { fontSize: 17, fontWeight: "700" },
  detail: { fontSize: 13, marginTop: 4 },
  selectedTick: { fontSize: 18, fontWeight: "900", marginRight: 6 },
  iconButton: { marginLeft: 12 },
  addButton: { margin: 20, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
});
