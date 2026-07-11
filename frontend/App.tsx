import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ProfileProvider } from "@/context/ProfileContext";
import { HistoryProvider } from "@/context/HistoryContext";
import { RootNavigator } from "@/navigation/RootNavigator";

export default function App() {
  return (
    <SafeAreaProvider>
      <ProfileProvider>
        <HistoryProvider>
          <RootNavigator />
          <StatusBar style="auto" />
        </HistoryProvider>
      </ProfileProvider>
    </SafeAreaProvider>
  );
}
