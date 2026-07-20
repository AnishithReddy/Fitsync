package com.fitsync.equipment.service;

import com.fitsync.equipment.dto.EquipmentRequestDTO;
import com.fitsync.equipment.dto.EquipmentResponseDTO;
import com.fitsync.equipment.entity.Equipment;
import com.fitsync.equipment.repository.EquipmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EquipmentServiceImplTest {

    @Mock
    private EquipmentRepository repository;

    @InjectMocks
    private EquipmentServiceImpl service;

    @Test
    void addEquipment_shouldReturnResponse_whenSaveSucceeds() {
        EquipmentRequestDTO request = new EquipmentRequestDTO();
        request.setName("Treadmill");
        request.setType("Cardio");

        Equipment saved = new Equipment();
        saved.setId(10L);
        saved.setMachineName("Treadmill");
        saved.setConditionStatus("GOOD");
        saved.setLastMaintenanceDate("N/A");
        when(repository.save(any(Equipment.class))).thenReturn(saved);

        EquipmentResponseDTO response = service.addEquipment(request);

        assertEquals(10L, response.getId());
        assertEquals("Treadmill", response.getMachineName());
        assertEquals("GOOD", response.getStatus());
        assertEquals("N/A", response.getLastMaintenanceDate());
    }

    @Test
    void addEquipment_shouldThrow_whenRepositorySaveFails() {
        EquipmentRequestDTO request = new EquipmentRequestDTO();
        request.setName("Rowing");
        request.setType("Cardio");

        when(repository.save(any(Equipment.class))).thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.addEquipment(request));
        assertEquals("db error", ex.getMessage());
    }

    @Test
    void getAllEquipment_shouldReturnMappedList_whenDataExists() {
        Equipment e1 = new Equipment();
        e1.setId(1L);
        e1.setMachineName("Bike");
        e1.setConditionStatus("GOOD");
        e1.setLastMaintenanceDate("2026-01-01");

        Equipment e2 = new Equipment();
        e2.setId(2L);
        e2.setMachineName("Bench");
        e2.setConditionStatus("NEEDS_REPAIR");
        e2.setLastMaintenanceDate("2026-01-15");

        when(repository.findAll()).thenReturn(List.of(e1, e2));

        List<EquipmentResponseDTO> response = service.getAllEquipment();

        assertEquals(2, response.size());
        assertEquals("Bike", response.get(0).getMachineName());
        assertEquals("NEEDS_REPAIR", response.get(1).getStatus());
    }

    @Test
    void getAllEquipment_shouldThrow_whenRepositoryFails() {
        when(repository.findAll()).thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class, service::getAllEquipment);
        assertEquals("db error", ex.getMessage());
    }

    @Test
    void getEquipmentById_shouldReturnResponse_whenFound() {
        Equipment equipment = new Equipment();
        equipment.setId(8L);
        equipment.setMachineName("Elliptical");
        equipment.setConditionStatus("GOOD");
        equipment.setLastMaintenanceDate("N/A");
        when(repository.findById(8L)).thenReturn(Optional.of(equipment));

        EquipmentResponseDTO response = service.getEquipmentById(8L);

        assertEquals(8L, response.getId());
        assertEquals("Elliptical", response.getMachineName());
    }

    @Test
    void getEquipmentById_shouldThrow_whenNotFound() {
        when(repository.findById(22L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.getEquipmentById(22L));
        assertEquals("Equipment not found", ex.getMessage());
    }

    @Test
    void updateStatus_shouldReturnResponse_whenUpdateSucceeds() {
        Equipment existing = new Equipment();
        existing.setMachineName("Cable");
        existing.setConditionStatus("GOOD");
        existing.setLastMaintenanceDate("N/A");
        when(repository.findById(30L)).thenReturn(Optional.of(existing));

        Equipment updated = new Equipment();
        updated.setId(30L);
        updated.setMachineName("Cable");
        updated.setConditionStatus("UNDER_MAINTENANCE");
        updated.setLastMaintenanceDate("N/A");
        when(repository.save(existing)).thenReturn(updated);

        EquipmentResponseDTO response = service.updateStatus(30L, "UNDER_MAINTENANCE");

        assertEquals(30L, response.getId());
        assertEquals("UNDER_MAINTENANCE", response.getStatus());
    }

    @Test
    void updateStatus_shouldThrow_whenEquipmentNotFound() {
        when(repository.findById(31L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.updateStatus(31L, "GOOD"));
        assertEquals("Equipment not found", ex.getMessage());
    }

    @Test
    void updateStatus_shouldThrow_whenSaveFails() {
        Equipment existing = new Equipment();
        existing.setMachineName("Leg Press");
        existing.setConditionStatus("GOOD");
        existing.setLastMaintenanceDate("N/A");
        when(repository.findById(32L)).thenReturn(Optional.of(existing));
        when(repository.save(existing)).thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.updateStatus(32L, "NEEDS_REPAIR"));
        assertEquals("db error", ex.getMessage());
    }
}
