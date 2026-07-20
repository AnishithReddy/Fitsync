package com.fitsync.equipment.dto;

public class EquipmentResponseDTO {

    private Long id;
    private String machineName;
    private String status;
    private String lastMaintenanceDate;

    public EquipmentResponseDTO() {}

    public EquipmentResponseDTO(Long id, String machineName, String status, String lastMaintenanceDate) {
        this.id = id;
        this.machineName = machineName;
        this.status = status;
        this.lastMaintenanceDate = lastMaintenanceDate;
    }

    public Long getId() { return id; }
    public String getMachineName() { return machineName; }
    public String getStatus() { return status; }
    public String getLastMaintenanceDate() { return lastMaintenanceDate; }
}