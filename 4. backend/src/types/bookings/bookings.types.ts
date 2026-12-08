export type BookingId = {
  id: number;
};

export type BookingStatus = 'confirmed' | 'cancelled';

export type Booking = {
  id: number;
  user_id: number;
  event_id: number;
  created_at: string | Date;
  cancelled_at: string | Date | null;
  status: BookingStatus;
};

export type EventBookingCount = {
  booking_count: number;
};

export type BookingHistoryEntry = Booking & {
  event_name: string | null;
  start_time: string | Date | null;
  end_time: string | Date | null;
  venue_name: string | null;
  venue_address: string | null;
  image_url: string | null;
};

export type BookingHoldId = {
  id: number;
};

export type BookingHoldStatus =
  'active' | 'confirmed' | 'expired' | 'cancelled';

export type BookingHold = {
  id: number;
  user_id: number;
  event_id: number;
  created_at: string | Date;
  expires_at: string | Date;
  status: BookingHoldStatus;
};

export type EventHoldCount = {
  hold_count: string;
};

export type BookingEventId = {
  event_id: number;
};

export type BookingHoldStatusRecord = {
  status: BookingHoldStatus;
  expires_at: string | Date;
};

export type EventCapacityCount = EventBookingCount & EventHoldCount;
