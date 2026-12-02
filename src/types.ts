export type TabId = 'inicio' | 'reservar' | 'retirada';

export type ReservationStatus =
  | 'waiting'
  | 'expiring_today'
  | 'expired'
  | 'delivered'
  | 'released';

export type DeadlineOption = 'amanha-14h' | 'hoje-18h';

export interface Reservation {
  id: string;
  code: string;
  productName: string;
  clientName: string;
  shelfLocation: string;
  deadlineOption: DeadlineOption;
  deadlineLabel: string;
  status: ReservationStatus;
  origin: 'WhatsApp' | 'Balcão';
  imageUrl?: string;
  createdAt: string;
  deliveredAt?: string;
  releasedAt?: string;
}

export interface PickupLogEntry {
  id: string;
  code: string;
  productName: string;
  clientName: string;
  shelfLocation: string;
  pickupDuration: string;
  timeStr: string;
}
