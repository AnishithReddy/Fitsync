package com.fitsync.auth.controller;

import org.junit.jupiter.api.Test;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitsync.auth.dto.AuthResponseDTO;
import com.fitsync.auth.dto.UserLoginDTO;
import com.fitsync.auth.dto.UserRegisterDTO;
import com.fitsync.auth.security.JwtTokenProvider;
import com.fitsync.auth.service.AuthService;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(com.fitsync.auth.exception.GlobalExceptionHandler.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthService authService;

    @MockBean
    private UserDetailsService userDetailsService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void register_shouldReturn201() throws Exception {

        UserRegisterDTO request = new UserRegisterDTO();
        request.setUsername("alex");
        request.setPassword("pass");

        AuthResponseDTO response =
                new AuthResponseDTO(
                        1L,
                        "admin",
                        "admin@gmail.com",
                        "ADMIN",
                        "sample-jwt-token",
                        "Bearer",
                        "Success"
                );

        when(authService.register(any()))
                .thenReturn(response);

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
    }

    @Test
    void login_shouldReturn200() throws Exception {

        UserLoginDTO request = new UserLoginDTO();
        request.setUsername("alex");
        request.setPassword("pass");

        AuthResponseDTO response =
                new AuthResponseDTO(
                        1L,
                        "admin",
                        "admin@gmail.com",
                        "ADMIN",
                        "sample-jwt-token",
                        "Bearer",
                        "Success"
                );

        when(authService.login(any()))
                .thenReturn(response);

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void health_shouldReturn200() throws Exception {

        mockMvc.perform(get("/auth/health"))
                .andExpect(status().isOk());
    }
}