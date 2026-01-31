import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Pressable,
} from "react-native";
import { useContext, useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "./_layout";

type Conversation = {
  id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  created_at: string;
};

export default function MessagesInbox() {
  const { theme } = useContext(ThemeContext);
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  /* ------------------------------
     Fetch current user
  ------------------------------- */
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) {
        console.log("Auth error:", error);
        return;
      }
      setUserId(data.user?.id ?? null);
    };

    getUser();
  }, []);

  /* ------------------------------
     Fetch inbox conversations
  ------------------------------- */
  const fetchInbox = async () => {
    if (!userId) return;

    const { data, error } = await supabase
      .from("messages")
      .select(`
        id,
        conversation_id,
        sender_id,
        receiver_id,
        message,
        created_at
      `)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order("created_at", { ascending: false });

    if (error) {
      console.log("Inbox fetch error:", error);
      return;
    }

    // Deduplicate by conversation_id (keep latest)
    const map = new Map<string, Conversation>();
    data?.forEach((msg) => {
      if (!map.has(msg.conversation_id)) {
        map.set(msg.conversation_id, msg);
      }
    });

    setConversations(Array.from(map.values()));
    setLoading(false);
  };

  useEffect(() => {
    if (userId) fetchInbox();
  }, [userId]);

  /* ------------------------------
     Pull to refresh
  ------------------------------- */
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchInbox();
    setRefreshing(false);
  };

  /* ------------------------------
     Loading state
  ------------------------------- */
  if (loading) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: theme.background },
        ]}
      >
        <Text style={{ color: theme.text }}>Loading inbox...</Text>
      </View>
    );
  }

  /* ------------------------------
     Empty state
  ------------------------------- */
  if (!conversations.length) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: theme.background },
        ]}
      >
        <Text style={{ color: theme.subText }}>
          No conversations yet
        </Text>
      </View>
    );
  }

  /* ------------------------------
     Inbox UI
  ------------------------------- */
  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background },
      ]}
    >
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.conversation_id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
        renderItem={({ item }) => {
          const otherUserId =
            item.sender_id === userId
              ? item.receiver_id
              : item.sender_id;

          return (
            <Pressable
              onPress={() =>
                router.push(`./messages/${item.conversation_id}`)
              }
              style={[
                styles.row,
                { backgroundColor: theme.card },
              ]}
            >
              <View style={styles.textWrap}>
                <Text
                  style={[
                    styles.user,
                    { color: theme.text },
                  ]}
                  numberOfLines={1}
                >
                  {otherUserId}
                </Text>

                <Text
                  style={[
                    styles.preview,
                    { color: theme.subText },
                  ]}
                  numberOfLines={1}
                >
                  {item.message}
                </Text>
              </View>

              <Text
                style={[
                  styles.time,
                  { color: theme.subText },
                ]}
              >
                {new Date(item.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

/* ------------------------------
   Styles
------------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  textWrap: {
    flex: 1,
    marginRight: 8,
  },
  user: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  preview: {
    fontSize: 14,
  },
  time: {
    fontSize: 12,
  },
});
