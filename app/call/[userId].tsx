import { View, Text, Pressable } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { supabase } from "@/lib/supabase";
import { v4 as uuid } from "uuid";

export default function StartCall() {
  const { userId } = useLocalSearchParams();
  const router = useRouter();

  const startCall = async () => {
    const channel = uuid();
    const me = (await supabase.auth.getUser()).data.user!.id;

    await supabase.from("call_logs").insert({
      caller_id: me,
      receiver_id: userId,
      channel_id: channel,
    });

    router.replace(`/call/wait/${call.id}`);

    router.replace(`./call/room/${channel}`);
  };

  return (
    <View>
      <Text>Start Call</Text>
      <Pressable onPress={startCall}>
        <Text>Call</Text>
      </Pressable>
    </View>
  );
}
