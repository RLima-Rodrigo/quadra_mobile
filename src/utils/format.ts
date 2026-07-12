export function formatCents(cents: number | null | undefined): string {
  const value = (cents ?? 0) / 100;
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatTime(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function formatWeekday(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const label = date.toLocaleDateString("pt-BR", { weekday: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export const COURT_TYPE_LABELS: Record<string, string> = {
  volleyball: "Vôlei",
  basketball: "Basquete",
  tennis: "Tênis",
  badminton: "Beach Tênis",
  futsal: "Futsal",
  multipurpose: "Poliesportiva",
  churrasqueira: "Churrasqueira",
};

export const RESERVATION_TYPE_LABELS: Record<string, string> = {
  regular: "Regular",
  forced: "Administrativa",
  class: "Aula",
  project: "Projeto",
};
