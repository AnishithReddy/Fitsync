export type EquipmentConditionStatus = 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_REPAIR';
export type EquipmentAvailability = 'AVAILABLE' | 'IN_USE' | 'UNAVAILABLE';

export interface Equipment {
  id: number;
  machineName: string;
  conditionStatus: EquipmentConditionStatus;
  lastMaintenanceDate: string;
  availability: EquipmentAvailability;
}

export interface SaveEquipmentRequest {
  machineName: string;
  conditionStatus: EquipmentConditionStatus;
  lastMaintenanceDate: string;
  availability: EquipmentAvailability;
}
