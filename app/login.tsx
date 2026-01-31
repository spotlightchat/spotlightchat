import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { supabase } from "../lib/supabase";
import { ThemeContext } from "../app/_layout";

interface AuthFormProps {
  onAuthSuccess: () => void;
}

export default function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const { theme } = useContext(ThemeContext);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [birthday, setBirthday] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const validateAge = (birthdayStr: string) => {
    const [m, d, y] = birthdayStr.split("/");
    const birthDate = new Date(Number(y), Number(m) - 1, Number(d));
    if (isNaN(birthDate.getTime())) return false;

    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    if (
      today.getMonth() < birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age >= 16;
  };

  const handleAuth = async () => {
    if (!email || !password || (!isLogin && (!username || !birthday))) {
      Alert.alert("Missing info", "Please complete all required fields.");
      return;
    }

    if (!isLogin && !validateAge(birthday)) {
      Alert.alert("Age restriction", "You must be at least 16 years old.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) onAuthSuccess?.();
      } else {
        const cleanPhone = phone.replace(/\D/g, "");
        const metadata = {
          username: username.trim().slice(0, 30),
          ...(cleanPhone ? { phone: cleanPhone } : {}),
          ...(birthday ? { birthday } : {}),
        };

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: metadata },
        });
        if (error) throw error;

        // Call server-side function to create user in public.users
        await fetch("//localhost8081/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: data.user?.id,
            email,
            username: metadata.username,
            phone: metadata.phone,
            birthday: metadata.birthday
          }),
        });

        Alert.alert(
          "Verify your email",
          "Check your inbox to finish creating your account."
        );

        setIsLogin(true);
      }
    } catch (e: any) {
      Alert.alert("Authentication error", e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Image
          source={require("../assets/images/login-icon.png")}
          style={styles.logo}
        />

        <Text style={[styles.title, { color: theme.text }]}>
          {isLogin ? "Welcome back" : "Create your account"}
        </Text>

        <Text style={[styles.subtitle, { color: theme.subText }]}>
          {isLogin
            ? "Quiet. Personal. Yours."
            : "Join a space built for calm connection."}
        </Text>

        <Input placeholder="Email" value={email} onChangeText={setEmail} theme={theme} />
        <Input
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          theme={theme}
        />

        {!isLogin && (
          <>
            <Input placeholder="Username" value={username} onChangeText={setUsername} theme={theme} />
            <Input placeholder="Birthday (MM/DD/YYYY)" value={birthday} onChangeText={setBirthday} theme={theme} />
            <Input placeholder="Phone (optional)" value={phone} onChangeText={setPhone} theme={theme} />
          </>
        )}

        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={handleAuth}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? "Please wait…" : isLogin ? "Login" : "Sign Up"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setIsLogin(!isLogin)} style={styles.switchWrap}>
          <Text style={[styles.switchText, { color: theme.primary }]}>
            {isLogin ? "Don’t have an account? Sign up" : "Already have an account? Login"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

/* ---------- Input Component ---------- */
function Input({ theme, ...props }: any) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={theme.subText}
      style={[
        styles.input,
        {
          backgroundColor: theme.background,
          color: theme.text,
          borderColor: theme.border,
        },
      ]}
    />
  );
}

/* ---------- Styles ---------- */
const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", padding: 20 },
  card: { borderRadius: 20, padding: 24, borderWidth: 1 },
  logo: { width: 100, height: 100, alignSelf: "center", marginBottom: 20, borderRadius: 40 },
  title: { fontSize: 26, fontWeight: "600", textAlign: "center" },
  subtitle: { fontSize: 14, textAlign: "center", marginTop: 6, marginBottom: 24 },
  input: { borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 12 },
  button: { paddingVertical: 14, borderRadius: 14, marginTop: 10 },
  buttonText: { color: "#FFF", fontSize: 16, fontWeight: "600", textAlign: "center" },
  switchWrap: { marginTop: 18, alignItems: "center" },
  switchText: { fontSize: 14, fontWeight: "500" },
});
