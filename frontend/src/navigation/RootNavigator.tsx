import React from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useColorScheme } from "react-native";
import { useProfiles } from "@/context/ProfileContext";
import { useTheme } from "@/theme/useTheme";
import HomeScreen from "@/screens/HomeScreen";
import ProfileFormScreen from "@/screens/ProfileFormScreen";
import ProfileListScreen from "@/screens/ProfileListScreen";
import ResultsScreen from "@/screens/ResultsScreen";
import WaiterScreen from "@/screens/WaiterScreen";
import QuestionCardScreen from "@/screens/QuestionCardScreen";
import HistoryScreen from "@/screens/HistoryScreen";
import GlossaryScreen from "@/screens/GlossaryScreen";
import type { MenuAnalysisResult } from "@/types";

export type RootStackParamList = {
  Home: undefined;
  ProfileForm: { profileId?: string; isOnboarding?: boolean } | undefined;
  ProfileList: undefined;
  Results: { imageUri: string; profileNames: string[]; result: MenuAnalysisResult };
  Waiter: { result: MenuAnalysisResult; profileNames: string[] };
  QuestionCard: { question: string; dish?: string };
  History: undefined;
  Glossary: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { isLoaded, profiles } = useProfiles();
  const theme = useTheme();
  const scheme = useColorScheme();

  if (!isLoaded) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: theme.background }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const hasProfiles = profiles.length > 0;
  const navTheme = scheme === "dark" ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        key={hasProfiles ? "app" : "onboarding"}
        screenOptions={{
          headerStyle: { backgroundColor: theme.background },
          headerTintColor: theme.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        {!hasProfiles ? (
          <Stack.Screen
            name="ProfileForm"
            component={ProfileFormScreen}
            initialParams={{ isOnboarding: true }}
            options={{ headerShown: false }}
          />
        ) : (
          <>
            <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="ProfileList" component={ProfileListScreen} options={{ title: "People" }} />
            <Stack.Screen name="ProfileForm" component={ProfileFormScreen} options={{ title: "Edit profile" }} />
            <Stack.Screen name="Results" component={ResultsScreen} options={{ title: "Menu results" }} />
            <Stack.Screen name="Waiter" component={WaiterScreen} options={{ title: "AI Waiter" }} />
            <Stack.Screen
              name="QuestionCard"
              component={QuestionCardScreen}
              options={{ headerShown: false, presentation: "modal" }}
            />
            <Stack.Screen name="History" component={HistoryScreen} options={{ title: "Scan history" }} />
            <Stack.Screen name="Glossary" component={GlossaryScreen} options={{ title: "Ingredient glossary" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
