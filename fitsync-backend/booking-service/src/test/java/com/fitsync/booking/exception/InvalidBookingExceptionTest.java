package com.fitsync.booking.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class InvalidBookingExceptionTest {

    @Test
    void constructorMessageTest() {

        InvalidBookingException ex =
                new InvalidBookingException("Invalid");

        assertEquals(
                "Invalid",
                ex.getMessage()
        );
    }

    @Test
    void constructorMessageAndCauseTest() {

        Throwable cause = new RuntimeException();

        InvalidBookingException ex =
                new InvalidBookingException(
                        "Invalid",
                        cause
                );

        assertEquals(
                "Invalid",
                ex.getMessage()
        );

        assertEquals(
                cause,
                ex.getCause()
        );
    }
}