package com.fitsync.member.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler =
            new GlobalExceptionHandler();

    @Test
    void handleRuntimeException_shouldReturn400() {

        RuntimeException ex =
                new RuntimeException("runtime error");

        ResponseEntity<?> response =
                handler.handleRuntimeException(ex);

        assertEquals(400, response.getStatusCodeValue());
    }

    @Test
    void handleGenericException_shouldReturn500() {

        Exception ex =
                new Exception("generic error");

        ResponseEntity<?> response =
                handler.handleGenericException(ex);

        assertEquals(500, response.getStatusCodeValue());
    }
}