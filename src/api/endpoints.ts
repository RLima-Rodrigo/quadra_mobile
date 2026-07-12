import { rpcMutation, rpcQuery } from "./rpcClient";
import type {
  AppNotification,
  AuthResult,
  Court,
  GymClass,
  LoginInput,
  Membership,
  MembershipPlan,
  PriceQuote,
  RegisterInput,
  Reservation,
  User,
  UserPendencies,
} from "./types";

// ---- auth ----
export const authApi = {
  me: () => rpcQuery<User | null>("auth.me"),
  mobileLogin: (input: LoginInput) => rpcMutation<AuthResult>("auth.mobileLogin", input),
  mobileRegister: (input: RegisterInput) => rpcMutation<AuthResult>("auth.mobileRegister", input),
};

// ---- users ----
export const usersApi = {
  getProfile: () => rpcQuery<User>("users.getProfile"),
  updateProfile: (input: { name?: string; phone?: string; cpf?: string }) =>
    rpcMutation<User>("users.updateProfile", input),
  getMyPendencies: () => rpcQuery<UserPendencies>("users.getMyPendencies"),
};

// ---- courts ----
export const courtsApi = {
  getAll: () => rpcQuery<Court[]>("courts.getAll"),
};

// ---- reservations (member-facing) ----
export const reservationsApi = {
  getMine: () => rpcQuery<Reservation[]>("reservations.getMyReservations"),
  getByCourtId: (courtId: number) => rpcQuery<Reservation[]>("reservations.getByCourtId", { courtId }),
  getPriceQuote: (input: { courtId: number; startTime: Date; endTime: Date }) =>
    rpcQuery<PriceQuote>("reservations.getPriceQuote", input),
  create: (input: { courtId: number; startTime: Date; endTime: Date; description?: string }) =>
    rpcMutation<Reservation>("reservations.create", input),
  cancel: (id: number) => rpcMutation<Reservation>("reservations.cancel", { id }),
};

// ---- reservations management (staff-facing) ----
export const reservationsManagementApi = {
  getPending: () => rpcQuery<Reservation[]>("reservationsManagement.getPending"),
  approve: (id: number, notes?: string) =>
    rpcMutation<Reservation>("reservationsManagement.approve", { id, notes }),
  reject: (id: number, reason: string) =>
    rpcMutation<Reservation>("reservationsManagement.reject", { id, reason }),
};

// ---- classes ----
export const classesApi = {
  getAll: () => rpcQuery<GymClass[]>("classes.getAll"),
};

// ---- memberships ----
export const membershipsApi = {
  getMine: () => rpcQuery<Membership[]>("memberships.getMy"),
  getPlans: () => rpcQuery<MembershipPlan[]>("membershipPlans.getActive"),
  subscribeSelf: (planId: number) => rpcMutation<Membership>("memberships.subscribeSelf", { planId }),
};

// ---- notifications ----
export const notificationsApi = {
  getMine: () => rpcQuery<AppNotification[]>("notifications.getMyNotifications"),
  markAsRead: (id: number) => rpcMutation<unknown>("notifications.markAsRead", { id }),
  registerPushToken: (token: string, platform: "ios" | "android") =>
    rpcMutation<{ success: true }>("notifications.registerPushToken", { token, platform }),
  unregisterPushToken: (token: string) =>
    rpcMutation<{ success: true }>("notifications.unregisterPushToken", { token }),
};
