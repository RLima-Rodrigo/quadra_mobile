import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { getErrorMessage } from "../../src/api/rpcClient";
import { useAuth } from "../../src/auth/AuthContext";
import { Button } from "../../src/components/Button";
import { TextField } from "../../src/components/TextField";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { colors, spacing, typography } = useTheme();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError("Preencha nome, e-mail e uma senha com pelo menos 6 caracteres");
      return;
    }
    setLoading(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password, phone: phone.trim() || undefined });
      router.replace("/(app)/(tabs)");
    } catch (e) {
      setError(getErrorMessage(e, "Não foi possível criar sua conta"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: spacing.xl, justifyContent: "center", gap: spacing.lg }}>
        <View style={{ gap: spacing.xs }}>
          <Text style={{ color: colors.text, ...typography.h1 }}>Criar conta</Text>
          <Text style={{ color: colors.textMuted, ...typography.body }}>Leva menos de um minuto</Text>
        </View>

        <View style={{ gap: spacing.md }}>
          <TextField label="Nome completo" placeholder="Seu nome" value={name} onChangeText={setName} autoComplete="name" />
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
            label="Telefone (opcional)"
            placeholder="(00) 00000-0000"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <TextField
            label="Senha"
            placeholder="Mínimo 6 caracteres"
            secureTextEntry
            autoCapitalize="none"
            value={password}
            onChangeText={setPassword}
          />
          {error ? <Text style={{ color: colors.danger, ...typography.caption }}>{error}</Text> : null}
        </View>

        <Button label="Criar conta" onPress={handleSubmit} loading={loading} />

        <Pressable onPress={() => router.push("/(auth)/login")} style={{ alignSelf: "center", marginTop: spacing.sm }}>
          <Text style={{ color: colors.textMuted, ...typography.caption }}>
            Já tem conta? <Text style={{ color: colors.primary, fontWeight: "700" }}>Entrar</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
