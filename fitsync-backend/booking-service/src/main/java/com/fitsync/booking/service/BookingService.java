package com.fitsync.booking.service;

import com.fitsync.booking.dto.BookingRequestDTO;
import com.fitsync.booking.dto.BookingResponseDTO;

import java.util.List;
import java.util.concurrent.CompletableFuture;

public interface BookingService {

    CompletableFuture<BookingResponseDTO> createBooking(BookingRequestDTO requestDTO);

    List<BookingResponseDTO> getAllBookings();

    BookingResponseDTO getBookingById(Long id);

    List<BookingResponseDTO> getBookingsByMemberId(Long memberId);

    List<BookingResponseDTO> getBookingsByEquipmentId(Long equipmentId);

    BookingResponseDTO updateBooking(Long id, BookingRequestDTO requestDTO);

    void deleteBooking(Long id);
}