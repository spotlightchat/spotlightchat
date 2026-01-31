import { View, Pressable, Text } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  createAgoraRtcEngine,
  ChannelProfileType,
  ClientRoleType,
  RtcSurfaceView,
} from "react-native-agora";
import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";

const APP_ID = "YOUR_AGORA_APP_ID";

export default function CallRoom() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const engine = useRef<any>(null);
  const [muted, setMuted] = useState(false);
  const [videoOff, setVideoOff] = useState(false);

  useEffect(() => {
    engine.current = createAgoraRtcEngine();
    engine.current.initialize({
      appId: APP_ID,
      channelProfile: ChannelProfileType.ChannelProfileCommunication,
    });

    engine.current.enableVideo();
    engine.current.joinChannel(
      null,
      id as string,
      null,
      0,
      { clientRoleType: ClientRoleType.ClientRoleBroadcaster }
    );

    return () => {
      engine.current.leaveChannel();
      engine.current.release();
    };
  }, []);

  const endCall = async () => {
    await supabase
      .from("call_logs")
      .update({ status: "ended", ended_at: new Date() })
      .eq("channel_id", id);

    router.replace("/calls");
  };

  return (
    <View style={{ flex: 1 }}>
      <RtcSurfaceView canvas={{ uid: 0 }} style={{ flex: 1 }} />

      <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
        <Pressable
          onPress={() => {
            engine.current.muteLocalAudioStream(!muted);
            setMuted(!muted);
          }}
        >
          <Text>{muted ? "Unmute" : "Mute"}</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            engine.current.enableLocalVideo(videoOff);
            setVideoOff(!videoOff);
          }}
        >
          <Text>{videoOff ? "Video On" : "Video Off"}</Text>
        </Pressable>

        <Pressable onPress={endCall}>
          <Text style={{ color: "red" }}>End</Text>
        </Pressable>
      </View>
    </View>
  );
}
