import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "./_layout";
import QRCode from "react-native-qrcode-svg";
import ProfileImageUpload from "./profileimageupload"; // updated component
import { SafeAreaView } from "react-native-safe-area-context";

export default function AccountSettings() {
  const { theme } = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Editable states
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [facebook, setFacebook] = useState("");
  const [instagram, setInstagram] = useState("");
  const [snapchat, setSnapchat] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [youtube, setYoutube] = useState("");

  // Save button state
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        const userId = session?.user?.id;
        if (!userId) return setLoading(false);

        const { data: userData, error } = await supabase
          .from("users")
          .select("*")
          .eq("id", userId)
          .single();

        if (error) console.log("Fetch user error:", error);

        setUser(userData);
        setProfileImage(userData?.avatar_url || null);
        setName(userData?.display_name || "");
        setBio(userData?.bio || "");
        setWebsite(userData?.website || "");
        setFacebook(userData?.facebook || "");
        setInstagram(userData?.instagram || "");
        setSnapchat(userData?.snapchat || "");
        setTiktok(userData?.tiktok || "");
        setYoutube(userData?.youtube || "");
      } catch (err) {
        console.log("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleSavePress = async () => {
    if (!user) return;

    setSaveStatus("saving");

    const updates: any = {
      display_name: name,
      bio,
      website,
      facebook,
      instagram,
      snapchat,
      tiktok,
      youtube,
    };

    if (profileImage && profileImage !== user.avatar_url) {
      updates.avatar_url = profileImage;
    }

    try {
      const { data: updatedData, error } = await supabase
        .from("users")
        .update(updates)
        .eq("id", user.id)
        .select();

      if (error) {
        console.log("Update error:", error);
        Alert.alert("Failed to update profile", error.message);
        setSaveStatus("idle");
        return;
      }

      setUser(updatedData[0]);
      setProfileImage(updatedData[0].avatar_url || null);

      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 1500);
    } catch (err) {
      console.log("Save error:", err);
      Alert.alert("Failed to update profile", "Unknown error occurred.");
      setSaveStatus("idle");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: "center", marginTop: 50 }}>
          Loading...
        </Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: "center", marginTop: 50 }}>
          User not found
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{ padding: 20 }}
    >
      <Text style={[styles.title, { color: theme.text }]}>Account Settings</Text>

      {/* Profile Picture Upload */}
      <ProfileImageUpload
        avatarUrl={profileImage}
        onUpload={(url) => {
          setProfileImage(url); // update state
          Alert.alert("Success", "Profile picture updated!");
        }}
        size={120}
      />

      {/* Editable Info */}
      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="Bio"
        value={bio}
        onChangeText={setBio}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
        multiline
      />
      <TextInput
        placeholder="Website"
        value={website}
        onChangeText={setWebsite}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="Facebook"
        value={facebook}
        onChangeText={setFacebook}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="Instagram"
        value={instagram}
        onChangeText={setInstagram}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="Snapchat"
        value={snapchat}
        onChangeText={setSnapchat}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="TikTok"
        value={tiktok}
        onChangeText={setTiktok}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />
      <TextInput
        placeholder="YouTube"
        value={youtube}
        onChangeText={setYoutube}
        style={[styles.input, { borderColor: theme.border, color: theme.text }]}
      />

      {/* Non-editable info */}
      <View style={styles.nonEditable}>
        <Text style={{ fontWeight: "600", color: theme.text }}>Email</Text>
        <Text style={{ color: theme.subText }}>{user.email}</Text>
        <Text style={{ fontWeight: "600", color: theme.text, marginTop: 8 }}>Phone</Text>
        <Text style={{ color: theme.subText }}>{user.phone || "Not provided"}</Text>
        <Text style={{ fontWeight: "600", color: theme.text, marginTop: 12 }}>QR Code</Text>
        <QRCode
          value={`https://yourapp.com/profile/${user.id}`}
          size={120}
          color={theme.primary}
          backgroundColor={theme.background}
        />
      </View>

      {/* Save Button */}
      <Pressable
        style={[
          styles.button,
          { backgroundColor: theme.primary, opacity: saveStatus === "saving" ? 0.7 : 1 },
        ]}
        onPress={handleSavePress}
        disabled={saveStatus === "saving"}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          {saveStatus === "saving" && (
            <ActivityIndicator size="small" color="#FFF" style={{ marginRight: 8 }} />
          )}
          <Text style={{ color: "#FFF", fontWeight: "600" }}>
            {saveStatus === "idle" ? "Save" : saveStatus === "saving" ? "Saving..." : "Saved"}
          </Text>
        </View>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 12 },
  input: { borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 12 },
  nonEditable: { padding: 16, borderRadius: 12, backgroundColor: "#f2f2f2", marginVertical: 12 },
  button: { padding: 14, borderRadius: 12, alignItems: "center", marginTop: 12 },
});
