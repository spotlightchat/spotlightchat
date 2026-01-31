import { Stack, useRouter, usePathname } from "expo-router";
import { View, Text, Pressable, StyleSheet, SafeAreaView } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Welcome, Itachi Kyo!</Text>
          <Text style={styles.subText}>Your space. Quiet. On your terms.</Text>
        </View>

        <View style={styles.headerIcons}>
          <Pressable onPress={() => router.push("/notifications")}>
            <Ionicons name="notifications-outline" size={24} color="#333" />
          </Pressable>
          <Pressable onPress={() => router.push("/settings")}>
            <Ionicons name="settings-outline" size={24} color="#333" />
          </Pressable>
        </View>
      </View>

      {/* CENTER TABS WITH ICONS — PERSISTENT */}
      <View style={styles.centerTabs}>
        <QuickTab icon="add-circle" label="Post" active={pathname.startsWith("/post")} onPress={() => router.push("/post/create")} />
        <QuickTab icon="earth" label="Feed" active={pathname === "/feed"} onPress={() => router.push("/feed")} />
        <QuickTab icon="play-circle" label="Movies" active={pathname === "/movies"} onPress={() => router.push("/movies")} />
        <QuickTab icon="game-controller" label="Games" active={pathname === "/games"} onPress={() => router.push("/games")} />
        <QuickTab icon="search" label="Explore" active={pathname === "/explore"} onPress={() => router.push("/explore")} />
      </View>

      {/* PAGE CONTENT */}
      <View style={{ flex: 1 }}>
        <Stack screenOptions={{ headerShown: false }} />
      </View>

      {/* BOTTOM NAV — PERSISTENT */}
      <View style={styles.bottomNav}>
        <Tab icon="home" label="Home" active={pathname === "/"} onPress={() => router.push("/")} />
        <Tab icon="chatbubble" label="Chat" active={pathname === "/messages"} onPress={() => router.push("/messages")} />
        <Tab icon="call" label="Calls" active={pathname === "/calls"} onPress={() => router.push("/calls")} />
        <Tab icon="person" label="Profile" active={pathname === "/profile"} onPress={() => router.push("/profile")} />
      </View>
    </SafeAreaView>
  );
}

function QuickTab({ icon, label, active, onPress }: { icon: string; label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={[styles.quickTab, active && styles.quickTabActive]} onPress={onPress}>
      <Ionicons name={icon as any} size={20} color={active ? "#FFF" : "#444"} />
      <Text style={[styles.quickTabText, active && styles.quickTabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Tab({ icon, label, active, onPress }: { icon: string; label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      <Ionicons name={icon as any} size={22} color={active ? "#2563EB" : "#444"} />
      <Text style={[styles.navText, active && styles.navActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F4F5F7" },
  header: { paddingHorizontal: 20, paddingTop: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  welcome: { fontSize: 22, fontWeight: "600", color: "#111" },
  subText: { fontSize: 14, color: "#666", marginTop: 4 },
  headerIcons: { flexDirection: "row", gap: 20 },
  centerTabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 10,
    borderRadius: 16,
    elevation: 2,
    marginVertical: 10,
  },
  quickTab: { alignItems: "center", flex: 1, paddingVertical: 6, borderRadius: 12 },
  quickTabActive: { backgroundColor: "#2563EB" },
  quickTabText: { fontSize: 12, fontWeight: "500", color: "#444", marginTop: 4 },
  quickTabTextActive: { color: "#FFF" },
  bottomNav: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#DDD",
    backgroundColor: "#FFF",
  },
  navItem: { alignItems: "center" },
  navText: { fontSize: 11, color: "#777", marginTop: 2 },
  navActive: { color: "#2563EB", fontWeight: "600" },
});
