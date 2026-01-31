// File: app/profile/[id].tsx
import { View, Text, StyleSheet, Image, Pressable, ScrollView } from "react-native";
import { useRouter, useSearchParams } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import { ThemeContext } from "../_layout";
import QRCode from "react-native-qrcode-svg";

export default function UserProfile() {
  const { id } = useSearchParams(); // user id from route
  const router = useRouter();
  const { theme } = useContext(ThemeContext);

  const [user, setUser] = useState<any>(null);
  const [isFriend, setIsFriend] = useState(false);
  const [friendRequestSent, setFriendRequestSent] = useState(false);
  const currentUserId = supabase.auth.user()?.id;

  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.from("users").select("*").eq("id", id).single();
      setUser(data);

      // check if friend
      if (data) {
        const { data: friendData } = await supabase
          .from("friends")
          .select("*")
          .or(`user_id.eq.${currentUserId},friend_id.eq.${currentUserId}`)
          .eq("status", "accepted");
        const friend = friendData?.some(
          (f: any) =>
            (f.user_id === currentUserId && f.friend_id === id) ||
            (f.friend_id === currentUserId && f.user_id === id)
        );
        setIsFriend(friend);

        // check if pending
        const { data: pendingData } = await supabase
          .from("friends")
          .select("*")
          .eq("user_id", currentUserId)
          .eq("friend_id", id)
          .eq("status", "pending");
        setFriendRequestSent(pendingData?.length > 0);
      }
    };
    fetchUser();
  }, [id]);

  const handleAddFriend = async () => {
    await supabase.from("friends").insert({
      user_id: currentUserId,
      friend_id: id,
      status: "pending",
    });
    setFriendRequestSent(true);
  };

  if (!user) return null;

  const isCurrentUser = currentUserId === id;

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      {/* Background Banner */}
      <Image
        source={{ uri: user.banner_url || "https://i.pravatar.cc/600" }}
        style={styles.banner}
      />

      {/* Avatar */}
      <Image source={{ uri: user.avatar_url || "https://i.pravatar.cc/300" }} style={styles.avatar} />

      <Text style={[styles.name, { color: theme.text }]}>{user.display_name || user.username}</Text>
      <Text style={[styles.username, { color: theme.subText }]}>@{user.username}</Text>

      {/* Stats */}
      <View style={styles.stats}>
        <Stat label="Posts" value={user.posts_count || 0} theme={theme} />
        <Stat label="Followers" value={user.followers_count || 0} theme={theme} />
        <Stat label="Following" value={user.following_count || 0} theme={theme} />
      </View>

      {/* Buttons */}
      {isCurrentUser ? (
        <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={() => router.push("/profile/edit")}>
          <Text style={{ color: "#FFF" }}>Edit Profile</Text>
        </Pressable>
      ) : isFriend ? (
        <Text style={{ marginBottom: 12, color: theme.text }}>You are friends</Text>
      ) : friendRequestSent ? (
        <Text style={{ marginBottom: 12, color: theme.text }}>Friend request sent</Text>
      ) : (
        <Pressable style={[styles.button, { backgroundColor: theme.primary }]} onPress={handleAddFriend}>
          <Text style={{ color: "#FFF" }}>Add Friend</Text>
        </Pressable>
      )}

      {/* Contact Info & QR */}
      {isFriend && (
        <View style={styles.contactCard}>
          <Text style={[styles.contactLabel, { color: theme.subText }]}>Email</Text>
          <Text style={[styles.contactValue, { color: theme.text }]}>{user.email}</Text>

          <Text style={[styles.contactLabel, { color: theme.subText }]}>Phone</Text>
          <Text style={[styles.contactValue, { color: theme.text }]}>{user.phone || "Not Provided"}</Text>

          <Text style={[styles.contactLabel, { color: theme.subText, marginTop: 12 }]}>QR Code</Text>
          <QRCode value={user.id} size={120} />
        </View>
      )}
    </ScrollView>
  );
}

/* ---------------- COMPONENTS ---------------- */

function Stat({ label, value, theme }: any) {
  return (
    <View style={styles.statItem}>
      <Text style={[styles.statValue, { color: theme.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: theme.subText }]}>{label}</Text>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: "center" },
  banner: { width: "100%", height: 180, borderRadius: 16, marginBottom: -50 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 3, borderColor: "#FFF", marginBottom: 12 },
  name: { fontSize: 20, fontWeight: "600" },
  username: { fontSize: 14, color: "#666", marginBottom: 20 },
  stats: { flexDirection: "row", gap: 30, marginBottom: 20 },
  statItem: { alignItems: "center" },
  statValue: { fontWeight: "600", fontSize: 16 },
  statLabel: { fontSize: 12 },
  button: { paddingVertical: 12, paddingHorizontal: 30, borderRadius: 12, marginBottom: 12 },
  contactCard: { width: "100%", padding: 16, borderRadius: 16, backgroundColor: "#FFF", alignItems: "center", elevation: 2 },
  contactLabel: { fontSize: 12, fontWeight: "500", marginTop: 8 },
  contactValue: { fontSize: 14, fontWeight: "600" },
});
