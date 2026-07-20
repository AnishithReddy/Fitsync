package com.fitsync.member.client;

import com.fitsync.member.client.dto.EquipmentSummaryDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;

@FeignClient(name = "EQUIPMENT-SERVICE")
public interface EquipmentClient {
    @GetMapping("/api/equipment")
    List<EquipmentSummaryDTO> getAvailableEquipment();
}
