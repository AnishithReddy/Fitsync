package com.fitsync.equipment.service;

import com.fitsync.equipment.dto.EquipmentRequestDTO;
import com.fitsync.equipment.dto.EquipmentResponseDTO;
import com.fitsync.equipment.entity.Equipment;
import com.fitsync.equipment.repository.EquipmentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EquipmentServiceImpl implements EquipmentService {

    private final EquipmentRepository repository;

    public EquipmentServiceImpl(EquipmentRepository repository) {
        this.repository = repository;
    }

    @Override
    public EquipmentResponseDTO addEquipment(EquipmentRequestDTO dto) {

        Equipment e = new Equipment();
        e.setMachineName(dto.getName()); // mapping fix
        e.setConditionStatus("GOOD"); // default
        e.setLastMaintenanceDate("N/A");

        Equipment saved = repository.save(e);

        return mapToDTO(saved);
    }

    @Override
    public List<EquipmentResponseDTO> getAllEquipment() {
        return repository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public EquipmentResponseDTO getEquipmentById(Long id) {
        Equipment e = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipment not found"));

        return mapToDTO(e);
    }

    @Override
    public EquipmentResponseDTO updateStatus(Long id, String status) {

        Equipment e = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipment not found"));

        e.setConditionStatus(status);

        Equipment updated = repository.save(e);

        return mapToDTO(updated);
    }

    private EquipmentResponseDTO mapToDTO(Equipment e) {
        return new EquipmentResponseDTO(
                e.getId(),
                e.getMachineName(),
                e.getConditionStatus(),
                e.getLastMaintenanceDate()
        );
    }
}