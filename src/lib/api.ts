import type { AvailabilityResponse, Booking, EventType, PublicSlot } from "./types";

const API_ROOT = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_ROOT}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(payload.error ?? "Request failed");
  }

  if (response.status === 204) return null as T;
  return response.json();
}

export const api = {
  getEventTypes: () => apiFetch<EventType[]>("/api/event-types"),
  createEventType: (input: Partial<EventType>) =>
    apiFetch<EventType>("/api/event-types", { method: "POST", body: JSON.stringify(input) }),
  updateEventType: (id: number, input: Partial<EventType>) =>
    apiFetch<EventType>(`/api/event-types/${id}`, { method: "PUT", body: JSON.stringify(input) }),
  deleteEventType: (id: number) =>
    apiFetch<void>(`/api/event-types/${id}`, { method: "DELETE" }),
  getAvailability: () => apiFetch<AvailabilityResponse>("/api/availability"),
  saveAvailability: (input: AvailabilityResponse) =>
    apiFetch<{ ok: boolean }>("/api/availability", { method: "PUT", body: JSON.stringify(input) }),
  getBookings: (scope: "upcoming" | "past") =>
    apiFetch<Booking[]>(`/api/bookings?scope=${scope}`),
  cancelBooking: (id: number) =>
    apiFetch<Booking>(`/api/bookings/${id}/cancel`, { method: "PATCH" }),
  getPublicEventType: (slug: string) =>
    apiFetch<EventType>(`/api/public/event-types/${slug}`),
  getPublicSlots: (slug: string, date: string) =>
    apiFetch<PublicSlot[]>(`/api/public/event-types/${slug}/slots?date=${date}`),
  createPublicBooking: (input: {
    slug: string;
    bookingDate: string;
    startTime: string;
    bookerName: string;
    bookerEmail: string;
    timezone: string;
    notes?: string;
  }) => apiFetch<Booking>("/api/public/bookings", { method: "POST", body: JSON.stringify(input) }),
};
