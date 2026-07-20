package com.fitsync.booking.service;

import com.fitsync.booking.client.EquipmentClient;
import com.fitsync.booking.client.MemberClient;
import com.fitsync.booking.dto.BookingRequestDTO;
import com.fitsync.booking.dto.BookingResponseDTO;
import com.fitsync.booking.entity.Booking;
import com.fitsync.booking.exception.BookingNotFoundException;
import com.fitsync.booking.exception.InvalidBookingException;
import com.fitsync.booking.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
public class BookingServiceImpl implements BookingService {

    private final BookingRepository repository;
    private final MemberClient memberClient;
    private final EquipmentClient equipmentClient;

    public BookingServiceImpl(BookingRepository repository,
                              MemberClient memberClient,
                              EquipmentClient equipmentClient) {
        this.repository = repository;
        this.memberClient = memberClient;
        this.equipmentClient = equipmentClient;
    }

    @Override
    public List<BookingResponseDTO> getAllBookings() {

        return repository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public CompletableFuture<BookingResponseDTO> createBooking(BookingRequestDTO request) {

        validateBookingRequest(request);

        try {
            memberClient.getMemberById(request.getMemberId());
        } catch (Exception ex) {
            throw new InvalidBookingException(
                    "Member not found with id: " + request.getMemberId());
        }

        try {
            equipmentClient.getEquipmentById(request.getEquipmentId());
        } catch (Exception ex) {
            throw new InvalidBookingException(
                    "Equipment not found with id: " + request.getEquipmentId());
        }

        Booking booking = new Booking(
                request.getMemberId(),
                request.getEquipmentId(),
                request.getBookingTime(),
                request.getStatus()
        );

        Booking saved = repository.save(booking);

        return CompletableFuture.completedFuture(mapToResponse(saved));
    }

    @Override
    public BookingResponseDTO getBookingById(Long id) {

        Booking booking = repository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));

        return mapToResponse(booking);
    }

    @Override
    public List<BookingResponseDTO> getBookingsByMemberId(Long memberId) {

        return repository.findByMemberId(memberId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<BookingResponseDTO> getBookingsByEquipmentId(Long equipmentId) {

        return repository.findByEquipmentId(equipmentId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public BookingResponseDTO updateBooking(Long id, BookingRequestDTO request) {

        validateBookingRequest(request);

        Booking booking = repository.findById(id)
                .orElseThrow(() -> new BookingNotFoundException(id));

        booking.setMemberId(request.getMemberId());
        booking.setEquipmentId(request.getEquipmentId());
        booking.setBookingTime(request.getBookingTime());
        booking.setStatus(request.getStatus());

        Booking updated = repository.save(booking);

        return mapToResponse(updated);
    }

    @Override
    public void deleteBooking(Long id) {

        if (!repository.existsById(id)) {
            throw new BookingNotFoundException(id);
        }

        repository.deleteById(id);
    }

    private void validateBookingRequest(BookingRequestDTO request) {

        if (request == null) {
            throw new InvalidBookingException("Booking request cannot be null.");
        }

        if (request.getMemberId() == null) {
            throw new InvalidBookingException("Member ID is required.");
        }

        if (request.getEquipmentId() == null) {
            throw new InvalidBookingException("Equipment ID is required.");
        }

        if (request.getBookingTime() == null) {
            throw new InvalidBookingException("Booking time is required.");
        }

        if (request.getStatus() == null || request.getStatus().isBlank()) {
            request.setStatus("SCHEDULED");
        }
    }

    private BookingResponseDTO mapToResponse(Booking booking) {

        return new BookingResponseDTO(
                booking.getId(),
                booking.getMemberId(),
                booking.getEquipmentId(),
                booking.getBookingTime(),
                booking.getStatus()
        );
    }
}