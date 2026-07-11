import { useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { analyzeMenu, ApiError, NetworkError } from "@/services/api";
import { useProfiles } from "@/context/ProfileContext";
import { useHistory } from "@/context/HistoryContext";
import type { RootStackParamList } from "@/navigation/RootNavigator";

// Groq caps base64 images at 4MB; resizing keeps us safely under that.
const MAX_DIMENSION = 1600;

async function prepareForUpload(uri: string, width: number | undefined) {
  const actions =
    width && width > MAX_DIMENSION ? [{ resize: { width: MAX_DIMENSION } }] : [];
  return ImageManipulator.manipulateAsync(uri, actions, {
    compress: 0.6,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
}

export function useMenuScan() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { selectedProfiles } = useProfiles();
  const { addScan } = useHistory();
  const [scanning, setScanning] = useState(false);

  async function scanFrom(source: "camera" | "library") {
    if (selectedProfiles.length === 0) {
      Alert.alert("No one selected", "Pick at least one profile to scan for.");
      return;
    }

    const permission =
      source === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("Permission needed", "AllergyLens needs this permission to scan a menu.");
      return;
    }

    const result =
      source === "camera"
        ? await ImagePicker.launchCameraAsync({ quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];
    setScanning(true);
    try {
      const prepared = await prepareForUpload(asset.uri, asset.width);
      if (!prepared.base64) throw new Error("Could not process the photo. Please try again.");

      const analysis = await analyzeMenu(prepared.base64, selectedProfiles);
      await addScan({
        imageUri: prepared.uri,
        profileNames: selectedProfiles.map((p) => p.personName),
        result: analysis,
      });
      navigation.navigate("Results", {
        imageUri: prepared.uri,
        profileNames: selectedProfiles.map((p) => p.personName),
        result: analysis,
      });
    } catch (err) {
      const message =
        err instanceof ApiError || err instanceof NetworkError
          ? err.message
          : "Something went wrong while analyzing the menu. Please try again.";
      Alert.alert("Analysis failed", message);
    } finally {
      setScanning(false);
    }
  }

  return { scanning, scanFrom };
}
