export type BookingStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface Booking {
  id: number;
  memberId: number;
  equipmentId: number;
  bookingDate: string;
  bookingTime: string;
  status: BookingStatus;
}

export interface SaveBookingRequest {
  memberId: number;
  equipmentId: number;
  bookingDate: string;
  bookingTime: string;
  status: BookingStatus;
}

export interface BookingMemberOption {
  id: number;
  label: string;
}

export interface BookingEquipmentOption {
  id: number;
  label: string;
}
