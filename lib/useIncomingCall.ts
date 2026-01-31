import { useEffect } from "react";
import { supabase } from "./supabase";
import { useRouter } from "expo-router";

export function useIncomingCall(userId?: string) {
  const router = useRouter();

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("incoming-calls")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "call_logs",
          filter: `receiver_id=eq.${userId}`,
        },
        (payload) => {
          router.push(`./call/incoming/${payload.new.id}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);
}
