import { View, Text, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function IncomingCall() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const accept = async () => {
    const { data } = await supabase
      .from("call_logs")
      .update({ status: "active" })
      .eq("id", id)
      .select()
      .single();

    router.replace(`/call/room/${data.channel_id}`);
  };

  const decline = async () => {
    await supabase
      .from("call_logs")
      .update({ status: "declined", ended_at: new Date() })
      .eq("id", id);

    router.back();
  };

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Incoming Call</Text>

      <Pressable onPress={accept}>
        <Text style={{ color: "green", fontSize: 18 }}>Accept</Text>
      </Pressable>

      <Pressable onPress={decline}>
        <Text style={{ color: "red", fontSize: 18 }}>Decline</Text>
      </Pressable>
    </View>
  );
}
