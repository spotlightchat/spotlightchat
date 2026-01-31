import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Switch,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { useContext } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ThemeContext } from "./_layout";
import { supabase } from "../lib/supabase";

export default function SettingsPage() {
  const router = useRouter();
  const { isDark, toggleTheme, theme } = useContext(ThemeContext);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.log("Logout error:", err);
    }
    router.replace("/login");
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* ---------------- HEADER ---------------- */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ACCOUNT */}
        <SectionHeader title="Account" theme={theme} />
        <SettingsItem label="Account Settings" onPress={() => router.push("/account")} theme={theme} />
        <SettingsItem label="Account Safety" onPress={() => router.push("/security")} theme={theme} />

        {/* PREFERENCES */}
        <SectionHeader title="Preferences" theme={theme} />
        <SettingsItem label="Notification Settings" onPress={() => router.push("/notifications")} theme={theme} />
        <SettingsItem label="Language" onPress={() => router.push("/language")} theme={theme} />

        {/* CONTENT */}
        <SectionHeader title="Content" theme={theme} />
        <SettingsItem label="Bookmarks" onPress={() => router.push("/bookmarks")} theme={theme} />
        <SettingsItem label="Marketplace Listings" onPress={() => router.push("./marketplace")} theme={theme} />
        <SettingsItem label="Categories" onPress={() => router.push("/categories")} theme={theme} />

        {/* APPEARANCE */}
        <SectionHeader title="Appearance" theme={theme} />
        <View style={[styles.row, { borderBottomColor: theme.border }]}>
          <Text style={[styles.label, { color: theme.text }]}>Dark Mode</Text>
          <Switch
  value={isDark}
  onValueChange={toggleTheme} // <- this now updates AND persists
  trackColor={{ false: "#AAA", true: theme.primary }}
  thumbColor="#FFF"
/>
        </View>

        {/* SUPPORT */}
        <SectionHeader title="Support" theme={theme} />
        <SettingsItem label="Help" onPress={() => router.push("/help")} theme={theme} />
        <SettingsItem label="About" onPress={() => router.push("/about")} theme={theme} />
        <SettingsItem label="Terms Of Service" onPress={() => router.push("/terms")} theme={theme} />
        <SettingsItem label="Updates" onPress={() => router.push("/updates")} theme={theme} />

        {/* ---------------- LOGOUT BUTTON ---------------- */}
        <Pressable style={[styles.logoutButton]} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>

        <View style={{ height: 30 }} /> {/* bottom padding */}
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------------- COMPONENTS ---------------- */

function SectionHeader({ title, theme }: any) {
  return (
    <View style={{ width: "100%" }}>
      <Text style={[styles.sectionHeader, { color: theme?.subText ?? "#999" }]}>
        {title ?? ""}
      </Text>
    </View>
  );
}

function SettingsItem({ label, onPress, theme }: any) {
  return (
    <Pressable
      style={[styles.row, { borderBottomColor: theme?.border ?? "#ccc" }]}
      onPress={onPress ?? (() => {})}
    >
      <Text style={[styles.label, { color: theme?.text ?? "#000" }]}>
        {label ?? ""}
      </Text>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={theme?.subText ?? "#999"}
      />
    </Pressable>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  scrollContent: {
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "600",
  },

  sectionHeader: {
    marginTop: 24,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
  },

  label: {
    fontSize: 16,
    fontWeight: "500",
  },

  logoutButton: {
    marginTop: 30,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: "#EB253F",
  },

  logoutText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 16,
  },
});
