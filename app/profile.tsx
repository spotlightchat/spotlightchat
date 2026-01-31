import { View, Text, StyleSheet, Image, ScrollView, SafeAreaView, FlatList } from "react-native";
import { useContext, useEffect, useState } from "react";
import QRCode from "react-native-qrcode-svg";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "./_layout";

export default function ProfileScreen() {
  const { theme } = useContext(ThemeContext);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    let subscription: any;

    const fetchProfile = async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const userId = sessionData?.session?.user?.id;

        if (!userId) {
          setLoading(false);
          return;
        }

        // Fetch user info
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("*") // select all, including avatar_url, banner_url, bio, display_name, etc
          .eq("id", userId)
          .single();

        if (userError) console.log("User fetch error:", userError);
        setUser(userData || {});

        // Fetch posts
        const { data: postsData, error: postsError } = await supabase
          .from("posts")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (postsError) console.log("Posts fetch error:", postsError);
        setPosts(postsData || []);

        // Subscribe to real-time updates for this user
        subscription = supabase
          .from(`users:id=eq.${userId}`)
          .on("UPDATE", (payload) => {
            setUser(payload.new);
          })
          .subscribe();
      } catch (err) {
        console.log("Fetch profile error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();

    return () => {
      if (subscription) supabase.removeSubscription(subscription);
    };
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: "center", marginTop: 50 }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.text, textAlign: "center", marginTop: 50 }}>No user found</Text>
      </SafeAreaView>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{ alignItems: "center", paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero / Banner */}
      <Image
        source={{ uri: user.banner_url || "https://via.placeholder.com/600x200" }}
        style={styles.banner}
      />

      {/* Avatar */}
      <Image
        source={{ uri: user.avatar_url || "https://i.pravatar.cc/300" }}
        style={styles.avatar}
      />

      {/* Name / Bio */}
      <Text style={[styles.name, { color: theme.text }]}>
        {user.display_name || user.username || "No Name"}
      </Text>
      <Text style={[styles.bio, { color: theme.subText }]}>{user.bio || "No bio yet"}</Text>

      {/* Links */}
      <View style={styles.linksContainer}>
        {user.website && <Text style={[styles.link, { color: theme.primary }]}>{user.website}</Text>}
        {user.facebook && <Text style={[styles.link, { color: theme.primary }]}>{user.facebook}</Text>}
        {user.instagram && <Text style={[styles.link, { color: theme.primary }]}>{user.instagram}</Text>}
        {user.snapchat && <Text style={[styles.link, { color: theme.primary }]}>{user.snapchat}</Text>}
        {user.tiktok && <Text style={[styles.link, { color: theme.primary }]}>{user.tiktok}</Text>}
        {user.youtube && <Text style={[styles.link, { color: theme.primary }]}>{user.youtube}</Text>}
      </View>

      {/* Email / Phone */}
      <View style={[styles.contactContainer, { backgroundColor: theme.card }]}>
        <Text style={[styles.contactLabel, { color: theme.text }]}>Email</Text>
        <Text style={[styles.contactValue, { color: theme.subText }]}>{user.email}</Text>

        <Text style={[styles.contactLabel, { color: theme.text }]}>Phone</Text>
        <Text style={[styles.contactValue, { color: theme.subText }]}>{user.phone || "Not provided"}</Text>
      </View>

      {/* QR */}
      <View style={[styles.qrContainer, { backgroundColor: theme.card }]}>
        <Text style={[styles.qrLabel, { color: theme.text }]}>Scan to add me</Text>
        <QRCode
          value={`https://yourapp.com/profile/${user.id}`}
          size={140}
          color={theme.primary}
          backgroundColor={theme.card}
        />
      </View>

      {/* Posts */}
      <View style={{ width: "100%", marginTop: 20, paddingHorizontal: 20 }}>
        <Text style={[styles.sectionTitle, { color: theme.text, marginBottom: 12 }]}>Posts</Text>
        {posts.length === 0 ? (
          <Text style={{ color: theme.subText }}>No posts yet</Text>
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={[styles.postCard, { backgroundColor: theme.card }]}>
                <Text style={{ color: theme.text }}>{item.content}</Text>
              </View>
            )}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  banner: { width: "100%", height: 200, marginBottom: -60 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: "#FFF", marginBottom: 12 },
  name: { fontSize: 22, fontWeight: "600" },
  bio: { fontSize: 14, marginBottom: 12 },
  linksContainer: { marginBottom: 20, alignItems: "center", gap: 6 },
  link: { fontSize: 14 },
  contactContainer: { width: "90%", padding: 16, borderRadius: 12, marginBottom: 20 },
  contactLabel: { fontWeight: "600", marginTop: 6 },
  contactValue: { fontSize: 14, marginBottom: 6 },
  qrContainer: { width: "90%", padding: 16, borderRadius: 12, alignItems: "center", marginBottom: 20 },
  qrLabel: { fontWeight: "600", fontSize: 16, marginBottom: 8 },
  sectionTitle: { fontWeight: "600", fontSize: 16 },
  postCard: { padding: 12, borderRadius: 12, marginBottom: 12 },
});
