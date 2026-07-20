package com.fitsync.equipment.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitsync.equipment.dto.EquipmentRequestDTO;
import com.fitsync.equipment.dto.EquipmentResponseDTO;
import com.fitsync.equipment.service.EquipmentService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EquipmentController.class)
@Import(com.fitsync.equipment.exception.GlobalExceptionHandler.class)
class EquipmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EquipmentService equipmentService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAll_shouldReturn200() throws Exception {

        EquipmentResponseDTO dto =
                new EquipmentResponseDTO(
                        1L,
                        "Treadmill",
                        "CARDIO",
                        "GOOD"
                );

        when(equipmentService.getAllEquipment())
                .thenReturn(List.of(dto));

        mockMvc.perform(get("/api/equipment"))
                .andExpect(status().isOk());
    }

    @Test
    void getById_shouldReturn200() throws Exception {

        EquipmentResponseDTO dto =
                new EquipmentResponseDTO(
                        1L,
                        "Treadmill",
                        "CARDIO",
                        "GOOD"
                );

        when(equipmentService.getEquipmentById(1L))
                .thenReturn(dto);

        mockMvc.perform(get("/api/equipment/1"))
                .andExpect(status().isOk());
    }

    @Test
    void add_shouldReturn200() throws Exception {

        EquipmentRequestDTO request =
                new EquipmentRequestDTO();

        request.setName("Treadmill");
        request.setType("CARDIO");

        EquipmentResponseDTO response =
                new EquipmentResponseDTO(
                        1L,
                        "Treadmill",
                        "CARDIO",
                        "GOOD"
                );

        when(equipmentService.addEquipment(Mockito.any()))
                .thenReturn(response);

        mockMvc.perform(post("/api/equipment")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void updateStatus_shouldReturn200() throws Exception {

        EquipmentResponseDTO response =
                new EquipmentResponseDTO(
                        1L,
                        "Treadmill",
                        "CARDIO",
                        "GOOD"
                );

        when(equipmentService.updateStatus(1L, "GOOD"))
                .thenReturn(response);

        mockMvc.perform(put("/api/equipment/1/status?status=GOOD"))
                .andExpect(status().isOk());
    }
}