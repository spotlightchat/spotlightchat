import { View, Text, StyleSheet, SafeAreaView } from "react-native";
import { useContext } from "react";
import { ThemeContext } from "./_layout";

export default function AccountSecurity() {
  const { theme } = useContext(ThemeContext);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Account Safety</Text>
      <Text style={[styles.text, { color: theme.subText }]}>
        Password, two-factor authentication, and security settings.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 12 },
  text: { fontSize: 14 },
});
