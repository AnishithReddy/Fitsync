package com.fitsync.booking.exception;

import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler =
            new GlobalExceptionHandler();

    @Test
    void bookingNotFound_shouldReturn404() {

        ResponseEntity<Map<String, Object>> response =
                handler.handleBookingNotFound(
                        new BookingNotFoundException(1L)
                );

        assertEquals(404, response.getStatusCodeValue());
    }

    @Test
    void invalidBooking_shouldReturn400() {

        ResponseEntity<Map<String, Object>> response =
                handler.handleInvalidBooking(
                        new InvalidBookingException("Invalid Booking")
                );

        assertEquals(400, response.getStatusCodeValue());
    }

    @Test
    void genericException_shouldReturn500() {

        ResponseEntity<Map<String, Object>> response =
                handler.handleException(
                        new Exception("error")
                );

        assertEquals(500, response.getStatusCodeValue());
    }
}