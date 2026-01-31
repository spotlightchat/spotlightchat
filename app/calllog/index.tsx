import { View, Text, Pressable, StyleSheet } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import ContactsTab from "./ContactTab";
import RecentTab from "./RecentTab";
import SearchTab from "./SearchTab";

type Tab = "contacts" | "recent" | "search";

export default function CallLogScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("contacts");

  const renderTab = () => {
    switch (tab) {
      case "contacts":
        return <ContactsTab />;
      case "recent":
        return <RecentTab />;
      case "search":
        return <SearchTab />;
    }
  };

  return (
    <View style={styles.container}>
      {/* New Call Card */}
      <View style={styles.card}>
        <Ionicons name="call-outline" size={32} color="#2563EB" />
        <Text style={styles.cardText}>Start a voice call</Text>

        <Pressable
          style={styles.callButton}
          onPress={() => router.push("./newcall")} // or your call creation screen
        >
          <Text style={styles.callText}>New Call</Text>
        </Pressable>
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        <TabButton
          label="Contacts"
          active={tab === "contacts"}
          onPress={() => setTab("contacts")}
        />
        <TabButton
          label="Recent"
          active={tab === "recent"}
          onPress={() => setTab("recent")}
        />
        <TabButton
          label="Search"
          active={tab === "search"}
          onPress={() => setTab("search")}
        />
      </View>

      {/* Tab Content */}
      <View style={styles.content}>{renderTab()}</View>
    </View>
  );
}

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tabButton, active && styles.activeTab]}
    >
      <Text style={[styles.tabText, active && styles.activeText]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  card: {
    backgroundColor: "#FFF",
    padding: 5,
    borderRadius: 16,
    marginBottom: 16,
    alignItems: "center",
    elevation: 2,
    marginHorizontal: 16,
  },
  cardText: { marginVertical: 8, color: "#555", fontSize: 16 },
  callButton: {
    backgroundColor: "#2563EB",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  callText: { color: "#FFF", fontWeight: "600" },

  tabs: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },
  activeTab: {
    backgroundColor: "#2563EB",
  },
  tabText: {
    fontWeight: "600",
    color: "#555",
  },
  activeText: {
    color: "#FFF",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
});
