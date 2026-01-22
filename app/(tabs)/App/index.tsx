import { View, Text, Image, Pressable, StyleSheet, SafeAreaView } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function HomeIndex() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome, Michael</Text>
          <Text style={styles.subText}>Your space. Quiet. On your terms.</Text>
        </View>
        <View style={styles.headerIcons}>
          <Pressable onPress={() => router.push("/notifications")}>
            <Ionicons name="notifications-outline" size={22} color="#333" />
          </Pressable>
          <Pressable onPress={() => router.push("/settings")}>
            <Ionicons name="settings-outline" size={22} color="#333" />
          </Pressable>
        </View>
      </View>

      {/* Hero Image (User Customizable) */}
      <Pressable style={styles.imageWrapper} onPress={() => router.push("/profile")}> 
        <Image
          source={{ uri: "https://images.unsplash.com/photo-1508675801609-77c4f4c8e6b1" }}
          style={styles.heroImage}
        />
        <View style={styles.imageOverlay}>
          <Text style={styles.overlayText}>Tap to edit home image</Text>
        </View>
      </Pressable>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <QuickAction icon="person-outline" label="Profile" onPress={() => router.push("/profile")} />
        <QuickAction icon="chatbubble-outline" label="Messages" onPress={() => router.push("/messages")} />
        <QuickAction icon="add-circle-outline" label="Post" onPress={() => router.push("/post/create")} />
        <QuickAction icon="call-outline" label="Calls" onPress={() => router.push("/calls")} />
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Tab icon="home" label="Home" active />
        <Tab icon="chatbubble" label="Chat" onPress={() => router.push("/messages")} />
        <Tab icon="add-circle" label="Post" onPress={() => router.push("/post/create")} />
        <Tab icon="call" label="Calls" onPress={() => router.push("/calls")} />
        <Tab icon="person" label="Profile" onPress={() => router.push("/profile")} />
      </View>
    </SafeAreaView>
  );
}

function QuickAction({ icon, label, onPress }) {
  return (
    <Pressable style={styles.actionBtn} onPress={onPress}>
      <Ionicons name={icon} size={20} color="#222" />
      <Text style={styles.actionText}>{label}</Text>
    </Pressable>
  );
}

function Tab({ icon, label, active, onPress }) {
  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color={active ? "#2563EB" : "#777"} />
      <Text style={[styles.navText, active && styles.navActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F5F7",
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  welcome: {
    fontSize: 22,
    fontWeight: "600",
    color: "#111",
  },
  subText: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  headerIcons: {
    flexDirection: "row",
    gap: 16,
  },
  imageWrapper: {
    margin: 20,
    borderRadius: 18,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: 230,
  },
  imageOverlay: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.4)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  overlayText: {
    fontSize: 11,
    color: "#FFF",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  actionBtn: {
    backgroundColor: "#FFF",
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    elevation: 2,
  },
  actionText: {
    marginTop: 6,
    fontSize: 12,
    color: "#222",
  },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#DDD",
    backgroundColor: "#FFF",
    marginTop: "auto",
  },
  navItem: {
    alignItems: "center",
  },
  navText: {
    fontSize: 11,
    color: "#777",
    marginTop: 2,
  },
  navActive: {
    color: "#2563EB",
    fontWeight: "600",
  },
});