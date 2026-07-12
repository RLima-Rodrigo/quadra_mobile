import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { reservationsApi } from "../../../src/api/endpoints";
import { getErrorMessage } from "../../../src/api/rpcClient";
import { Button } from "../../../src/components/Button";
import { Card } from "../../../src/components/Card";
import { Chip } from "../../../src/components/Chip";
import { LoadingState } from "../../../src/components/EmptyState";
import { StatusBadge } from "../../../src/components/StatusBadge";
import { useCourts, useCreateReservation } from "../../../src/hooks/useApi";
import { useTheme } from "../../../src/theme/ThemeProvider";
import { COURT_TYPE_LABELS, formatCents, formatWeekday } from "../../../src/utils/format";

const HOURS = Array.from({ length: 15 }, (_, i) => 7 + i); // 07:00 .. 21:00 start times, 1h slots
const DAYS_AHEAD = 14;

function buildDayOptions() {
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + i);
    return date;
  });
}

export default function CourtBookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const courtId = Number(id);
  const router = useRouter();
  const { colors, spacing, typography, radius } = useTheme();

  const { data: courts, isLoading: courtsLoading } = useCourts();
  const court = courts?.find(c => c.id === courtId);

  const days = useMemo(buildDayOptions, []);
  const [selectedDay, setSelectedDay] = useState(days[0]);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const dayReservationsQuery = useQuery({
    queryKey: ["reservations", "court", courtId],
    queryFn: () => reservationsApi.getByCourtId(courtId),
    enabled: !!courtId,
  });

  const occupiedHours = useMemo(() => {
    const set = new Set<number>();
    for (const r of dayReservationsQuery.data ?? []) {
      if (r.status !== "pending" && r.status !== "approved") continue;
      const start = new Date(r.startTime);
      if (start.toDateString() !== selectedDay.toDateString()) continue;
      set.add(start.getHours());
    }
    return set;
  }, [dayReservationsQuery.data, selectedDay]);

  const { startTime, endTime } = useMemo(() => {
    if (selectedHour === null) return { startTime: null, endTime: null };
    const start = new Date(selectedDay);
    start.setHours(selectedHour, 0, 0, 0);
    const end = new Date(start);
    end.setHours(start.getHours() + 1);
    return { startTime: start, endTime: end };
  }, [selectedDay, selectedHour]);

  const quoteQuery = useQuery({
    queryKey: ["reservations", "quote", courtId, startTime?.toISOString()],
    queryFn: () => reservationsApi.getPriceQuote({ courtId, startTime: startTime!, endTime: endTime! }),
    enabled: !!startTime && !!endTime,
  });

  const createReservation = useCreateReservation();

  const handleConfirm = async () => {
    if (!startTime || !endTime) return;
    setSubmitting(true);
    try {
      await createReservation.mutateAsync({ courtId, startTime, endTime });
      Alert.alert("Reserva solicitada", "Sua reserva foi enviada e aguarda aprovação da equipe.", [
        { text: "OK", onPress: () => router.replace("/(app)/(tabs)/reservations") },
      ]);
    } catch (e) {
      Alert.alert("Não foi possível reservar", getErrorMessage(e));
    } finally {
      setSubmitting(false);
    }
  };

  if (courtsLoading || !court) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <LoadingState />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <View style={{ flexDirection: "row", alignItems: "center", padding: spacing.lg, gap: spacing.sm }}>
        <Pressable onPress={() => router.back()} hitSlop={10}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={{ color: colors.text, ...typography.h3 }} numberOfLines={1}>
          {court.name}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 0, gap: spacing.lg, paddingBottom: 140 }}>
        <Card>
          <Text style={{ color: colors.textMuted, ...typography.caption }}>{COURT_TYPE_LABELS[court.courtType] ?? court.courtType}</Text>
          {court.description ? <Text style={{ color: colors.text, ...typography.body, marginTop: 4 }}>{court.description}</Text> : null}
          <Text style={{ color: colors.primary, ...typography.h3, marginTop: spacing.sm }}>{formatCents(court.pricePerHour)}/h</Text>
        </Card>

        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: colors.text, ...typography.h3 }}>Escolha o dia</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {days.map(day => (
              <Chip
                key={day.toISOString()}
                label={`${formatWeekday(day).slice(0, 3)} ${day.getDate()}`}
                selected={day.toDateString() === selectedDay.toDateString()}
                onPress={() => {
                  setSelectedDay(day);
                  setSelectedHour(null);
                }}
              />
            ))}
          </ScrollView>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: colors.text, ...typography.h3 }}>Escolha o horário</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {HOURS.map(hour => (
              <Chip
                key={hour}
                label={`${String(hour).padStart(2, "0")}:00`}
                selected={selectedHour === hour}
                disabled={occupiedHours.has(hour)}
                onPress={() => setSelectedHour(hour)}
              />
            ))}
          </View>
        </View>

        {startTime && (
          <Card>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <Text style={{ color: colors.textMuted, ...typography.body }}>Total</Text>
              {quoteQuery.isLoading ? (
                <Text style={{ color: colors.textMuted, ...typography.bodyStrong }}>Calculando…</Text>
              ) : (
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ color: colors.primary, ...typography.h2 }}>{formatCents(quoteQuery.data?.price ?? court.pricePerHour)}</Text>
                  {quoteQuery.data?.discountLabel ? <StatusBadge status="active" label={quoteQuery.data.discountLabel} /> : null}
                </View>
              )}
            </View>
          </Card>
        )}
      </ScrollView>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: spacing.lg,
          backgroundColor: colors.background,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <Button label="Confirmar reserva" onPress={handleConfirm} loading={submitting} disabled={!startTime} />
      </View>
    </SafeAreaView>
  );
}
