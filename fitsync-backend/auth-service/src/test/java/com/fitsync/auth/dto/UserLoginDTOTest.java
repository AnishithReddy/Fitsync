package com.fitsync.auth.dto;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class UserLoginDTOTest {

    @Test
    void testDTO() {

        UserLoginDTO dto = new UserLoginDTO();

        dto.setUsername("alex");
        dto.setPassword("pass");

        assertEquals("alex", dto.getUsername());
        assertEquals("pass", dto.getPassword());
    }

    @Test
    void testConstructor() {

        UserLoginDTO dto =
                new UserLoginDTO(
                        "alex",
                        "pass"
                );

        assertEquals("alex", dto.getUsername());
        assertEquals("pass", dto.getPassword());
    }
}