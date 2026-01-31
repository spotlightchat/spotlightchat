import { View, Text, Image, Pressable, StyleSheet, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function HomeIndex() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [heroUrl, setHeroUrl] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth?.user) return;

    setUserId(auth.user.id);

    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", auth.user.id)
      .single();

    if (!error && data) {
      setUsername(data.display_name || "");
      setAvatarUrl(data.avatar_url || null);
      setHeroUrl(data.hero_image_url || null);
    } else if (error) {
      console.error("Error loading profile:", error);
    }

    setLoading(false);
  }

  async function pickHeroImage() {
    if (!userId) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });

    if (result.canceled) return;

    const image = result.assets[0];
    const fileExt = image.uri.split(".").pop();
    const filePath = `${userId}/${Date.now()}.${fileExt}`;

    const file = await fetch(image.uri).then((res) => res.blob());

    const { error: uploadError } = await supabase.storage
      .from("avatar_url") // Could create a separate "hero" bucket if needed
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.error(uploadError);
      return;
    }

    const { data } = supabase.storage
      .from("avatar_url")
      .getPublicUrl(filePath);

    const publicUrl = data.publicUrl;

    await supabase
      .from("users")
      .update({ avatar_url: publicUrl })
      .eq("id", userId);

    setHeroUrl(publicUrl);
  }

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Welcome Row */}
      <View style={styles.header}>
        <Image
          source={
            avatarUrl
              ? { uri: avatarUrl }
              : require("@/assets/images/avatar-placeholder.png")
          }
          style={styles.avatar}
        />
        <Text style={styles.welcome}>Welcome, {username}</Text>
      </View>

      {/* Hero Image */}
      <Pressable style={styles.imageWrapper} onPress={pickHeroImage}>
        <Image
          source={{
            uri:
              heroUrl ||
              "https://images.unsplash.com/photo-1459802071246-377c0346da93?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8c3BsYXNofGVufDB8fDB8fHww",
          }}
          style={styles.heroImage}
        />
        <View style={styles.imageOverlay}>
          <Text style={styles.overlayText}>Edit background</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F5F7",
    padding: 20,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 12,
  },
  welcome: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111",
  },
  imageWrapper: {
    borderRadius: 18,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: 380,
  },
  imageOverlay: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  overlayText: {
    fontSize: 12,
    color: "#FFF",
  },
});
