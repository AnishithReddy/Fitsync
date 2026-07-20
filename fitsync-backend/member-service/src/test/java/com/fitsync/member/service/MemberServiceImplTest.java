package com.fitsync.member.service;

import com.fitsync.member.dto.MemberRequestDTO;
import com.fitsync.member.dto.MemberResponseDTO;
import com.fitsync.member.entity.Member;
import com.fitsync.member.repository.MemberRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.ArgumentCaptor;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MemberServiceImplTest {

    @Mock
    private MemberRepository repository;

    @InjectMocks
    private MemberServiceImpl service;

    @Test
    void saveMember_success() {
        MemberRequestDTO request = new MemberRequestDTO();
        request.setName("Alex");
        request.setEmail("alex@example.com");
        request.setMembershipStatus("ACTIVE");

        Member saved = new Member();
        saved.setId(1L);
        saved.setName("Alex");
        saved.setEmail("alex@example.com");
        saved.setMembershipStatus("ACTIVE");

        when(repository.save(any(Member.class))).thenReturn(saved);

        MemberResponseDTO response = service.saveMember(request);

        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("Alex", response.getName());
    }

    @Test
    void saveMember_shouldAllowNullFields_andPassThemToRepository() {
        MemberRequestDTO request = new MemberRequestDTO();

        Member saved = new Member();
        saved.setId(2L);
        saved.setName(null);
        saved.setEmail(null);
        saved.setMembershipStatus(null);

        when(repository.save(any(Member.class))).thenReturn(saved);

        MemberResponseDTO response = service.saveMember(request);

        ArgumentCaptor<Member> captor = ArgumentCaptor.forClass(Member.class);
        verify(repository).save(captor.capture());
        Member persisted = captor.getValue();

        assertNull(persisted.getName());
        assertNull(persisted.getEmail());
        assertNull(persisted.getMembershipStatus());

        assertNotNull(response);
        assertEquals(2L, response.getId());
        assertNull(response.getName());
        assertNull(response.getEmail());
        assertNull(response.getMembershipStatus());
    }

    @Test
    void saveMember_shouldThrow_whenRequestIsNull() {
        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.saveMember(null));

        assertNotNull(ex.getMessage());
    }

    @Test
    void saveMember_failure() {
        MemberRequestDTO request = new MemberRequestDTO();
        request.setName("Alex");

        when(repository.save(any(Member.class)))
                .thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.saveMember(request));

        assertEquals("db error", ex.getMessage());
    }

    @Test
    void getAllMembers_success() {
        Member m = new Member();
        m.setId(1L);
        m.setName("A");
        m.setEmail("a@mail.com");
        m.setMembershipStatus("ACTIVE");

        when(repository.findAll()).thenReturn(List.of(m));

        List<MemberResponseDTO> list = service.getAllMembers();

        assertEquals(1, list.size());
        assertEquals("A", list.get(0).getName());
    }

    @Test
    void getAllMembers_failure() {
        when(repository.findAll()).thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.getAllMembers());

        assertEquals("db error", ex.getMessage());
    }

    @Test
    void getAllMembers_emptyList() {
        when(repository.findAll()).thenReturn(List.of());

        List<MemberResponseDTO> list = service.getAllMembers();

        assertNotNull(list);
        assertTrue(list.isEmpty());
    }

    @Test
    void getAllMembers_memberWithNullFields() {
        Member m = new Member();
        m.setId(22L);

        when(repository.findAll()).thenReturn(List.of(m));

        List<MemberResponseDTO> list = service.getAllMembers();

        assertEquals(1, list.size());
        assertEquals(22L, list.get(0).getId());
        assertNull(list.get(0).getName());
        assertNull(list.get(0).getEmail());
        assertNull(list.get(0).getMembershipStatus());
    }

    @Test
    void getMemberById_success() {
        Member m = new Member();
        m.setId(5L);
        m.setName("Sam");

        when(repository.findById(5L)).thenReturn(Optional.of(m));

        MemberResponseDTO response = service.getMemberById(5L);

        assertEquals(5L, response.getId());
    }

    @Test
    void getMemberById_notFound() {
        when(repository.findById(10L)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.getMemberById(10L));

        assertEquals("Member not found with id: 10", ex.getMessage());
    }

    @Test
    void getMemberById_nullId_notFound() {
        when(repository.findById(null)).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.getMemberById(null));

        assertEquals("Member not found with id: null", ex.getMessage());
    }

    @Test
    void getMemberById_repositoryThrowsRuntimeException() {
        when(repository.findById(15L)).thenThrow(new IllegalStateException("repo unavailable"));

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.getMemberById(15L));

        assertEquals("repo unavailable", ex.getMessage());
    }

    @Test
    void deleteMember_success() {
        service.deleteMember(1L);
        verify(repository).deleteById(1L);
    }

    @Test
    void deleteMember_failure() {
        doThrow(new RuntimeException("delete failed"))
                .when(repository).deleteById(1L);

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> service.deleteMember(1L));

        assertEquals("delete failed", ex.getMessage());
    }

    @Test
    void deleteMember_nullId() {
        service.deleteMember(null);
        verify(repository).deleteById(null);
    }
}
