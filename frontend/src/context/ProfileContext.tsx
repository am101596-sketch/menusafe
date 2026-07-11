import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import "react-native-get-random-values";
import { v4 as uuidv4 } from "uuid";
import { AllergyProfile } from "@/types";

const STORAGE_KEY = "allergylens.profiles.v2";
const SELECTED_KEY = "allergylens.selectedIds.v2";

export const PROFILE_EMOJIS = ["🧑", "👩", "👨", "🧒", "👵", "👴", "🧑‍🦰", "👩‍🦱", "🐶", "🌟"];

interface ProfileContextValue {
  profiles: AllergyProfile[];
  /** IDs of people the next scan is for (multi-person). Always >= 1 when profiles exist. */
  selectedIds: string[];
  selectedProfiles: AllergyProfile[];
  isLoaded: boolean;
  addProfile: (profile: Omit<AllergyProfile, "id">) => Promise<AllergyProfile>;
  updateProfile: (id: string, updates: Partial<Omit<AllergyProfile, "id">>) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  toggleSelected: (id: string) => void;
  setSelectedOnly: (id: string) => void;
}

const ProfileContext = createContext<ProfileContextValue | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profiles, setProfiles] = useState<AllergyProfile[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [storedProfiles, storedSelected] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(SELECTED_KEY),
      ]);
      const parsed: AllergyProfile[] = storedProfiles ? JSON.parse(storedProfiles) : [];
      // Migrate any profile missing an emoji.
      const migrated = parsed.map((p, i) => ({
        ...p,
        emoji: p.emoji || PROFILE_EMOJIS[i % PROFILE_EMOJIS.length],
      }));
      setProfiles(migrated);

      const savedSel: string[] = storedSelected ? JSON.parse(storedSelected) : [];
      const validSel = savedSel.filter((id) => migrated.some((p) => p.id === id));
      setSelectedIds(validSel.length > 0 ? validSel : migrated[0] ? [migrated[0].id] : []);
      setIsLoaded(true);
    })();
  }, []);

  async function persistProfiles(next: AllergyProfile[]) {
    setProfiles(next);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  async function persistSelected(next: string[]) {
    setSelectedIds(next);
    await AsyncStorage.setItem(SELECTED_KEY, JSON.stringify(next));
  }

  async function addProfile(profile: Omit<AllergyProfile, "id">) {
    const newProfile: AllergyProfile = { ...profile, id: uuidv4() };
    await persistProfiles([...profiles, newProfile]);
    await persistSelected([newProfile.id]);
    return newProfile;
  }

  async function updateProfile(id: string, updates: Partial<Omit<AllergyProfile, "id">>) {
    await persistProfiles(profiles.map((p) => (p.id === id ? { ...p, ...updates } : p)));
  }

  async function deleteProfile(id: string) {
    const next = profiles.filter((p) => p.id !== id);
    await persistProfiles(next);
    const nextSel = selectedIds.filter((s) => s !== id);
    await persistSelected(nextSel.length > 0 ? nextSel : next[0] ? [next[0].id] : []);
  }

  function toggleSelected(id: string) {
    setSelectedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((s) => s !== id)
        : [...prev, id];
      // Never allow an empty selection.
      const final = next.length > 0 ? next : prev;
      AsyncStorage.setItem(SELECTED_KEY, JSON.stringify(final));
      return final;
    });
  }

  function setSelectedOnly(id: string) {
    persistSelected([id]);
  }

  const selectedProfiles = useMemo(
    () => profiles.filter((p) => selectedIds.includes(p.id)),
    [profiles, selectedIds]
  );

  return (
    <ProfileContext.Provider
      value={{
        profiles,
        selectedIds,
        selectedProfiles,
        isLoaded,
        addProfile,
        updateProfile,
        deleteProfile,
        toggleSelected,
        setSelectedOnly,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfiles(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfiles must be used within a ProfileProvider");
  return ctx;
}
