package com.fitsync.booking.exception;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class ErrorResponseTest {

    @Test
    void constructorTest() {

        LocalDateTime now = LocalDateTime.now();

        ErrorResponse error =
                new ErrorResponse(
                        400,
                        "Bad Request",
                        "Invalid",
                        now,
                        "/api/test"
                );

        assertEquals(400, error.getStatus());
        assertEquals("Bad Request", error.getError());
        assertEquals("Invalid", error.getMessage());
        assertEquals(now, error.getTimestamp());
        assertEquals("/api/test", error.getPath());
    }

    @Test
    void settersAndGettersTest() {

        ErrorResponse error = new ErrorResponse();

        LocalDateTime now = LocalDateTime.now();

        error.setStatus(500);
        error.setError("Server Error");
        error.setMessage("Oops");
        error.setTimestamp(now);
        error.setPath("/api/error");

        assertEquals(500, error.getStatus());
        assertEquals("Server Error", error.getError());
        assertEquals("Oops", error.getMessage());
        assertEquals(now, error.getTimestamp());
        assertEquals("/api/error", error.getPath());
    }
}