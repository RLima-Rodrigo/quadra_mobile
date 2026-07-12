import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";
import { Card } from "./Card";

export function StatCard({
  icon,
  label,
  value,
  tone = "primary",
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string | number;
  tone?: "primary" | "warning" | "success" | "danger";
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const toneColor = { primary: colors.primary, warning: colors.warning, success: colors.success, danger: colors.danger }[tone];
  const toneSurface = { primary: colors.primarySurface, warning: colors.warningSurface, success: colors.successSurface, danger: colors.dangerSurface }[tone];

  return (
    <Card style={{ flex: 1 }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.md,
          backgroundColor: toneSurface,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.sm,
        }}
      >
        <Ionicons name={icon} size={18} color={toneColor} />
      </View>
      <Text style={{ color: colors.text, ...typography.h2 }}>{value}</Text>
      <Text style={{ color: colors.textMuted, ...typography.caption }}>{label}</Text>
    </Card>
  );
}
