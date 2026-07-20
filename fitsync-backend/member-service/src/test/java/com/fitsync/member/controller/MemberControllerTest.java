package com.fitsync.member.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitsync.member.dto.MemberRequestDTO;
import com.fitsync.member.dto.MemberResponseDTO;
import com.fitsync.member.service.MemberService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MemberController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(com.fitsync.member.exception.GlobalExceptionHandler.class)
class MemberControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private MemberService memberService;

    @MockBean
    private com.fitsync.member.client.EquipmentClient equipmentClient;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAll_shouldReturn200() throws Exception {

        MemberResponseDTO dto = new MemberResponseDTO(
                1L,
                "Alex",
                "alex@test.com",
                "ACTIVE"
        );

        when(memberService.getAllMembers()).thenReturn(List.of(dto));

        mockMvc.perform(get("/api/members"))
                .andExpect(status().isOk());
    }

    @Test
    void getById_shouldReturn200() throws Exception {

        MemberResponseDTO dto = new MemberResponseDTO(
                1L,
                "Alex",
                "alex@test.com",
                "ACTIVE"
        );

        when(memberService.getMemberById(1L)).thenReturn(dto);

        mockMvc.perform(get("/api/members/1"))
                .andExpect(status().isOk());
    }

    @Test
    void create_shouldReturn200() throws Exception {

        MemberRequestDTO request = new MemberRequestDTO();
        request.setName("Alex");
        request.setEmail("alex@test.com");
        request.setMembershipStatus("ACTIVE");

        MemberResponseDTO response = new MemberResponseDTO(
                1L,
                "Alex",
                "alex@test.com",
                "ACTIVE"
        );

        when(memberService.saveMember(Mockito.any(MemberRequestDTO.class)))
                .thenReturn(response);

        mockMvc.perform(post("/api/members")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void delete_shouldReturn200() throws Exception {

        doNothing().when(memberService).deleteMember(1L);

        mockMvc.perform(delete("/api/members/1"))
                .andExpect(status().isOk());
    }
}