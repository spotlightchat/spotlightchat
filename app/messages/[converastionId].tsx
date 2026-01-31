// File: app/messages.tsx
import { View, Text, TextInput, Pressable, FlatList, StyleSheet, RefreshControl } from "react-native";
import { useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { ThemeContext } from "../_layout";

export default function ConversationsPage() {
  const { theme } = useContext(ThemeContext);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false); // for pull-to-refresh

  // Fetch current user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        if (user) setUserId(user.id);
      } catch (err) {
        console.log("Failed to get user:", err);
      }
    };
    fetchUser();
  }, []);

  const fetchConversations = async () => {
    const { data } = await supabase
      .from("conversations")
      .select("*")
      .order("created_at", { ascending: true });
    setMessages(data || []);
  };

  const handleSend = async () => {
    if (!text || !userId) return;

    await supabase
      .from("conversations")
      .insert({
        sender_id: userId,
        receiver_id: "receiver_id_here", // replace with actual receiver id
        message: text,
      });

    setText("");
    fetchConversations();
  };

  // Pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchConversations();
    } catch (err) {
      console.log("Refresh error:", err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchConversations(); }, []);

  if (!userId) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background, justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ color: theme.text }}>Loading user...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View
            style={[
              styles.message,
              { backgroundColor: item.sender_id === userId ? theme.primary : theme.card },
            ]}
          >
            <Text style={{ color: item.sender_id === userId ? "#FFF" : theme.text }}>
              {item.message}
            </Text>
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      />
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.input, { color: theme.text, borderColor: theme.border }]}
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          placeholderTextColor={theme.subText}
        />
        <Pressable
          style={[styles.sendButton, { backgroundColor: theme.primary }]}
          onPress={handleSend}
        >
          <Text style={{ color: "#FFF" }}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  message: { padding: 12, borderRadius: 12, marginBottom: 8 },
  inputRow: { flexDirection: "row", marginTop: 12 },
  input: { flex: 1, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, marginRight: 8 },
  sendButton: { paddingHorizontal: 16, borderRadius: 12, justifyContent: "center", alignItems: "center" },
});
