package com.fitsync.booking.entity;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class BookingTest {

    @Test
    void constructorTest() {

        LocalDateTime time = LocalDateTime.now();

        Booking booking =
                new Booking(
                        1L,
                        2L,
                        time,
                        "SCHEDULED"
                );

        assertEquals(1L, booking.getMemberId());
        assertEquals(2L, booking.getEquipmentId());
        assertEquals(time, booking.getBookingTime());
        assertEquals("SCHEDULED", booking.getStatus());
    }

    @Test
    void settersAndGettersTest() {

        Booking booking = new Booking();

        LocalDateTime time = LocalDateTime.now();

        booking.setMemberId(1L);
        booking.setEquipmentId(2L);
        booking.setBookingTime(time);
        booking.setStatus("COMPLETED");

        assertEquals(1L, booking.getMemberId());
        assertEquals(2L, booking.getEquipmentId());
        assertEquals(time, booking.getBookingTime());
        assertEquals("COMPLETED", booking.getStatus());
    }
}