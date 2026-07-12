import React, { useMemo, useState } from "react";
import { Alert, Modal, Pressable, Text, View } from "react-native";
import { isStaffRole, useAuth } from "../../../src/auth/AuthContext";
import { getErrorMessage } from "../../../src/api/rpcClient";
import { Button } from "../../../src/components/Button";
import { Card } from "../../../src/components/Card";
import { EmptyState, LoadingState } from "../../../src/components/EmptyState";
import { ScreenContainer } from "../../../src/components/ScreenContainer";
import { StatusBadge } from "../../../src/components/StatusBadge";
import { TextField } from "../../../src/components/TextField";
import {
  useApproveReservation,
  useCancelReservation,
  useCourts,
  useMyReservations,
  usePendingReservations,
  useRejectReservation,
} from "../../../src/hooks/useApi";
import { useTheme } from "../../../src/theme/ThemeProvider";
import { formatCents, formatDateTime, RESERVATION_TYPE_LABELS } from "../../../src/utils/format";
import type { Reservation } from "../../../src/api/types";

export default function ReservationsScreen() {
  const { user } = useAuth();
  const isStaff = isStaffRole(user?.role ?? "user");
  return isStaff ? <StaffApprovalQueue /> : <MyReservations />;
}

function MyReservations() {
  const { colors, spacing, typography } = useTheme();
  const { data, isLoading, refetch, isRefetching } = useMyReservations();
  const { data: courts } = useCourts();
  const cancelReservation = useCancelReservation();

  const courtName = (courtId: number) => courts?.find(c => c.id === courtId)?.name ?? `Quadra #${courtId}`;

  const handleCancel = (reservation: Reservation) => {
    Alert.alert("Cancelar reserva", `Deseja cancelar a reserva de ${formatDateTime(reservation.startTime)}?`, [
      { text: "Voltar", style: "cancel" },
      {
        text: "Cancelar reserva",
        style: "destructive",
        onPress: async () => {
          try {
            await cancelReservation.mutateAsync(reservation.id);
          } catch (e) {
            Alert.alert("Erro", getErrorMessage(e));
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <Text style={{ color: colors.text, ...typography.h1 }}>Minhas reservas</Text>

      {isLoading ? (
        <LoadingState />
      ) : !data || data.length === 0 ? (
        <Card>
          <EmptyState icon="calendar-outline" title="Nenhuma reserva ainda" description="Reserve uma quadra na aba Quadras" />
        </Card>
      ) : (
        data.map(r => (
          <Card key={r.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: colors.text, ...typography.bodyStrong }}>{courtName(r.courtId)}</Text>
                <Text style={{ color: colors.textMuted, ...typography.caption }}>{formatDateTime(r.startTime)}</Text>
                <Text style={{ color: colors.textFaint, ...typography.caption }}>{RESERVATION_TYPE_LABELS[r.reservationType] ?? r.reservationType}</Text>
              </View>
              <StatusBadge status={r.status} />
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
              <Text style={{ color: colors.text, ...typography.bodyStrong }}>{formatCents(r.totalPrice)}</Text>
              {(r.status === "pending" || r.status === "approved") && new Date(r.startTime) > new Date() ? (
                <Pressable onPress={() => handleCancel(r)}>
                  <Text style={{ color: colors.danger, ...typography.captionStrong }}>Cancelar</Text>
                </Pressable>
              ) : null}
            </View>
          </Card>
        ))
      )}
    </ScreenContainer>
  );
}

function StaffApprovalQueue() {
  const { colors, spacing, typography } = useTheme();
  const { data, isLoading, refetch, isRefetching } = usePendingReservations(true);
  const { data: courts } = useCourts();
  const approve = useApproveReservation();
  const reject = useRejectReservation();
  const [rejectTarget, setRejectTarget] = useState<Reservation | null>(null);

  const courtName = (courtId: number) => courts?.find(c => c.id === courtId)?.name ?? `Quadra #${courtId}`;

  const handleApprove = async (r: Reservation) => {
    try {
      await approve.mutateAsync({ id: r.id });
    } catch (e) {
      Alert.alert("Erro ao aprovar", getErrorMessage(e));
    }
  };

  return (
    <ScreenContainer onRefresh={refetch} refreshing={isRefetching}>
      <Text style={{ color: colors.text, ...typography.h1 }}>Aprovações</Text>

      {isLoading ? (
        <LoadingState />
      ) : !data || data.length === 0 ? (
        <Card>
          <EmptyState icon="checkmark-circle-outline" title="Tudo em dia" description="Não há reservas pendentes de aprovação" />
        </Card>
      ) : (
        data.map(r => (
          <Card key={r.id}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ color: colors.text, ...typography.bodyStrong }}>{courtName(r.courtId)}</Text>
                <Text style={{ color: colors.textMuted, ...typography.caption }}>{formatDateTime(r.startTime)}</Text>
                <Text style={{ color: colors.textFaint, ...typography.caption }}>Usuário #{r.userId}</Text>
              </View>
              <Text style={{ color: colors.text, ...typography.bodyStrong }}>{formatCents(r.totalPrice)}</Text>
            </View>
            <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.md }}>
              <Button label="Rejeitar" variant="outline" onPress={() => setRejectTarget(r)} fullWidth={false} style={{ flex: 1 }} />
              <Button
                label="Aprovar"
                onPress={() => handleApprove(r)}
                loading={approve.isPending && approve.variables?.id === r.id}
                fullWidth={false}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        ))
      )}

      <RejectModal
        reservation={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={async reason => {
          if (!rejectTarget) return;
          try {
            await reject.mutateAsync({ id: rejectTarget.id, reason });
            setRejectTarget(null);
          } catch (e) {
            Alert.alert("Erro ao rejeitar", getErrorMessage(e));
          }
        }}
        loading={reject.isPending}
      />
    </ScreenContainer>
  );
}

function RejectModal({
  reservation,
  onClose,
  onConfirm,
  loading,
}: {
  reservation: Reservation | null;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  loading: boolean;
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const [reason, setReason] = useState("");

  return (
    <Modal visible={!!reservation} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(15,23,42,0.5)", justifyContent: "flex-end" }}>
        <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xl, gap: spacing.md }}>
          <Text style={{ color: colors.text, ...typography.h3 }}>Motivo da rejeição</Text>
          <TextField placeholder="Explique o motivo para o cliente" value={reason} onChangeText={setReason} multiline numberOfLines={3} />
          <View style={{ flexDirection: "row", gap: spacing.sm }}>
            <Button
              label="Cancelar"
              variant="secondary"
              fullWidth={false}
              style={{ flex: 1 }}
              onPress={() => {
                setReason("");
                onClose();
              }}
            />
            <Button
              label="Rejeitar"
              variant="danger"
              fullWidth={false}
              style={{ flex: 1 }}
              loading={loading}
              disabled={!reason.trim()}
              onPress={() => {
                onConfirm(reason.trim());
                setReason("");
              }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
