import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card } from "../../src/components/Card";
import { EmptyState, LoadingState } from "../../src/components/EmptyState";
import { useMyPendencies } from "../../src/hooks/useApi";
import { useTheme } from "../../src/theme/ThemeProvider";
import { formatCents, formatDateTime } from "../../src/utils/format";

export default function PendenciesScreen() {
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const { data, isLoading } = useMyPendencies();

  const hasNothing =
    !isLoading && (data?.unpaidReservationsTotal ?? 0) === 0 && (data?.unpaidMemberships.length ?? 0) === 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: spacing.lg, gap: spacing.sm }}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, ...typography.h3 }}>Minhas pendências</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: 60 }}>
        {isLoading ? (
          <LoadingState />
        ) : hasNothing ? (
          <Card>
            <EmptyState icon="checkmark-circle-outline" title="Nenhuma pendência" description="Você está em dia com seus pagamentos" />
          </Card>
        ) : (
          <>
            {(data?.unpaidReservations.length ?? 0) > 0 && (
              <View style={{ gap: spacing.sm }}>
                <Text style={{ color: colors.text, ...typography.h3 }}>
                  Reservas não pagas — {formatCents(data?.unpaidReservationsTotal)}
                </Text>
                {data!.unpaidReservations.map(r => (
                  <Card key={r.id}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={{ color: colors.text, ...typography.body }}>{formatDateTime(r.startTime)}</Text>
                      <Text style={{ color: colors.danger, ...typography.bodyStrong }}>{formatCents(r.totalPrice)}</Text>
                    </View>
                  </Card>
                ))}
              </View>
            )}

            {(data?.unpaidMemberships.length ?? 0) > 0 && (
              <View style={{ gap: spacing.sm }}>
                <Text style={{ color: colors.text, ...typography.h3 }}>Mensalidades em aberto</Text>
                {data!.unpaidMemberships.map(m => (
                  <Card key={m.id}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={{ color: colors.text, ...typography.body }}>Venc. {new Date(m.startDate).toLocaleDateString("pt-BR")}</Text>
                      <Text style={{ color: colors.danger, ...typography.bodyStrong }}>{formatCents(m.price)}</Text>
                    </View>
                  </Card>
                ))}
              </View>
            )}

            <Card>
              <Text style={{ color: colors.textMuted, ...typography.caption }}>
                Para regularizar pagamentos, procure a equipe na recepção. O pagamento online será adicionado em uma
                próxima versão do app.
              </Text>
            </Card>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
