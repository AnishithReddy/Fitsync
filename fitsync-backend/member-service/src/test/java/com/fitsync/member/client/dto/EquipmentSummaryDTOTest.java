package com.fitsync.member.client.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class EquipmentSummaryDTOTest {

    @Test
    void gettersAndSetters_shouldWork() {

        EquipmentSummaryDTO dto = new EquipmentSummaryDTO();

        dto.setId(1L);
        dto.setMachineName("Treadmill");
        dto.setLastMaintenanceDate("2026-05-01");
        dto.setConditionStatus("GOOD");

        assertEquals(1L, dto.getId());
        assertEquals("Treadmill", dto.getMachineName());
        assertEquals("2026-05-01", dto.getLastMaintenanceDate());
        assertEquals("GOOD", dto.getConditionStatus());
    }
}