package com.fitsync.booking.dto;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class BookingRequestDTOTest {

    @Test
    void defaultConstructorTest() {

        BookingRequestDTO dto = new BookingRequestDTO();

        assertNotNull(dto);
    }

    @Test
    void settersAndGettersTest() {

        BookingRequestDTO dto = new BookingRequestDTO();

        LocalDateTime time = LocalDateTime.now();

        dto.setMemberId(1L);
        dto.setEquipmentId(2L);
        dto.setBookingTime(time);

        assertEquals(1L, dto.getMemberId());
        assertEquals(2L, dto.getEquipmentId());
        assertEquals(time, dto.getBookingTime());
    }
}