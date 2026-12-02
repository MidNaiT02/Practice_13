export interface Booking {
  id: string;
  title: string;
  start: number; // minutes from midnight (0–1440)
  end: number;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  equipment: string[];
  blocked: boolean;
  bookings: Booking[];
}

export interface CheckResult {
  available: boolean;
  reasons: string[];
}
