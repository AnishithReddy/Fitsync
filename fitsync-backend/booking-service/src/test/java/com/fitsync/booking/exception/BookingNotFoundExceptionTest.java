package com.fitsync.booking.exception;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class BookingNotFoundExceptionTest {

    @Test
    void constructorWithIdTest() {

        BookingNotFoundException ex =
                new BookingNotFoundException(1L);

        assertEquals(
                "Booking not found with id: 1",
                ex.getMessage()
        );
    }

    @Test
    void constructorWithMessageTest() {

        BookingNotFoundException ex =
                new BookingNotFoundException("Custom Error");

        assertEquals(
                "Custom Error",
                ex.getMessage()
        );
    }
}