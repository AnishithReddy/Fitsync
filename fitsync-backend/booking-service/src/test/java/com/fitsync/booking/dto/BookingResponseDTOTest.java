package com.fitsync.booking.dto;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class BookingResponseDTOTest {

    @Test
    void defaultConstructorTest() {

        BookingResponseDTO dto = new BookingResponseDTO();

        assertNotNull(dto);
    }

    @Test
    void constructorAndGetterTest() {

        LocalDateTime time = LocalDateTime.now();

        BookingResponseDTO dto =
                new BookingResponseDTO(
                        1L,
                        2L,
                        3L,
                        time,
                        "SCHEDULED"
                );

        assertEquals(1L, dto.getId());
        assertEquals(2L, dto.getMemberId());
        assertEquals(3L, dto.getEquipmentId());
        assertEquals(time, dto.getBookingTime());
        assertEquals("SCHEDULED", dto.getStatus());
    }

    @Test
    void settersAndGettersTest() {

        BookingResponseDTO dto = new BookingResponseDTO();

        LocalDateTime time = LocalDateTime.now();

        dto.setId(1L);
        dto.setMemberId(2L);
        dto.setEquipmentId(3L);
        dto.setBookingTime(time);
        dto.setStatus("COMPLETED");

        assertEquals(1L, dto.getId());
        assertEquals(2L, dto.getMemberId());
        assertEquals(3L, dto.getEquipmentId());
        assertEquals(time, dto.getBookingTime());
        assertEquals("COMPLETED", dto.getStatus());
    }
}