/**
 * Hand-declared mirrors of the backend's Drizzle/tRPC shapes (see
 * gym_court_management/drizzle/schema.ts and server/routers.ts). Kept local
 * instead of importing the backend's `AppRouter` type directly: the two
 * projects are separate deployables (not a workspace), and EAS Build only
 * uploads this project's own directory, so a relative import reaching into
 * the sibling `gym_court_management` folder would work on this machine but
 * break in the cloud. See src/api/rpcClient.ts for how requests are typed
 * per call-site instead.
 */

export type Role = "admin" | "employee" | "teacher" | "student" | "member" | "user";
export type UserStatus = "active" | "inactive" | "suspended";

export type User = {
  id: number;
  openId: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  cpf: string | null;
  role: Role;
  userType: "member" | "employee" | "teacher" | "student" | "visitor";
  status: UserStatus;
  loginMethod: string | null;
  createdAt: string;
  updatedAt: string;
  lastSignedIn: string;
};

export type CourtType = "volleyball" | "basketball" | "tennis" | "badminton" | "futsal" | "multipurpose" | "churrasqueira";
export type CourtStatus = "available" | "maintenance" | "unavailable";

export type Court = {
  id: number;
  name: string;
  description: string | null;
  courtType: CourtType;
  capacity: number | null;
  pricePerHour: number;
  status: CourtStatus;
};

export type ReservationStatus = "pending" | "approved" | "rejected" | "cancelled" | "completed";
export type ReservationType = "regular" | "forced" | "class" | "project";

export type Reservation = {
  id: number;
  courtId: number;
  userId: number;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  reservationType: ReservationType;
  description: string | null;
  notes: string | null;
  approvedBy: number | null;
  approvalTime: string | null;
  totalPrice: number | null;
  originalPrice: number | null;
  discountLabel: string | null;
  createdAt: string;
};

export type PriceQuote = {
  price: number;
  originalPrice: number;
  discountLabel: string | null;
};

export type GymClass = {
  id: number;
  name: string;
  teacherId: number | null;
  courtId: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  capacity: number | null;
  pricePerClass: number | null;
  description: string | null;
  status: "active" | "inactive";
};

export type MembershipPlan = {
  id: number;
  name: string;
  monthlyPrice: number;
  maxClasses: number | null;
  courtDiscountPercent: number | null;
  freeCourtBookingsPerWeek: number | null;
  active: boolean;
};

export type MembershipStatus = "active" | "expired" | "cancelled" | "suspended";
export type MembershipType = "monthly" | "quarterly" | "annual" | "pay_per_use";

export type Membership = {
  id: number;
  userId: number;
  membershipType: MembershipType;
  startDate: string;
  endDate: string | null;
  price: number;
  status: MembershipStatus;
  autoRenew: boolean;
  paidAt: string | null;
  planId: number | null;
};

export type NotificationType =
  | "reservation_reminder"
  | "reservation_approved"
  | "reservation_rejected"
  | "payment_due"
  | "inventory_low"
  | "custom"
  | "other";

export type AppNotification = {
  id: number;
  userId: number;
  title: string;
  message: string;
  notificationType: NotificationType;
  relatedId: number | null;
  isRead: boolean | null;
  readAt: string | null;
  createdAt: string;
};

export type PaymentStatus = "pending" | "completed" | "failed" | "refunded";
export type Payment = {
  id: number;
  userId: number;
  amount: number;
  paymentType: "reservation" | "membership" | "sale" | "class" | "other";
  relatedId: number | null;
  status: PaymentStatus;
  paymentMethod: "cash" | "credit_card" | "debit_card" | "pix" | "bank_transfer" | null;
  transactionId: string | null;
  notes: string | null;
  createdAt: string;
};

export type UserPendencies = {
  unpaidReservations: Reservation[];
  unpaidReservationsTotal: number;
  pendingSales: unknown[];
  unpaidMemberships: Membership[];
  [key: string]: unknown;
};

export type LoginInput = { email: string; password: string };
export type RegisterInput = { name: string; email: string; password: string; phone?: string };
export type AuthResult = { user: User; token: string };
