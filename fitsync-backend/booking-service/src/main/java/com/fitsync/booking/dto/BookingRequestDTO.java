package com.fitsync.booking.dto;

import java.time.LocalDateTime;

public class BookingRequestDTO {

    private Long memberId;
    private Long equipmentId;
    private LocalDateTime bookingTime;
    private String status = "SCHEDULED";

    public BookingRequestDTO() {
    }

    public Long getMemberId() {
        return memberId;
    }

    public void setMemberId(Long memberId) {
        this.memberId = memberId;
    }

    public Long getEquipmentId() {
        return equipmentId;
    }

    public void setEquipmentId(Long equipmentId) {
        this.equipmentId = equipmentId;
    }

    public LocalDateTime getBookingTime() {
        return bookingTime;
    }

    public void setBookingTime(LocalDateTime bookingTime) {
        this.bookingTime = bookingTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {

        if (status == null || status.isBlank()) {
            this.status = "SCHEDULED";
        } else {
            this.status = status.toUpperCase();
        }
    }
}