package com.fitsync.auth.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class UserRegisterDTOTest {

    @Test
    void testDTO() {

        UserRegisterDTO dto = new UserRegisterDTO();

        dto.setUsername("alex");
        dto.setEmail("alex@gmail.com");
        dto.setPassword("pass");
        dto.setConfirmPassword("pass");

        assertEquals("alex", dto.getUsername());
        assertEquals("alex@gmail.com", dto.getEmail());
        assertEquals("pass", dto.getPassword());
        assertEquals("pass", dto.getConfirmPassword());
    }

    @Test
    void testConstructor() {

        UserRegisterDTO dto =
                new UserRegisterDTO(
                        "alex",
                        "alex@gmail.com",
                        "pass",
                        "pass"
                );

        assertEquals("alex", dto.getUsername());
        assertEquals("alex@gmail.com", dto.getEmail());
        assertEquals("pass", dto.getPassword());
        assertEquals("pass", dto.getConfirmPassword());
    }
}