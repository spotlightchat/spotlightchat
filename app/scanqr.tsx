import { View, Text, StyleSheet, Pressable } from "react-native";
import { useState } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function ScanQRScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(true);

  const handleScan = async (result: any) => {
    const scannedUserId = result.data;
    setScanning(false);

    try {
      // Add scanned user to contacts
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) throw new Error("No logged-in user");

      await supabase.from("contacts").insert({
        contact_user_id: scannedUserId,
        user_id: userData.user.id,
      });

      console.log("Contact added:", scannedUserId);

      // Optionally navigate to call
      router.push(`/call/${scannedUserId}`);
    } catch (err) {
      console.log("Error adding contact:", err);
      setScanning(true); // allow retry
    }
  };

  const openScanner = async () => {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return;
    }
    setScanning(true);
  };

  if (!scanning) {
    return (
      <View style={styles.centered}>
        <Text style={styles.infoText}>Processing scan...</Text>
        <Pressable style={styles.button} onPress={openScanner}>
          <Text style={styles.buttonText}>Scan Again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={handleScan}
      />
      <View style={styles.overlay}>
        <Ionicons name="qr-code-outline" size={64} color="#FFF" />
        <Text style={styles.overlayText}>Scan a user's QR code</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  camera: { flex: 1 },
  overlay: {
    position: "absolute",
    top: "10%",
    width: "100%",
    alignItems: "center",
  },
  overlayText: { color: "#FFF", marginTop: 8, fontSize: 18, fontWeight: "600" },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  infoText: { fontSize: 18, marginBottom: 16 },
  button: {
    backgroundColor: "#2563EB",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: { color: "#FFF", fontWeight: "600" },
});
