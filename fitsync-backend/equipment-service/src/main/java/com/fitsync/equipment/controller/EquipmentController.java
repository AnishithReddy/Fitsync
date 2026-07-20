package com.fitsync.equipment.controller;

import com.fitsync.equipment.dto.EquipmentRequestDTO;
import com.fitsync.equipment.dto.EquipmentResponseDTO;
import com.fitsync.equipment.service.EquipmentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {

    private static final Logger logger = LoggerFactory.getLogger(EquipmentController.class);

    @Autowired
    private EquipmentService equipmentService;

    @GetMapping
    public List<EquipmentResponseDTO> getAll() {
        logger.info("REST request to get all equipment");
        return equipmentService.getAllEquipment();
    }

    @GetMapping("/{id}")
    public EquipmentResponseDTO getById(@PathVariable Long id) {
        logger.info("REST request to get equipment by id={}", id);
        return equipmentService.getEquipmentById(id);
    }

    @PostMapping
    public EquipmentResponseDTO add(@RequestBody EquipmentRequestDTO equipmentRequestDTO) {
        logger.info("REST request to add equipment machineName={}", equipmentRequestDTO.getName());
        return equipmentService.addEquipment(equipmentRequestDTO);
    }

    @PutMapping("/{id}/status")
    public EquipmentResponseDTO updateStatus(@PathVariable Long id, @RequestParam String status) {
        logger.info("REST request to update equipment status id={} status={}", id, status);
        return equipmentService.updateStatus(id, status);
    }
}
