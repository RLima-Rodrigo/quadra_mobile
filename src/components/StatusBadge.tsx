import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../theme/ThemeProvider";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const LABELS: Record<string, { label: string; tone: StatusTone }> = {
  pending: { label: "Pendente", tone: "warning" },
  approved: { label: "Aprovada", tone: "success" },
  rejected: { label: "Rejeitada", tone: "danger" },
  cancelled: { label: "Cancelada", tone: "neutral" },
  completed: { label: "Concluída", tone: "info" },
  active: { label: "Ativa", tone: "success" },
  expired: { label: "Expirada", tone: "neutral" },
  suspended: { label: "Suspensa", tone: "danger" },
  paid: { label: "Pago", tone: "success" },
  failed: { label: "Falhou", tone: "danger" },
  refunded: { label: "Reembolsado", tone: "neutral" },
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const { colors, radius, spacing, typography } = useTheme();
  const meta = LABELS[status] ?? { label: label ?? status, tone: "neutral" as StatusTone };

  const toneColors: Record<StatusTone, { fg: string; bg: string }> = {
    success: { fg: colors.success, bg: colors.successSurface },
    warning: { fg: colors.warning, bg: colors.warningSurface },
    danger: { fg: colors.danger, bg: colors.dangerSurface },
    info: { fg: colors.info, bg: colors.infoSurface },
    neutral: { fg: colors.neutral, bg: colors.neutralSurface },
  };
  const c = toneColors[meta.tone];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: c.bg, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs / 1.5 },
      ]}
    >
      <Text style={{ color: c.fg, ...typography.tiny, textTransform: "uppercase", letterSpacing: 0.3 }}>
        {label ?? meta.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: "flex-start",
  },
});
