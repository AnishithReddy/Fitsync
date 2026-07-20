package com.fitsync.booking.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "equipment-service")
public interface EquipmentClient {

    @GetMapping("/api/equipment/{id}")
    Object getEquipmentById(@PathVariable Long id);
}