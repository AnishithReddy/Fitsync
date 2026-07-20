package com.fitsync.booking.dto;

import java.time.LocalDateTime;

public class BookingResponseDTO {

    private Long id;
    private Long memberId;
    private Long equipmentId;
    private LocalDateTime bookingTime;
    private String status;

    public BookingResponseDTO() {
    }

    public BookingResponseDTO(Long id,
                              Long memberId,
                              Long equipmentId,
                              LocalDateTime bookingTime,
                              String status) {

        this.id = id;
        this.memberId = memberId;
        this.equipmentId = equipmentId;
        this.bookingTime = bookingTime;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public Long getMemberId() {
        return memberId;
    }

    public Long getEquipmentId() {
        return equipmentId;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public String getStatus() {
        return status;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}