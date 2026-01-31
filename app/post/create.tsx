// File: app/post/create.tsx
import { View, TextInput, Pressable, Text, StyleSheet, Image } from "react-native";
import { useContext, useState } from "react";
import { supabase } from "../../lib/supabase";
import { ThemeContext } from "../_layout";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";

export default function CreatePost() {
  const { theme } = useContext(ThemeContext);
  const [content, setContent] = useState("");
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Pick an image for Spotlight
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled && result.assets?.length) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handlePost = async () => {
  if (!content && !imageUri) return;

  setLoading(true);

  try {
    let imageUrl: string | null = null;

    if (imageUri) {
      const fileExt = imageUri.split(".").pop();
      const fileName = `post_${Date.now()}.${fileExt}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("user-images")
        .upload(fileName, await fetch(imageUri).then(r => r.blob()), { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicURLData } = supabase.storage.from("user-images").getPublicUrl(fileName);
      imageUrl = publicURLData.publicUrl;
    }

    // Get the user from Supabase v2
    const { data: { user } } = await supabase.auth.getUser();

    await supabase.from("posts").insert({
      content: content || null,
      image_url: imageUrl,
      user_id: user?.id,
      is_spotlight: !!imageUri,
    });

    router.back();
  } catch (error: any) {
    console.log(error);
    alert(error.message || "Failed to create post.");
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.label, { color: theme.text }]}>Create Post / Spotlight</Text>

      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.border }]}
        placeholder="What's on your mind?"
        placeholderTextColor={theme.subText}
        value={content}
        onChangeText={setContent}
        multiline
      />

      {imageUri && <Image source={{ uri: imageUri }} style={styles.previewImage} />}

      <Pressable
        style={[styles.pickButton, { borderColor: theme.primary }]}
        onPress={pickImage}
      >
        <Text style={{ color: theme.primary }}>Add Image / Spotlight</Text>
      </Pressable>

      <Pressable
        style={[styles.postButton, { backgroundColor: theme.primary, opacity: loading ? 0.6 : 1 }]}
        onPress={handlePost}
        disabled={loading}
      >
        <Text style={{ color: "#FFF", fontWeight: "600" }}>{loading ? "Posting..." : "Post"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  label: { fontSize: 20, fontWeight: "600", marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, height: 120, marginBottom: 12 },
  pickButton: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  postButton: { padding: 14, borderRadius: 12, alignItems: "center" },
  previewImage: { width: "100%", height: 200, borderRadius: 12, marginBottom: 12 },
});
