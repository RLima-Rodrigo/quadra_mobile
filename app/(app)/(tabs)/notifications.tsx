import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../../src/components/Card";
import { EmptyState, LoadingState } from "../../../src/components/EmptyState";
import { ScreenContainer } from "../../../src/components/ScreenContainer";
import { useMarkNotificationRead, useNotifications } from "../../../src/hooks/useApi";
import { useTheme } from "../../../src/theme/ThemeProvider";
import { formatDateTime } from "../../../src/utils/format";

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  reservation_reminder: "time-outline",
  reservation_approved: "checkmark-circle-outline",
  reservation_rejected: "close-circle-outline",
  payment_due: "cash-outline",
  inventory_low: "cube-outline",
  custom: "megaphone-outline",
  other: "notifications-outline",
};

export default function NotificationsScreen() {
  const { colors, spacing, typography, radius } = useTheme();
  const { data, isLoading, refetch, isRefetching } = useNotifications();
  const markAsRead = useMarkNotificationRead();

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <Text style={{ color: colors.text, ...typography.h1 }}>Notificações</Text>

      {isLoading ? (
        <LoadingState />
      ) : !data || data.length === 0 ? (
        <Card>
          <EmptyState icon="notifications-outline" title="Nenhuma notificação" description="Você está em dia" />
        </Card>
      ) : (
        data.map(n => (
          <Pressable key={n.id} onPress={() => !n.isRead && markAsRead.mutate(n.id)}>
            <Card style={{ opacity: n.isRead ? 0.65 : 1 }}>
              <View style={{ flexDirection: "row", gap: spacing.md }}>
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: radius.md,
                    backgroundColor: colors.primarySurface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={ICONS[n.notificationType] ?? "notifications-outline"} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ color: colors.text, ...typography.bodyStrong, flex: 1 }}>{n.title}</Text>
                    {!n.isRead ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 4 }} /> : null}
                  </View>
                  <Text style={{ color: colors.textMuted, ...typography.caption }}>{n.message}</Text>
                  <Text style={{ color: colors.textFaint, ...typography.tiny, marginTop: 2 }}>{formatDateTime(n.createdAt)}</Text>
                </View>
              </View>
            </Card>
          </Pressable>
        ))
      )}
    </ScreenContainer>
  );
}
