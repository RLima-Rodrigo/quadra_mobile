import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../src/components/Button";
import { useTheme } from "../../src/theme/ThemeProvider";

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors, spacing, radius, typography } = useTheme();

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.primary }]}>
      <View style={[styles.hero, { padding: spacing.xl }]}>
        <View
          style={[
            styles.logo,
            { backgroundColor: "rgba(255,255,255,0.16)", borderRadius: radius.xl, marginBottom: spacing.lg },
          ]}
        >
          <Ionicons name="basketball-outline" size={40} color="#fff" />
        </View>
        <Text style={[styles.title, { color: "#fff" }]}>GymCourt</Text>
        <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.85)" }]}>
          Reserve quadras, acompanhe sua mensalidade e receba notificações em tempo real — tudo no seu bolso.
        </Text>
      </View>

      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl },
        ]}
      >
        <View style={{ gap: spacing.md }}>
          <Button label="Entrar" onPress={() => router.push("/(auth)/login")} />
          <Button label="Criar conta" variant="outline" onPress={() => router.push("/(auth)/register")} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  hero: { flex: 1, alignItems: "center", justifyContent: "center" },
  logo: { width: 84, height: 84, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 34, fontWeight: "800", letterSpacing: -0.6, marginBottom: 8 },
  subtitle: { fontSize: 15, textAlign: "center", lineHeight: 22, maxWidth: 300 },
  sheet: { paddingBottom: 40 },
});
