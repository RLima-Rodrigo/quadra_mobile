import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Pressable, Text, View } from "react-native";
import { isStaffRole, useAuth } from "../../../src/auth/AuthContext";
import { Card } from "../../../src/components/Card";
import { ScreenContainer } from "../../../src/components/ScreenContainer";
import { useTheme } from "../../../src/theme/ThemeProvider";

const ROLE_LABELS: Record<string, string> = {
  admin: "Administrador",
  employee: "Funcionário",
  teacher: "Professor",
  student: "Aluno",
  member: "Membro",
  user: "Membro",
};

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { colors, spacing, typography, radius } = useTheme();
  const isStaff = isStaffRole(user?.role ?? "user");

  const initials = (user?.name ?? "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase())
    .join("");

  const handleLogout = () => {
    Alert.alert("Sair", "Deseja encerrar a sessão?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => logout() },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={{ alignItems: "center", gap: spacing.sm }}>
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 38,
            backgroundColor: colors.primary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: colors.textOnPrimary, fontSize: 26, fontWeight: "700" }}>{initials}</Text>
        </View>
        <View style={{ alignItems: "center" }}>
          <Text style={{ color: colors.text, ...typography.h2 }}>{user?.name}</Text>
          <Text style={{ color: colors.textMuted, ...typography.caption }}>{user?.email}</Text>
        </View>
        <View style={{ backgroundColor: colors.primarySurface, paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.pill }}>
          <Text style={{ color: colors.primary, ...typography.tiny }}>{ROLE_LABELS[user?.role ?? "user"]}</Text>
        </View>
      </View>

      <View style={{ gap: spacing.sm }}>
        {!isStaff && (
          <MenuRow icon="card-outline" label="Mensalidade" onPress={() => router.push("/(app)/membership")} />
        )}
        {!isStaff && (
          <MenuRow icon="alert-circle-outline" label="Minhas pendências" onPress={() => router.push("/(app)/pendencies")} />
        )}
        <MenuRow icon="call-outline" label={user?.phone || "Adicionar telefone"} onPress={() => {}} disabled />
      </View>

      <Pressable
        onPress={handleLogout}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing.sm,
          padding: spacing.md,
        }}
      >
        <Ionicons name="log-out-outline" size={18} color={colors.danger} />
        <Text style={{ color: colors.danger, ...typography.bodyStrong }}>Sair da conta</Text>
      </Pressable>

      <Text style={{ color: colors.textFaint, ...typography.tiny, textAlign: "center" }}>GymCourt Mobile</Text>
    </ScreenContainer>
  );
}

function MenuRow({
  icon,
  label,
  onPress,
  disabled,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const { colors, spacing, typography } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, opacity: disabled ? 0.6 : 1 }}>
          <Ionicons name={icon} size={20} color={colors.primary} />
          <Text style={{ color: colors.text, ...typography.body, flex: 1 }}>{label}</Text>
          {!disabled && <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />}
        </View>
      </Card>
    </Pressable>
  );
}
