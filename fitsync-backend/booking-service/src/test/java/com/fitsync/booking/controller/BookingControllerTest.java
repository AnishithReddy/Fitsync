package com.fitsync.booking.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fitsync.booking.dto.BookingRequestDTO;
import com.fitsync.booking.dto.BookingResponseDTO;
import com.fitsync.booking.service.BookingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BookingController.class)
@Import(com.fitsync.booking.exception.GlobalExceptionHandler.class)
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookingService bookingService;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void createBooking_shouldReturn200() throws Exception {

        BookingRequestDTO request = new BookingRequestDTO();
        request.setMemberId(1L);
        request.setEquipmentId(2L);
        request.setBookingTime(LocalDateTime.now());
        request.setStatus("SCHEDULED");

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "SCHEDULED"
                );

        when(bookingService.createBooking(any()))
                .thenReturn(CompletableFuture.completedFuture(response));

        mockMvc.perform(post("/api/v1/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void getAllBookings_shouldReturn200() throws Exception {

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "SCHEDULED"
                );

        when(bookingService.getAllBookings())
                .thenReturn(List.of(response));

        mockMvc.perform(get("/api/v1/bookings"))
                .andExpect(status().isOk());
    }

    @Test
    void getBookingById_shouldReturn200() throws Exception {

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "SCHEDULED"
                );

        when(bookingService.getBookingById(1L))
                .thenReturn(response);

        mockMvc.perform(get("/api/v1/bookings/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getBookingsByMemberId_shouldReturn200() throws Exception {

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "SCHEDULED"
                );

        when(bookingService.getBookingsByMemberId(1L))
                .thenReturn(List.of(response));

        mockMvc.perform(get("/api/v1/bookings/member/1"))
                .andExpect(status().isOk());
    }

    @Test
    void getBookingsByEquipmentId_shouldReturn200() throws Exception {

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "SCHEDULED"
                );

        when(bookingService.getBookingsByEquipmentId(2L))
                .thenReturn(List.of(response));

        mockMvc.perform(get("/api/v1/bookings/equipment/2"))
                .andExpect(status().isOk());
    }

    @Test
    void updateBooking_shouldReturn200() throws Exception {

        BookingRequestDTO request = new BookingRequestDTO();
        request.setMemberId(1L);
        request.setEquipmentId(2L);
        request.setBookingTime(LocalDateTime.now());
        request.setStatus("COMPLETED");

        BookingResponseDTO response =
                new BookingResponseDTO(
                        1L,
                        1L,
                        2L,
                        LocalDateTime.now(),
                        "COMPLETED"
                );

        when(bookingService.updateBooking(any(), any()))
                .thenReturn(response);

        mockMvc.perform(put("/api/v1/bookings/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk());
    }

    @Test
    void deleteBooking_shouldReturn204() throws Exception {

        doNothing().when(bookingService).deleteBooking(1L);

        mockMvc.perform(delete("/api/v1/bookings/1"))
                .andExpect(status().isNoContent());
    }
}