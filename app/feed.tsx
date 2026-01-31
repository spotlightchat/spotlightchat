// File: app/feed.tsx
import { View, Text, Image, StyleSheet, RefreshControl, FlatList } from "react-native";
import { useContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "./_layout";
import { useRouter } from "expo-router";

export default function FeedPage() {
  const { theme } = useContext(ThemeContext);
  const router = useRouter();
  const [posts, setPosts] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("posts")
      .select("*, users(*)")
      .order("created_at", { ascending: false });
    setPosts(data || []);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts();
    setRefreshing(false);
  };

  const renderPost = ({ item: p }: { item: any }) => (
    <View key={p.id} style={[styles.postCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
      <View style={styles.postHeader}>
        <Text style={[styles.postUser, { color: theme.text }]}>
          {p.users.display_name || p.users.username}
        </Text>
      </View>
      {p.image_url && <Image source={{ uri: p.image_url }} style={styles.postImage} />}
      <Text style={[styles.postContent, { color: theme.text }]}>{p.content}</Text>
    </View>
  );

  return (
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={renderPost}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#eb253f"
          colors={["#eb253f"]}
        />
      }
      contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}
      ListFooterComponent={<View style={{ height: 30 }} />}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  postCard: { padding: 16, borderRadius: 16, marginBottom: 20, borderWidth: 1 },
  postHeader: { marginBottom: 8 },
  postUser: { fontWeight: "600", fontSize: 16 },
  postImage: { width: "100%", height: 200, borderRadius: 12, marginBottom: 8 },
  postContent: { fontSize: 14 },
});
