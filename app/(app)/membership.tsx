import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getErrorMessage } from "../../src/api/rpcClient";
import { Button } from "../../src/components/Button";
import { Card } from "../../src/components/Card";
import { EmptyState, LoadingState } from "../../src/components/EmptyState";
import { StatusBadge } from "../../src/components/StatusBadge";
import { useMembershipPlans, useMyMemberships, useSubscribeToPlan } from "../../src/hooks/useApi";
import { useTheme } from "../../src/theme/ThemeProvider";
import { formatCents, formatDate } from "../../src/utils/format";

export default function MembershipScreen() {
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const membershipsQuery = useMyMemberships();
  const plansQuery = useMembershipPlans();
  const subscribe = useSubscribeToPlan();

  const hasActive = (membershipsQuery.data ?? []).some(m => m.status !== "cancelled");

  const handleSubscribe = (planId: number, planName: string) => {
    Alert.alert("Assinar plano", `Confirmar assinatura do plano ${planName}?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Assinar",
        onPress: async () => {
          try {
            await subscribe.mutateAsync(planId);
            Alert.alert("Pronto!", "Sua mensalidade foi criada.");
          } catch (e) {
            Alert.alert("Não foi possível assinar", getErrorMessage(e));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: spacing.lg, gap: spacing.sm }}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, ...typography.h3 }}>Mensalidade</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: 60 }}>
        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: colors.text, ...typography.h3 }}>Histórico</Text>
          {membershipsQuery.isLoading ? (
            <LoadingState />
          ) : !membershipsQuery.data || membershipsQuery.data.length === 0 ? (
            <Card>
              <EmptyState icon="card-outline" title="Nenhuma mensalidade" description="Assine um plano abaixo" />
            </Card>
          ) : (
            membershipsQuery.data.map(m => (
              <Card key={m.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <View style={{ gap: 4 }}>
                    <Text style={{ color: colors.text, ...typography.bodyStrong }}>{formatCents(m.price)}</Text>
                    <Text style={{ color: colors.textMuted, ...typography.caption }}>
                      {formatDate(m.startDate)} {m.endDate ? `— ${formatDate(m.endDate)}` : ""}
                    </Text>
                  </View>
                  <StatusBadge status={m.paidAt ? "paid" : m.status} />
                </View>
              </Card>
            ))
          )}
        </View>

        {!hasActive && (
          <View style={{ gap: spacing.sm }}>
            <Text style={{ color: colors.text, ...typography.h3 }}>Planos disponíveis</Text>
            {plansQuery.isLoading ? (
              <LoadingState />
            ) : (
              (plansQuery.data ?? []).map(plan => (
                <Card key={plan.id}>
                  <Text style={{ color: colors.text, ...typography.bodyStrong }}>{plan.name}</Text>
                  <Text style={{ color: colors.primary, ...typography.h2, marginTop: 4 }}>{formatCents(plan.monthlyPrice)}/mês</Text>
                  {plan.courtDiscountPercent ? (
                    <Text style={{ color: colors.textMuted, ...typography.caption, marginTop: 4 }}>
                      {plan.courtDiscountPercent}% de desconto em reservas
                    </Text>
                  ) : null}
                  {plan.freeCourtBookingsPerWeek ? (
                    <Text style={{ color: colors.textMuted, ...typography.caption }}>
                      {plan.freeCourtBookingsPerWeek} reserva(s) grátis por semana
                    </Text>
                  ) : null}
                  <Button
                    label="Assinar"
                    onPress={() => handleSubscribe(plan.id, plan.name)}
                    loading={subscribe.isPending && subscribe.variables === plan.id}
                    style={{ marginTop: spacing.md }}
                  />
                </Card>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
