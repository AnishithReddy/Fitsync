package com.fitsync.booking.controller;

import com.fitsync.booking.dto.BookingRequestDTO;
import com.fitsync.booking.dto.BookingResponseDTO;
import com.fitsync.booking.service.BookingService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private static final Logger logger = LoggerFactory.getLogger(BookingController.class);

    @Autowired
    private BookingService bookingService;

    /**
     * Create a new booking
     * POST /api/v1/bookings
     */
    @PostMapping
    public CompletableFuture<ResponseEntity<BookingResponseDTO>> createBooking(
            @RequestBody BookingRequestDTO requestDTO) {
        logger.info("REST request to create booking for memberId={} equipmentId={}",
                requestDTO.getMemberId(), requestDTO.getEquipmentId());
        return bookingService.createBooking(requestDTO)
                .thenApply(response -> {
                    logger.debug("Booking created with id={}", response.getId());
                    return new ResponseEntity<>(response, HttpStatus.CREATED);
                });
    }

    @GetMapping
    public ResponseEntity<List<BookingResponseDTO>> getAllBookings() {
        logger.info("REST request to get all bookings");
        List<BookingResponseDTO> bookings = bookingService.getAllBookings();
        logger.debug("Returned {} bookings", bookings.size());
        return ResponseEntity.ok(bookings);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<BookingResponseDTO> getBookingById(
            @PathVariable Long id) {
        logger.info("REST request to get booking by id={}", id);
        BookingResponseDTO response = bookingService.getBookingById(id);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/member/{memberId}")
    public ResponseEntity<List<BookingResponseDTO>> getBookingsByMemberId(
            @PathVariable Long memberId) {
        logger.info("REST request to get bookings by memberId={}", memberId);
        List<BookingResponseDTO> response = bookingService.getBookingsByMemberId(memberId);
        logger.debug("Returned {} bookings for memberId={}", response.size(), memberId);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/equipment/{equipmentId}")
    public ResponseEntity<List<BookingResponseDTO>> getBookingsByEquipmentId(
            @PathVariable Long equipmentId) {
        logger.info("REST request to get bookings by equipmentId={}", equipmentId);
        List<BookingResponseDTO> response = bookingService.getBookingsByEquipmentId(equipmentId);
        logger.debug("Returned {} bookings for equipmentId={}", response.size(), equipmentId);
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BookingResponseDTO> updateBooking(
            @PathVariable Long id,
            @RequestBody BookingRequestDTO requestDTO) {
        logger.info("REST request to update booking id={}", id);
        BookingResponseDTO response = bookingService.updateBooking(id, requestDTO);
        logger.debug("Booking updated id={}", response.getId());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBooking(
            @PathVariable Long id) {
        logger.info("REST request to delete booking id={}", id);
        bookingService.deleteBooking(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }
}
