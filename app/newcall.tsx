import { View, Text, StyleSheet, Pressable, TextInput, KeyboardAvoidingView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function NewCallScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [showKeypad, setShowKeypad] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const searchUser = async () => {
    if (!query) return null;
    const { data, error } = await supabase
      .from("users")
      .select("id, username")
      .ilike("username", `%${query}%`)
      .limit(1);

    if (error) {
      console.log("Search error:", error);
      return null;
    }

    if (data?.length) {
      setSelectedUserId(data[0].id);
    } else {
      setSelectedUserId(null);
    }
  };

  const handleQRCodeScan = (scannedUserId: string) => {
    setSelectedUserId(scannedUserId);
  };

  const startCall = () => {
    if (!selectedUserId) return;
    router.push(`/call/${selectedUserId}`);
  };

  const keypadButtons = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    ["*", "0", "#"],
  ];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <Text style={styles.title}>New Call</Text>

      {/* Search Row */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="Search user or phon..."
          placeholderTextColor="#999"
          style={styles.input}
          value={query}
          onChangeText={setQuery}
        />
        <Pressable style={styles.iconButton} onPress={searchUser}>
          <Ionicons name="search-outline" size={24} color="#2563EB" />
        </Pressable>
        <Pressable style={styles.iconButton} onPress={() => router.push("./scanqr")}>
          <Ionicons name="camera-outline" size={24} color="#2563EB" />
        </Pressable>
      </View>

      {/* Keypad toggle */}
      <Pressable onPress={() => setShowKeypad(!showKeypad)} style={styles.toggleKeypad}>
        <Text style={{ color: "#2563EB" }}>{showKeypad ? "Hide Keypad" : "Show Keypad"}</Text>
      </Pressable>

      {/* Standard Keypad */}
      {showKeypad && (
        <View style={styles.keypad}>
          {keypadButtons.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.keypadRow}>
              {row.map((k) => (
                <Pressable
                  key={k}
                  style={styles.key}
                  onPress={() => setQuery((prev) => prev + k)}
                >
                  <Text style={styles.keyText}>{k}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      )}

      {/* Call Button */}
      {selectedUserId && (
        <Pressable style={styles.callButton} onPress={startCall}>
          <Text style={styles.callText}>Call User</Text>
        </Pressable>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 20 },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginRight: 8,
  },
  iconButton: {
    padding: 8,
    marginLeft: 4,
  },
  toggleKeypad: {
    marginBottom: 12,
    alignItems: "center",
  },
  keypad: {
    marginBottom: 16,
  },
  keypadRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  key: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: { fontSize: 24, fontWeight: "600", color: "#333" },
  callButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  callText: { color: "#FFF", fontWeight: "600", fontSize: 16 },
});
