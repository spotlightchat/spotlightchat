import { View, Text } from "react-native";
import { useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function CallWaiting() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  useEffect(() => {
    const sub = supabase
      .channel("call-status")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "call_logs",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          if (payload.new.status === "active") {
            router.replace(`/call/room/${payload.new.channel_id}`);
          }
          if (payload.new.status === "declined") {
            router.back();
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Calling…</Text>
    </View>
  );
}
