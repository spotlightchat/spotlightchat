// File: app/friends.tsx
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "./_layout";

export default function FriendsPage() {
  const { theme } = useContext(ThemeContext);
  const [friends, setFriends] = useState<any[]>([]);
  const [pending, setPending] = useState<any[]>([]);

  const userId = supabase.auth.user()?.id;

  useEffect(() => {
    const fetchFriends = async () => {
      const { data: accepted } = await supabase
        .from("friends")
        .select("*, users!friend_id(*)")
        .or(`user_id.eq.${userId},friend_id.eq.${userId}`)
        .eq("status", "accepted");

      const { data: requests } = await supabase
        .from("friends")
        .select("*, users!friend_id(*)")
        .eq("friend_id", userId)
        .eq("status", "pending");

      setFriends(accepted || []);
      setPending(requests || []);
    };
    fetchFriends();
  }, []);

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Friends</Text>

      {pending.length > 0 && (
        <>
          <Text style={[styles.section, { color: theme.subText }]}>Pending Requests</Text>
          {pending.map((f) => (
            <Pressable key={f.id} style={[styles.row, { borderBottomColor: theme.border }]}>
              <Text style={[styles.friendName, { color: theme.text }]}>{f.users.display_name || f.users.username}</Text>
              <Pressable style={[styles.button, { backgroundColor: theme.primary }]}>
                <Text style={{ color: "#FFF" }}>Confirm</Text>
              </Pressable>
            </Pressable>
          ))}
        </>
      )}

      <Text style={[styles.section, { color: theme.subText }]}>Friends</Text>
      {friends.map((f) => (
        <View key={f.id} style={[styles.row, { borderBottomColor: theme.border }]}>
          <Text style={[styles.friendName, { color: theme.text }]}>{f.users.display_name || f.users.username}</Text>
        </View>
      ))}
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 20 },
  section: { fontSize: 13, fontWeight: "600", marginTop: 24, marginBottom: 8, textTransform: "uppercase" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1 },
  friendName: { fontSize: 16, fontWeight: "500" },
  button: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
});
