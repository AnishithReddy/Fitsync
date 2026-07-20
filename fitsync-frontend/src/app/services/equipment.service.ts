import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map } from 'rxjs';

import { API_ENDPOINTS } from '../core/config/api-endpoints';
import {
  Equipment,
  EquipmentAvailability,
  EquipmentConditionStatus,
  SaveEquipmentRequest,
} from '../models/equipment.model';
import { BaseApiService } from './base-api.service';

interface EquipmentApiDto {
  id: number;
  machineName?: string;
  name?: string;
  conditionStatus?: string;
  maintenanceStatus?: string;
  status?: string;
  lastMaintenanceDate?: string;
  availability?: string;
  available?: boolean;
  isAvailable?: boolean;
}

interface EquipmentApiResponse {
  content?: EquipmentApiDto[];
}

interface SaveEquipmentApiDto {
  machineName: string;
  name: string;
  conditionStatus: EquipmentConditionStatus;
  maintenanceStatus: string;
  status: EquipmentConditionStatus;
  lastMaintenanceDate: string;
  availability: EquipmentAvailability;
  available: boolean;
  isAvailable: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class EquipmentService extends BaseApiService {
  private readonly http = inject(HttpClient);

  listEquipment(): Observable<Equipment[]> {
    return this.withFallback<EquipmentApiDto[] | EquipmentApiResponse>(
      API_ENDPOINTS.equipment.list,
      (url) => this.http.get<EquipmentApiDto[] | EquipmentApiResponse>(url),
    ).pipe(
      map((response) => {
        const items = Array.isArray(response) ? response : (response.content ?? []);
        return items.map((item) => this.toEquipment(item));
      }),
      catchError((error) => this.handleError(error, 'Unable to load equipment')),
    );
  }

  getEquipmentById(id: number): Observable<Equipment> {
    const urls = API_ENDPOINTS.equipment.list.map((url) => `${url}/${id}`);

    return this.withFallback<EquipmentApiDto>(urls, (url) => this.http.get<EquipmentApiDto>(url)).pipe(
      map((response) => this.toEquipment(response)),
      catchError((error) => this.handleError(error, 'Unable to load equipment details')),
    );
  }

  createEquipment(payload: SaveEquipmentRequest): Observable<Equipment> {
    return this.withFallback<EquipmentApiDto>(
      API_ENDPOINTS.equipment.list,
      (url) => this.http.post<EquipmentApiDto>(url, this.toSavePayload(payload)),
    ).pipe(
      map((created) => this.toEquipment(created, payload)),
      catchError((error) => this.handleError(error, 'Unable to create equipment')),
    );
  }

  updateEquipment(id: number, payload: SaveEquipmentRequest): Observable<Equipment> {
    const updateUrls = API_ENDPOINTS.equipment.list.map((url) => `${url}/${id}`);

    return this.withFallback<EquipmentApiDto>(
      updateUrls,
      (url) => this.http.put<EquipmentApiDto>(url, this.toSavePayload(payload)),
    ).pipe(
      map((updated) => this.toEquipment(updated, payload)),
      catchError((error) => this.handleError(error, 'Unable to update equipment')),
    );
  }

  deleteEquipment(id: number): Observable<void> {
    const deleteUrls = API_ENDPOINTS.equipment.list.map((url) => `${url}/${id}`);

    return this.withFallback<void>(deleteUrls, (url) => this.http.delete<void>(url)).pipe(
      catchError((error) => this.handleError(error, 'Unable to delete equipment')),
    );
  }

  private toSavePayload(payload: SaveEquipmentRequest): SaveEquipmentApiDto {
    return {
      machineName: payload.machineName.trim(),
      name: payload.machineName.trim(),
      conditionStatus: payload.conditionStatus,
      maintenanceStatus: payload.conditionStatus,
      status: payload.conditionStatus,
      lastMaintenanceDate: payload.lastMaintenanceDate,
      availability: payload.availability,
      available: payload.availability === 'AVAILABLE',
      isAvailable: payload.availability === 'AVAILABLE',
    };
  }

  private toEquipment(item: EquipmentApiDto, payloadOverride?: SaveEquipmentRequest): Equipment {
    if (payloadOverride) {
      return {
        id: item.id,
        machineName: payloadOverride.machineName,
        conditionStatus: payloadOverride.conditionStatus,
        lastMaintenanceDate: payloadOverride.lastMaintenanceDate,
        availability: payloadOverride.availability,
      };
    }

    return {
      id: item.id,
      machineName: (item.machineName ?? item.name ?? 'Machine').trim(),
      conditionStatus: this.toConditionStatus(item.conditionStatus ?? item.maintenanceStatus ?? item.status),
      lastMaintenanceDate: this.normalizeDate(item.lastMaintenanceDate),
      availability: this.toAvailability(item.availability, item.available, item.isAvailable),
    };
  }

  private normalizeDate(rawDate?: string): string {
    if (!rawDate) {
      return '';
    }

    return rawDate.length >= 10 ? rawDate.slice(0, 10) : rawDate;
  }

  private toConditionStatus(rawStatus?: string): EquipmentConditionStatus {
    const normalized = (rawStatus ?? 'GOOD').toUpperCase().replaceAll(' ', '_');

    if (normalized === 'EXCELLENT' || normalized === 'GOOD' || normalized === 'FAIR' || normalized === 'NEEDS_REPAIR') {
      return normalized;
    }

    if (normalized === 'NEEDS_MAINTENANCE' || normalized === 'UNDER_MAINTENANCE' || normalized === 'OUT_OF_SERVICE') {
      return 'NEEDS_REPAIR';
    }

    return 'GOOD';
  }

  private toAvailability(rawAvailability?: string, available?: boolean, isAvailable?: boolean): EquipmentAvailability {
    const boolAvailability = available ?? isAvailable;

    if (typeof boolAvailability === 'boolean') {
      return boolAvailability ? 'AVAILABLE' : 'UNAVAILABLE';
    }

    const normalized = (rawAvailability ?? 'AVAILABLE').toUpperCase().replaceAll(' ', '_');
    if (normalized === 'AVAILABLE' || normalized === 'IN_USE' || normalized === 'UNAVAILABLE') {
      return normalized;
    }

    return 'AVAILABLE';
  }
}
