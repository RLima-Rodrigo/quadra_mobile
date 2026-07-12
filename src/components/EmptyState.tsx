import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

export function EmptyState({
  icon = "file-tray-outline",
  title,
  description,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  description?: string;
}) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.xxl, gap: spacing.sm }}>
      <Ionicons name={icon} size={40} color={colors.textFaint} />
      <Text style={{ color: colors.text, ...typography.bodyStrong }}>{title}</Text>
      {description ? (
        <Text style={{ color: colors.textMuted, ...typography.caption, textAlign: "center", maxWidth: 260 }}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

export function LoadingState() {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.xxl }}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}
