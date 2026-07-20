package com.fitsync.auth.dto;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import org.junit.jupiter.api.Test;

class AuthResponseDTOTest {

    @Test
    void testNoArgsConstructor() {

        AuthResponseDTO dto = new AuthResponseDTO();

        assertNull(dto.getUserId());
        assertNull(dto.getUsername());
        assertNull(dto.getEmail());
        assertNull(dto.getRole());
        assertNull(dto.getToken());
        assertNull(dto.getTokenType());
        assertNull(dto.getMessage());
    }

    @Test
    void testConstructorAndGetters() {

        AuthResponseDTO dto =
                new AuthResponseDTO(
                        1L,
                        "alex",
                        "alex@gmail.com",
                        "USER",
                        "sample-jwt-token",
                        "Bearer",
                        "success"
                );

        assertEquals(1L, dto.getUserId());
        assertEquals("alex", dto.getUsername());
        assertEquals("alex@gmail.com", dto.getEmail());
        assertEquals("USER", dto.getRole());
        assertEquals("sample-jwt-token", dto.getToken());
        assertEquals("Bearer", dto.getTokenType());
        assertEquals("success", dto.getMessage());
    }
}