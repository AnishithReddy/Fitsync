package com.fitsync.equipment.service;

import com.fitsync.equipment.dto.EquipmentRequestDTO;
import com.fitsync.equipment.dto.EquipmentResponseDTO;

import java.util.List;

public interface EquipmentService {
    EquipmentResponseDTO addEquipment(EquipmentRequestDTO equipmentRequestDTO);
    List<EquipmentResponseDTO> getAllEquipment();
    EquipmentResponseDTO getEquipmentById(Long id);
    EquipmentResponseDTO updateStatus(Long id, String status);
}
