package com.fitsync.equipment.dto;

public class EquipmentRequestDTO {

    private String name;
    private String type;

    public EquipmentRequestDTO() {}

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}