package com.fitsync.booking.service;
import com.fitsync.booking.client.EquipmentClient;
import com.fitsync.booking.client.MemberClient;
import com.fitsync.booking.dto.BookingRequestDTO;
import com.fitsync.booking.dto.BookingResponseDTO;
import com.fitsync.booking.entity.Booking;
import com.fitsync.booking.exception.BookingNotFoundException;
import com.fitsync.booking.repository.BookingRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.lang.reflect.Field;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
class BookingServiceImplTest {
    @Mock
    BookingRepository repository;
    @Mock
    MemberClient memberClient;
    @Mock
    EquipmentClient equipmentClient;
    @InjectMocks
    BookingServiceImpl service;
    private void setId(Booking b, Long id) {
        try {
            Field f = Booking.class.getDeclaredField("id");
            f.setAccessible(true);
            f.set(b, id);
        } catch (Exception e) {
            fail(e.getMessage());
        }
    }
    private Booking booking(Long id, Long memberId, Long equipmentId) {
        Booking b = new Booking(memberId, equipmentId, LocalDateTime.now(), "SCHEDULED");
        setId(b, id);
        return b;
    }
    private BookingRequestDTO request(Long memberId, Long equipmentId) {
        BookingRequestDTO r = new BookingRequestDTO();
        r.setMemberId(memberId);
        r.setEquipmentId(equipmentId);
        r.setBookingTime(LocalDateTime.now());
        r.setStatus("SCHEDULED");
        return r;
    }
    @Test
    void createBooking_success() {
        BookingRequestDTO req = request(1L,2L);
        when(memberClient.getMemberById(1L)).thenReturn(new Object());
        when(equipmentClient.getEquipmentById(2L)).thenReturn(new Object());
        Booking saved = booking(100L,1L,2L);
        when(repository.save(any())).thenReturn(saved);
        CompletableFuture<BookingResponseDTO> res = service.createBooking(req);
        assertEquals(100L,res.join().getId());
        assertEquals("SCHEDULED",res.join().getStatus());
    }
    @Test
    void getAllBookings() {
        when(repository.findAll())
                .thenReturn(List.of(booking(1L,1L,2L)));
        List<BookingResponseDTO> list = service.getAllBookings();
        assertEquals(1,list.size());
        assertEquals(1L,list.get(0).getId());
    }
    @Test
    void getBookingById_found() {
        when(repository.findById(10L))
                .thenReturn(Optional.of(booking(10L,1L,2L)));
        BookingResponseDTO dto = service.getBookingById(10L);
        assertEquals(10L,dto.getId());
        assertEquals("SCHEDULED",dto.getStatus());
    }
    @Test
    void getBookingById_notFound() {
        when(repository.findById(99L))
                .thenReturn(Optional.empty());
        assertThrows(
                BookingNotFoundException.class,
                ()->service.getBookingById(99L)
        );
    }
    @Test
    void getBookingsByMemberId() {
        when(repository.findByMemberId(7L))
                .thenReturn(List.of(booking(1L,7L,2L)));
        List<BookingResponseDTO> list =
                service.getBookingsByMemberId(7L);
        assertEquals(1,list.size());
        assertEquals(7L,list.get(0).getMemberId());
    }
    @Test
    void getBookingsByEquipmentId() {
        when(repository.findByEquipmentId(21L))
                .thenReturn(List.of(booking(2L,1L,21L)));
        List<BookingResponseDTO> list =
                service.getBookingsByEquipmentId(21L);
        assertEquals(1,list.size());
        assertEquals(21L,list.get(0).getEquipmentId());
    }    
@Test
    void updateBooking_success() {
        Booking existing = booking(5L,1L,2L);
        when(repository.findById(5L))
                .thenReturn(Optional.of(existing));
        BookingRequestDTO req = request(10L,20L);
        req.setStatus("COMPLETED");
        when(repository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        BookingResponseDTO dto = service.updateBooking(5L,req);
        assertEquals(10L,dto.getMemberId());
        assertEquals(20L,dto.getEquipmentId());
        assertEquals("COMPLETED",dto.getStatus());
    }
    @Test
    void updateBooking_notFound() {
        when(repository.findById(50L))
                .thenReturn(Optional.empty());
        assertThrows(
                BookingNotFoundException.class,
                () -> service.updateBooking(50L,request(1L,2L))
        );
    }
    @Test
    void deleteBooking_success() {
        when(repository.existsById(1L)).thenReturn(true);
        service.deleteBooking(1L);
        verify(repository).deleteById(1L);
    }
    @Test
    void deleteBooking_notFound() {
        when(repository.existsById(1L)).thenReturn(false);
        assertThrows(
                BookingNotFoundException.class,
                () -> service.deleteBooking(1L)
        );
        verify(repository,never()).deleteById(anyLong());
    }
    @Test
    void createBooking_memberNotFound() {
        BookingRequestDTO req = request(1L,2L);
        when(memberClient.getMemberById(1L))
                .thenThrow(new RuntimeException());
        assertThrows(
                RuntimeException.class,
                () -> service.createBooking(req).join()
        );
    }
    @Test
    void createBooking_equipmentNotFound() {
        BookingRequestDTO req = request(1L,2L);
        when(memberClient.getMemberById(1L))
                .thenReturn(new Object());
        when(equipmentClient.getEquipmentById(2L))
                .thenThrow(new RuntimeException());
        assertThrows(
                RuntimeException.class,
                () -> service.createBooking(req).join()
        );
    }
    @Test
    void getAllBookings_empty() {
        when(repository.findAll()).thenReturn(List.of());
        assertTrue(service.getAllBookings().isEmpty());
    }
}