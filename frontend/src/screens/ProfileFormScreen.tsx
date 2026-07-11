import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/useTheme";
import { useProfiles, PROFILE_EMOJIS } from "@/context/ProfileContext";
import { COMMON_ALLERGENS } from "@/constants/allergens";
import { Chip } from "@/components/Chip";
import { DietaryStyle } from "@/types";
import type { RootStackParamList } from "@/navigation/RootNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "ProfileForm">;

const DIETARY_STYLES: { value: DietaryStyle; label: string }[] = [
  { value: "none", label: "No preference" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
];

export default function ProfileFormScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const { profiles, addProfile, updateProfile } = useProfiles();
  const isOnboarding = route.params?.isOnboarding ?? false;
  const editingId = route.params?.profileId;
  const editingProfile = profiles.find((p) => p.id === editingId);

  const [name, setName] = useState(editingProfile?.personName ?? "");
  const [emoji, setEmoji] = useState(editingProfile?.emoji ?? PROFILE_EMOJIS[0]);
  const [allergies, setAllergies] = useState<string[]>(editingProfile?.allergies ?? []);
  const [customAllergy, setCustomAllergy] = useState("");
  const [dietaryStyle, setDietaryStyle] = useState<DietaryStyle>(
    editingProfile?.dietaryStyle ?? "none"
  );
  const [nameError, setNameError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  function toggleAllergy(allergen: string) {
    setAllergies((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen]
    );
  }

  function addCustomAllergy() {
    const trimmed = customAllergy.trim();
    if (!trimmed) return;
    if (!allergies.some((a) => a.toLowerCase() === trimmed.toLowerCase())) {
      setAllergies((prev) => [...prev, trimmed]);
    }
    setCustomAllergy("");
  }

  async function handleSave() {
    if (isSaving) return;
    if (!name.trim()) {
      const message = 'Give this profile a name, e.g. "Me" or "Mom".';
      setNameError(message);
      if (Platform.OS !== "web") Alert.alert("Name required", message);
      return;
    }
    setNameError("");
    setIsSaving(true);
    try {
      if (editingId) {
        await updateProfile(editingId, { personName: name.trim(), emoji, allergies, dietaryStyle });
      } else {
        await addProfile({ personName: name.trim(), emoji, allergies, dietaryStyle });
      }
      // During onboarding the navigator has ONLY the ProfileForm screen registered;
      // adding the first profile flips `hasProfiles` and the navigator swaps to the
      // Home stack automatically, so we must NOT manually navigate here (Home isn't
      // registered yet and replace() would throw). Only navigate for in-app edits.
      if (!isOnboarding) navigation.goBack();
    } finally {
      setIsSaving(false);
    }
  }

  const customAllergies = allergies.filter((a) => !COMMON_ALLERGENS.includes(a));

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {isOnboarding && (
          <View style={styles.header}>
            <Text style={styles.welcomeEmoji}>🌳</Text>
            <Text style={[styles.title, { color: theme.text }]}>Welcome to AllergyLens</Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              Set up a profile so we know what to watch out for on your behalf.
            </Text>
          </View>
        )}

        <Text style={[styles.label, { color: theme.text }]}>Avatar</Text>
        <View style={styles.chipRow}>
          {PROFILE_EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={[
                styles.emojiOption,
                {
                  borderColor: emoji === e ? theme.primary : theme.border,
                  backgroundColor: emoji === e ? theme.primary : theme.surface,
                },
              ]}
            >
              <Text style={{ fontSize: 20 }}>{e}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Name</Text>
        <TextInput
          value={name}
          onChangeText={(value) => {
            setName(value);
            if (value.trim()) setNameError("");
          }}
          placeholder="Me, Mom, Jordan..."
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface },
          ]}
        />
        {!!nameError && <Text style={[styles.errorText, { color: theme.avoid }]}>{nameError}</Text>}

        <Text style={[styles.label, { color: theme.text }]}>Allergies & intolerances</Text>
        <View style={styles.chipRow}>
          {COMMON_ALLERGENS.map((allergen) => (
            <Chip
              key={allergen}
              label={allergen}
              selected={allergies.includes(allergen)}
              onPress={() => toggleAllergy(allergen)}
            />
          ))}
          {customAllergies.map((allergen) => (
            <Chip key={allergen} label={allergen} selected onPress={() => toggleAllergy(allergen)} />
          ))}
        </View>

        <View style={styles.customRow}>
          <TextInput
            value={customAllergy}
            onChangeText={setCustomAllergy}
            placeholder="Add a custom allergy"
            placeholderTextColor={theme.textMuted}
            onSubmitEditing={addCustomAllergy}
            style={[
              styles.input,
              styles.customInput,
              { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface },
            ]}
          />
          <Pressable onPress={addCustomAllergy} style={[styles.addButton, { backgroundColor: theme.primary }]}>
            <Text style={{ color: theme.primaryText, fontWeight: "700" }}>Add</Text>
          </Pressable>
        </View>

        <Text style={[styles.label, { color: theme.text }]}>Dietary style</Text>
        <View style={styles.chipRow}>
          {DIETARY_STYLES.map((style) => (
            <Chip
              key={style.value}
              label={style.label}
              selected={dietaryStyle === style.value}
              onPress={() => setDietaryStyle(style.value)}
            />
          ))}
        </View>

        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.saveButton, { backgroundColor: theme.primary, opacity: isSaving ? 0.65 : 1 }]}
        >
          <Text style={{ color: theme.primaryText, fontWeight: "700", fontSize: 16 }}>
            {isSaving ? "Saving…" : isOnboarding ? "Get started" : "Save profile"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 48 },
  header: { marginBottom: 24, alignItems: "center" },
  welcomeEmoji: { fontSize: 48, marginBottom: 8 },
  title: { fontSize: 26, fontWeight: "800", marginBottom: 6, textAlign: "center" },
  subtitle: { fontSize: 15, lineHeight: 21, textAlign: "center" },
  label: { fontSize: 15, fontWeight: "700", marginTop: 20, marginBottom: 10 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  errorText: { marginTop: 7, fontSize: 13, fontWeight: "600" },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  emojiOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
    marginBottom: 8,
  },
  customRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  customInput: { flex: 1, marginRight: 8 },
  addButton: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12 },
  saveButton: { marginTop: 32, borderRadius: 14, paddingVertical: 16, alignItems: "center" },
});
