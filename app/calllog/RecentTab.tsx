import { View, Text, FlatList } from "react-native";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RecentTab() {
  const [calls, setCalls] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("call_logs")
        .select("*")
        .order("started_at", { ascending: false });
      setCalls(data || []);
    };
    load();
  }, []);

  return (
    <FlatList
      data={calls}
      keyExtractor={(i) => i.id}
      renderItem={({ item }) => (
        <Text style={{ padding: 16 }}>
          {item.channel_id}
        </Text>
      )}
    />
  );
}
