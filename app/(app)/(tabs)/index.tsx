import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, Text, View } from "react-native";
import { isStaffRole, useAuth } from "../../../src/auth/AuthContext";
import { Card } from "../../../src/components/Card";
import { EmptyState, LoadingState } from "../../../src/components/EmptyState";
import { ScreenContainer } from "../../../src/components/ScreenContainer";
import { StatCard } from "../../../src/components/StatCard";
import { StatusBadge } from "../../../src/components/StatusBadge";
import { formatCents, formatDateTime } from "../../../src/utils/format";
import { useCourts, useMyPendencies, useMyReservations, usePendingReservations } from "../../../src/hooks/useApi";
import { useTheme } from "../../../src/theme/ThemeProvider";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { colors, spacing, typography } = useTheme();
  const isStaff = isStaffRole(user?.role ?? "user");

  return (
    <ScreenContainer>
      <View>
        <Text style={{ color: colors.textMuted, ...typography.body }}>
          {greeting()}, {user?.name?.split(" ")[0] ?? ""}
        </Text>
        <Text style={{ color: colors.text, ...typography.h1 }}>{isStaff ? "Painel da equipe" : "Sua central esportiva"}</Text>
      </View>

      {isStaff ? <StaffHome /> : <MemberHome />}
    </ScreenContainer>
  );
}

function MemberHome() {
  const { colors, spacing, typography, radius } = useTheme();
  const router = useRouter();
  const reservationsQuery = useMyReservations();
  const pendenciesQuery = useMyPendencies();

  const nextReservation = useMemo(() => {
    const now = Date.now();
    return (reservationsQuery.data ?? [])
      .filter(r => (r.status === "approved" || r.status === "pending") && new Date(r.startTime).getTime() >= now)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];
  }, [reservationsQuery.data]);

  const pendingTotal = pendenciesQuery.data?.unpaidReservationsTotal ?? 0;
  const pendingMemberships = pendenciesQuery.data?.unpaidMemberships.length ?? 0;

  return (
    <>
      <View style={{ flexDirection: "row", gap: spacing.md }}>
        <StatCard icon="cash-outline" label="Pendências" value={formatCents(pendingTotal)} tone={pendingTotal > 0 ? "warning" : "success"} />
        <StatCard icon="card-outline" label="Mensalidades em aberto" value={pendingMemberships} tone={pendingMemberships > 0 ? "danger" : "success"} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: colors.text, ...typography.h3 }}>Próxima reserva</Text>
        {reservationsQuery.isLoading ? (
          <LoadingState />
        ) : nextReservation ? (
          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ gap: 4 }}>
                <Text style={{ color: colors.text, ...typography.bodyStrong }}>{formatDateTime(nextReservation.startTime)}</Text>
                {nextReservation.description ? (
                  <Text style={{ color: colors.textMuted, ...typography.caption }}>{nextReservation.description}</Text>
                ) : null}
              </View>
              <StatusBadge status={nextReservation.status} />
            </View>
          </Card>
        ) : (
          <Card>
            <EmptyState icon="calendar-outline" title="Nenhuma reserva agendada" description="Reserve uma quadra para vê-la aqui" />
          </Card>
        )}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: colors.text, ...typography.h3 }}>Ações rápidas</Text>
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <QuickAction icon="add-circle-outline" label="Reservar quadra" onPress={() => router.push("/(app)/(tabs)/courts")} />
          <QuickAction icon="card-outline" label="Mensalidade" onPress={() => router.push("/(app)/membership")} />
        </View>
      </View>
    </>
  );
}

function StaffHome() {
  const { colors, spacing, typography } = useTheme();
  const router = useRouter();
  const pendingQuery = usePendingReservations(true);
  const courtsQuery = useCourts();

  return (
    <>
      <View style={{ flexDirection: "row", gap: spacing.md }}>
        <StatCard
          icon="hourglass-outline"
          label="Reservas pendentes"
          value={pendingQuery.data?.length ?? (pendingQuery.isLoading ? "…" : 0)}
          tone={(pendingQuery.data?.length ?? 0) > 0 ? "warning" : "success"}
        />
        <StatCard icon="basketball-outline" label="Quadras cadastradas" value={courtsQuery.data?.length ?? (courtsQuery.isLoading ? "…" : 0)} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <Text style={{ color: colors.text, ...typography.h3 }}>Aguardando aprovação</Text>
        {pendingQuery.isLoading ? (
          <LoadingState />
        ) : (pendingQuery.data?.length ?? 0) === 0 ? (
          <Card>
            <EmptyState icon="checkmark-circle-outline" title="Tudo em dia" description="Não há reservas pendentes de aprovação" />
          </Card>
        ) : (
          <Card>
            {pendingQuery.data!.slice(0, 3).map((r, idx) => (
              <View
                key={r.id}
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingVertical: spacing.sm,
                  borderTopWidth: idx === 0 ? 0 : 1,
                  borderTopColor: colors.border,
                }}
              >
                <Text style={{ color: colors.text, ...typography.body }}>{formatDateTime(r.startTime)}</Text>
                <StatusBadge status={r.status} />
              </View>
            ))}
            <Pressable onPress={() => router.push("/(app)/(tabs)/reservations")} style={{ marginTop: spacing.sm }}>
              <Text style={{ color: colors.primary, ...typography.captionStrong }}>Ver todas →</Text>
            </Pressable>
          </Card>
        )}
      </View>
    </>
  );
}

function QuickAction({ icon, label, onPress }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void }) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: colors.primarySurface,
        borderRadius: radius.lg,
        padding: spacing.lg,
        alignItems: "center",
        gap: spacing.sm,
        opacity: pressed ? 0.8 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={{ color: colors.primary, ...typography.captionStrong, textAlign: "center" }}>{label}</Text>
    </Pressable>
  );
}
