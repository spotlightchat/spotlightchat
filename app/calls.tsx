import { View, Text, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function CallsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Calls</Text>

      <View style={styles.card}>
        <Ionicons name="call-outline" size={32} color="#2563EB" />
        <Text style={styles.text}>Start a voice or video call</Text>

        <Pressable style={styles.callButton}>
          <Text style={styles.callText}>New Call</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#FFF",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    elevation: 2,
  },
  text: {
    marginVertical: 12,
    color: "#555",
  },
  callButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  callText: {
    color: "#FFF",
    fontWeight: "600",
  },
});
