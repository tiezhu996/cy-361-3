export interface FeatureItem {
  id: number;
  title: string;
  description: string;
  status: string;
  metric: string;
}

export interface KpiItem {
  label: string;
  value: string;
  trend: string;
  tone: string;
}

export interface OperationRecord {
  key: string;
  name: string;
  owner: string;
  status: string;
  metric: string;
  priority: string;
}

export interface OverviewResponse {
  appName: string;
  appCode: string;
  description: string;
  features: FeatureItem[];
  kpis: KpiItem[];
  records: OperationRecord[];
}

export interface Equipment {
  id: number;
  name: string;
  code: string;
  location: string;
  status: string;
  description: string;
}

export interface TimeSlot {
  key: string;
  label: string;
  startTime: string;
  endTime: string;
}

export interface Reservation {
  id: number;
  userName: string;
  userEmail: string;
  userPhone: string;
  equipmentId: number;
  equipmentName: string;
  reservationDate: string;
  timeSlot: string;
  timeSlotLabel: string;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  approver: string;
  approvedAt: string;
  createdAt: string;
}

export interface DaySchedule {
  date: string;
  slots: {
    timeSlot: string;
    available: boolean;
    reservation?: Reservation;
  }[];
}

export interface CreateReservationRequest {
  userName: string;
  userEmail: string;
  userPhone: string;
  equipmentId: number;
  reservationDate: string;
  timeSlot: string;
  purpose: string;
}

export interface ApproveReservationRequest {
  id: number;
  status: 'approved' | 'rejected';
  approver: string;
}
