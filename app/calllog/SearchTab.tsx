import { View, Text, Pressable, StyleSheet } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

export default function SearchTab() {
  const [showScanner, setShowScanner] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  

  const handleBarcodeScanned = async (result: any) => {
    const scannedUserId = result.data;

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error("No user logged in");

      await supabase.from("contacts").insert({
        contact_user_id: scannedUserId,
        user_id: user.id,
      });

      console.log("Contact added:", scannedUserId);
    } catch (err) {
      console.log("Failed to add contact:", err);
    } finally {
      setShowScanner(false);
    }
  };

  if (showScanner) {
    return (
      <CameraView
        style={{ flex: 1 }}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={handleBarcodeScanned}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search</Text>

      <Pressable style={styles.scanButton} onPress={() => router.push("./scanqr")}>
        <Ionicons name="qr-code-outline" size={22} color="#FFF" />
        <Text style={styles.scanText}>Scan QR Code</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 18, fontWeight: "600", marginBottom: 16 },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 12,
    justifyContent: "center",
  },
  scanText: {
    color: "#FFF",
    fontWeight: "600",
    marginLeft: 8,
  },
});
