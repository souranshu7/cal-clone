export type EventType = {
  id: number;
  title: string;
  description: string;
  slug: string;
  durationMinutes: number;
  location: string;
  timezone: string;
  isActive: boolean;
  isHidden: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AvailabilityRule = {
  id: number;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
};

export type AvailabilityResponse = {
  timezone: string;
  rules: AvailabilityRule[];
};

export type Booking = {
  id: number;
  eventTypeId: number;
  eventTitle: string;
  slug: string;
  bookerName: string;
  bookerEmail: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  timezone: string;
  status: "confirmed" | "cancelled";
  notes: string;
  createdAt: string;
};

export type PublicSlot = {
  startTime: string;
  endTime: string;
  timezone: string;
  label: string;
};
