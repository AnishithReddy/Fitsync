package com.fitsync.equipment.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler =
            new GlobalExceptionHandler();

    @Test
    void runtimeException_shouldReturn400() {

        ResponseEntity<?> response =
                handler.handleRuntimeException(
                        new RuntimeException("error")
                );

        assertEquals(400, response.getStatusCodeValue());
    }

    @Test
    void genericException_shouldReturn500() throws Exception {

        ResponseEntity<?> response =
                handler.handleGenericException(
                        new Exception("error")
                );

        assertEquals(500, response.getStatusCodeValue());
    }
}