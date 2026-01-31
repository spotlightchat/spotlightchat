import { View, Text, FlatList, Pressable } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";

export default function ContactsTab() {
  const [contacts, setContacts] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("contacts")
        .select("contact_user_id");
      setContacts(data || []);
    };
    load();
  }, []);

  return (
    <FlatList
      data={contacts}
      keyExtractor={(i) => i.contact_user_id}
      renderItem={({ item }) => (
        <Pressable
          onPress={() =>
            router.push(`/call/${item.contact_user_id}`)
          }
        >
          <Text style={{ padding: 16 }}>
            {item.contact_user_id}
          </Text>
        </Pressable>
      )}
    />
  );
}
