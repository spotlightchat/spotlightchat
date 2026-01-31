import { Stack, useRouter, usePathname } from "expo-router";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { createContext, useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from '@react-native-async-storage/async-storage';


/* ---------------- THEME SETUP ---------------- */
export const ThemeContext = createContext<any>(null);

const lightTheme = {
  background: "#F4F5F7",
  card: "#FFFFFF",
  text: "#111111",
  subText: "#666666",
  border: "#DDDDDD",
  primary: "#eb253f",
  iconInactive: "#444",
};

const darkTheme = {
  background: "#0B0B0F",
  card: "#16161D",
  text: "#FFFFFF",
  subText: "#9CA3AF",
  border: "#2A2A32",
  primary: "#eb253f",
  iconInactive: "#9CA3AF",
};

/* ---------------- ROOT LAYOUT ---------------- */
export default function RootLayout() {
  const router = useRouter();
  const pathname = usePathname();

  const [isDark, setIsDark] = useState(false);
  const theme = isDark ? darkTheme : lightTheme;

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  /* ---------------- INIT SESSION ---------------- */

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme');
        if (savedTheme === 'dark') setIsDark(true);
        if (savedTheme === 'light') setIsDark(false);
      } catch (e) {
        console.log('Failed to load theme', e);
      }
    };
    loadTheme();
  }, []);

  /* ---------------- TOGGLE & SAVE THEME ---------------- */
  const toggleTheme = async () => {
    try {
      const newTheme = !isDark;
      setIsDark(newTheme);
      await AsyncStorage.setItem('@theme', newTheme ? 'dark' : 'light');
    } catch (e) {
      console.log('Failed to save theme', e);
    }
  };

  useEffect(() => {
    const init = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  /* ---------------- AUTH REDIRECTS ---------------- */
  useEffect(() => {
    if (loading) return;

    if (!session && pathname !== "/login" && pathname !== "/signup") {
      router.replace("/login");
      return;
    }

    if (session && (pathname === "/login" || pathname === "/signup")) {
      router.replace("/");
    }
  }, [loading, session, pathname]);

  /* ---------------- LOADING SCREEN ---------------- */
  if (loading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center", backgroundColor: theme.background }]}>
          <Text style={{ color: theme.text }}>Loading...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <ThemeContext.Provider value={{ isDark, setIsDark, toggleTheme, theme }}>
      <SafeAreaProvider>
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={["top", "bottom"]}>

          {/* HEADER */}
          {session && <Header session={session} router={router} theme={theme} pathname={pathname} />}

          {/* PAGE CONTENT */}
          <View style={{ flex: 1 }}>
            <Stack screenOptions={{ headerShown: false }} />
          </View>

          {/* BOTTOM NAV */}
          {session && (
            <View style={[styles.bottomNav, { backgroundColor: theme.card, borderTopColor: theme.border }]}>
              <Tab icon="home" label="Home" active={pathname === "/"} theme={theme} onPress={() => router.push("/")} />
              <Tab icon="chatbubble" label="Chat" active={pathname === "/messages"} theme={theme} onPress={() => router.push("/messages")} />
              <Tab icon="call" label="Calls" active={pathname === "./calllog"} theme={theme} onPress={() => router.push("./calllog")} />
              <Tab icon="people" label="Community" active={pathname === "/explore"} theme={theme} onPress={() => router.push("/explore")} />
              <Tab icon="person" label="Profile" active={pathname === "/profile"} theme={theme} onPress={() => router.push("/profile")} />
            </View>
          )}

        </SafeAreaView>
      </SafeAreaProvider>
    </ThemeContext.Provider>
  );
}

/* ---------------- HEADER COMPONENT ---------------- */
function Header({ session, router, theme, pathname }: any) {
  const showBackButton = pathname !== "/";

  return (
    <View style={styles.headerContainer}>
      {/* LEFT: Back button */}
      {showBackButton ? (
        <Pressable onPress={() => router.back()} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </Pressable>
      ) : (
        <View style={{ width: 36 }} /> // placeholder
      )}

      {/* CENTER: Top Tabs */}
      <View style={styles.topTabs}>
        <Pressable style={styles.topTabButton} onPress={() => router.push("/post/create")}>
          <Ionicons name="add-circle-outline" size={20} color={theme.primary} />
          <Text style={[styles.topTabText, { color: theme.primary }]}>Create</Text>
        </Pressable>
        <Pressable style={styles.topTabButton} onPress={() => router.push("/feed")}>
          <Ionicons name="earth-outline" size={20} color={theme.primary} />
          <Text style={[styles.topTabText, { color: theme.primary }]}>New Updates</Text>
        </Pressable>
      </View>

      {/* RIGHT: Settings / Notifications */}
      <View style={styles.headerIcons}>
        <Pressable onPress={() => router.push("/notifications")} style={{ alignItems: "center" }}>
          <Ionicons name="notifications-outline" size={24} color={theme.text} />
          <Text style={{ color: theme.text, fontSize: 10 }}>Alerts</Text>
        </Pressable>
        <Pressable onPress={() => router.push("/settings")} style={{ alignItems: "center" }}>
          <Ionicons name="settings-outline" size={24} color={theme.text} />
          <Text style={{ color: theme.text, fontSize: 10 }}>Settings</Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ---------------- TAB COMPONENT ---------------- */
function Tab({ icon, label, active, onPress, theme }: any) {
  return (
    <Pressable style={styles.navItem} onPress={onPress}>
      <Ionicons name={icon} size={22} color={active ? theme.primary : theme.iconInactive} />
      <Text style={{ color: active ? theme.primary : theme.iconInactive, fontSize: 11, marginTop: 2, fontWeight: active ? "600" : "400" }}>
        {label}
      </Text>
    </Pressable>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },

  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  topTabs: { flexDirection: "row", gap: 12 },
  topTabButton: { flexDirection: "row", alignItems: "center", gap: 4 },
  topTabText: { fontSize: 14, fontWeight: "600" },
  headerIcons: { flexDirection: "row", gap: 20 },

  bottomNav: { flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingVertical: 12, borderTopWidth: 1 },
  navItem: { alignItems: "center" },
});
