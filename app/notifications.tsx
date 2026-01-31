import { View, Text, StyleSheet, FlatList } from "react-native";

const mockNotifications = [
  { id: "1", message: "John liked your post." },
  { id: "2", message: "New follower: Sakura." },
  { id: "3", message: "Your post was shared in a Cove." },
];

export default function NotificationsPage() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifications</Text>
      <FlatList
        data={mockNotifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.notification}>
            <Text style={styles.message}>{item.message}</Text>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#F4F5F7" },
  title: { fontSize: 24, fontWeight: "600", marginBottom: 20 },
  notification: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#DDD" },
  message: { fontSize: 14, color: "#333" },
});
