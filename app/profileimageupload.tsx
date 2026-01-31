import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "@/lib/supabase"; // Only for auth

interface ProfileImageUploadProps {
  avatarUrl?: string | null;
  onUpload: (url: string) => void;
  size?: number;
}

export default function ProfileImageUpload({
  avatarUrl,
  onUpload,
  size = 120,
}: ProfileImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const pickImage = async () => {
  try {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission required", "Please allow photo access.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, // fixed typo
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    // Safe check for assets
    if (!result || !("assets" in result) || !result.assets || result.assets.length === 0) {
      return;
    }

    const uri = result.assets[0].uri;
    if (!uri) return;

    setPreviewUri(uri);
    await uploadImage(uri);
  } catch (err: any) {
    console.error("Image pick error:", err);
    Alert.alert("Error", err.message || "Failed to pick image.");
  }
};


  const uploadImage = async (uri: string) => {
    try {
      setUploading(true);

      // Get current user ID
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) throw new Error("User not authenticated");

      // Fetch file as blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // Prepare form data
      const formData = new FormData();
      formData.append("userId", user.id);
      formData.append("file", blob as any, "avatar.jpg"); // name is required

      // Call Edge Function
      const edgeResponse = await fetch(
        "https://gvuawodicgvmkqhjoirz.supabase.co/functions/v1/upload-avatar", // <-- replace with your Edge Function URL
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await edgeResponse.json();

      if (!edgeResponse.ok || !data.publicUrl) {
        throw new Error(data.error || "Upload failed");
      }

      onUpload(data.publicUrl);
      setPreviewUri(null);
    } catch (err: any) {
      console.error("Upload error:", err);
      Alert.alert("Upload failed", err.message || "Unknown error");
    } finally {
      setUploading(false);
    }
  };

  const displayImage = previewUri || avatarUrl;

  return (
    <TouchableOpacity
      style={[styles.container, { width: size, height: size }]}
      onPress={pickImage}
      disabled={uploading}
    >
      {displayImage ? (
        <Image
          source={{ uri: displayImage }}
          style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
        />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2 }]}>
          <Ionicons name="person" size={size * 0.45} color="#777" />
        </View>
      )}

      <View style={styles.editButton}>
        <Ionicons name="camera" size={16} color="#FFF" />
      </View>

      {uploading && (
        <View
          style={[styles.uploadingOverlay, { width: size, height: size, borderRadius: size / 2 }]}
        >
          <ActivityIndicator color="#FFF" />
          <Text style={styles.uploadingText}>Uploading…</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { position: "relative", marginVertical: 12 },
  image: { resizeMode: "cover" },
  placeholder: { backgroundColor: "#333", justifyContent: "center", alignItems: "center" },
  editButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FF6B6B",
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#000",
  },
  uploadingOverlay: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  uploadingText: { color: "#FFF", fontSize: 12, marginTop: 6, fontWeight: "600" },
});
