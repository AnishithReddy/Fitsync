package com.fitsync.booking.repository;

import com.fitsync.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByMemberId(Long memberId);

    List<Booking> findByEquipmentId(Long equipmentId);

    List<Booking> findByMemberIdAndEquipmentId(Long memberId, Long equipmentId);
}
