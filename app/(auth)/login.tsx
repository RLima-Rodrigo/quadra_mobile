import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { getErrorMessage } from "../../src/api/rpcClient";
import { useAuth } from "../../src/auth/AuthContext";
import { Button } from "../../src/components/Button";
import { TextField } from "../../src/components/TextField";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const { colors, spacing, typography } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError("Preencha e-mail e senha");
      return;
    }
    setLoading(true);
    try {
      await login({ email: email.trim(), password });
      router.replace("/(app)/(tabs)");
    } catch (e) {
      setError(getErrorMessage(e, "E-mail ou senha inválidos"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.xl, justifyContent: "center", gap: spacing.lg }}>
        <View style={{ gap: spacing.xs }}>
          <Text style={{ color: colors.text, ...typography.h1 }}>Bem-vindo de volta</Text>
          <Text style={{ color: colors.textMuted, ...typography.body }}>Entre com sua conta para continuar</Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <TextField
            label="E-mail"
            placeholder="voce@exemplo.com"
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            value={email}
            onChangeText={setEmail}
          />
          <TextField
            label="Senha"
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoComplete="password"
            value={password}
            onChangeText={setPassword}
            rightElement={
              <Pressable onPress={() => setShowPassword(s => !s)} hitSlop={10}>
                <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={20} color={colors.textFaint} />
              </Pressable>
            }
          />
          {error ? <Text style={{ color: colors.danger, ...typography.caption }}>{error}</Text> : null}
        </View>

        <Button label="Entrar" onPress={handleSubmit} loading={loading} />

        <Pressable onPress={() => router.push("/(auth)/register")} style={{ alignSelf: "center", marginTop: spacing.sm }}>
          <Text style={{ color: colors.textMuted, ...typography.caption }}>
            Não tem conta? <Text style={{ color: colors.primary, fontWeight: "700" }}>Cadastre-se</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
