import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Card } from "../../../src/components/Card";
import { EmptyState, LoadingState } from "../../../src/components/EmptyState";
import { ScreenContainer } from "../../../src/components/ScreenContainer";
import { StatusBadge } from "../../../src/components/StatusBadge";
import { useCourts } from "../../../src/hooks/useApi";
import { useTheme } from "../../../src/theme/ThemeProvider";
import { COURT_TYPE_LABELS, formatCents } from "../../../src/utils/format";

const COURT_STATUS_LABEL: Record<string, string> = {
  available: "Disponível",
  maintenance: "Em manutenção",
  unavailable: "Indisponível",
};

export default function CourtsScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { data, isLoading, refetch, isRefetching } = useCourts();

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <Text style={{ color: colors.text, ...typography.h1 }}>Quadras</Text>

      {isLoading ? (
        <LoadingState />
      ) : !data || data.length === 0 ? (
        <Card>
          <EmptyState icon="basketball-outline" title="Nenhuma quadra cadastrada" />
        </Card>
      ) : (
        data.map(court => (
          <Pressable key={court.id} onPress={() => router.push(`/(app)/court/${court.id}`)}>
            <Card>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ color: colors.text, ...typography.bodyStrong }}>{court.name}</Text>
                  <Text style={{ color: colors.textMuted, ...typography.caption }}>{COURT_TYPE_LABELS[court.courtType] ?? court.courtType}</Text>
                </View>
                <StatusBadge status={court.status} label={COURT_STATUS_LABEL[court.status]} />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: spacing.md,
                  paddingTop: spacing.md,
                  borderTopWidth: 1,
                  borderTopColor: colors.border,
                }}
              >
                <Text style={{ color: colors.primary, ...typography.bodyStrong }}>{formatCents(court.pricePerHour)}/h</Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Text style={{ color: colors.textMuted, ...typography.captionStrong }}>Reservar</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </View>
              </View>
            </Card>
          </Pressable>
        ))
      )}
    </ScreenContainer>
  );
}
