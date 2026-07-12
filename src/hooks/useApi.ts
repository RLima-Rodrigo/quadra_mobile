import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  authApi,
  classesApi,
  courtsApi,
  membershipsApi,
  notificationsApi,
  reservationsApi,
  reservationsManagementApi,
  usersApi,
} from "../api/endpoints";

export const queryKeys = {
  me: ["me"] as const,
  courts: ["courts"] as const,
  myReservations: ["reservations", "mine"] as const,
  pendingReservations: ["reservations", "pending"] as const,
  classes: ["classes"] as const,
  myMemberships: ["memberships", "mine"] as const,
  membershipPlans: ["memberships", "plans"] as const,
  notifications: ["notifications"] as const,
  myPendencies: ["pendencies", "mine"] as const,
};

export function useCourts() {
  return useQuery({ queryKey: queryKeys.courts, queryFn: courtsApi.getAll });
}

export function useMyReservations() {
  return useQuery({ queryKey: queryKeys.myReservations, queryFn: reservationsApi.getMine });
}

export function usePendingReservations(enabled: boolean) {
  return useQuery({ queryKey: queryKeys.pendingReservations, queryFn: reservationsManagementApi.getPending, enabled });
}

export function useClasses() {
  return useQuery({ queryKey: queryKeys.classes, queryFn: classesApi.getAll });
}

export function useMyMemberships() {
  return useQuery({ queryKey: queryKeys.myMemberships, queryFn: membershipsApi.getMine });
}

export function useMembershipPlans() {
  return useQuery({ queryKey: queryKeys.membershipPlans, queryFn: membershipsApi.getPlans });
}

export function useNotifications() {
  return useQuery({ queryKey: queryKeys.notifications, queryFn: notificationsApi.getMine, refetchInterval: 60_000 });
}

export function useMyPendencies() {
  return useQuery({ queryKey: queryKeys.myPendencies, queryFn: usersApi.getMyPendencies });
}

export function useCreateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reservationsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations });
    },
  });
}

export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reservationsApi.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myReservations });
    },
  });
}

export function useApproveReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: number; notes?: string }) => reservationsManagementApi.approve(id, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pendingReservations });
    },
  });
}

export function useRejectReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => reservationsManagementApi.reject(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pendingReservations });
    },
  });
}

export function useSubscribeToPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: membershipsApi.subscribeSelf,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myMemberships });
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}
