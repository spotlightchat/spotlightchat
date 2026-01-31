import { View, Text, StyleSheet, SafeAreaView } from "react-native";
import { useContext } from "react";
import { ThemeContext } from "./_layout";

export default function NotificationSettings() {
  const { theme } = useContext(ThemeContext);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Notification Settings</Text>
      <Text style={[styles.text, { color: theme.subText }]}>
        Control push and in-app notifications.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 12 },
  text: { fontSize: 14 },
});
