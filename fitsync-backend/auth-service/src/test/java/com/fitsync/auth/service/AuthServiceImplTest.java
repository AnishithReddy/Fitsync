package com.fitsync.auth.service;

import com.fitsync.auth.dto.AuthResponseDTO;
import com.fitsync.auth.dto.UserLoginDTO;
import com.fitsync.auth.dto.UserRegisterDTO;
import com.fitsync.auth.entity.Role;
import com.fitsync.auth.entity.User;
import com.fitsync.auth.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository repository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private AuthServiceImpl service;

    @Test
    void register_shouldReturnResponse_whenRegistrationSucceeds() {
        UserRegisterDTO request = new UserRegisterDTO();
        request.setUsername("alex");
        request.setEmail("alex@example.com");
        request.setPassword("plain");
        request.setConfirmPassword("plain");

        when(repository.findByUsername("alex")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("plain")).thenReturn("encoded");

        User saved = new User();
        saved.setId(1L);
        saved.setUsername("alex");
        saved.setEmail("alex@example.com");
        saved.setPassword("encoded");
        saved.setRole(Role.USER);
        when(repository.save(any(User.class))).thenReturn(saved);

        AuthResponseDTO response = service.register(request);

        assertEquals(1L, response.getUserId());
        assertEquals("alex", response.getUsername());
        assertEquals("alex@example.com", response.getEmail());
        assertEquals("USER", response.getRole());
        assertEquals("Registered Successfully", response.getMessage());
    }

    @Test
    void register_shouldThrow_whenUsernameAlreadyExists() {
        UserRegisterDTO request = new UserRegisterDTO();
        request.setUsername("alex");
        request.setEmail("alex@example.com");
        request.setPassword("plain");
        request.setConfirmPassword("plain");

        when(repository.findByUsername("alex")).thenReturn(Optional.of(new User()));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.register(request));
        assertEquals("Username already exists", ex.getMessage());
    }

    @Test
    void register_shouldThrow_whenRepositorySaveFails() {
        UserRegisterDTO request = new UserRegisterDTO();
        request.setUsername("alex");
        request.setEmail("alex@example.com");
        request.setPassword("plain");
        request.setConfirmPassword("plain");

        when(repository.findByUsername("alex")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("plain")).thenReturn("encoded");
        when(repository.save(any(User.class))).thenThrow(new RuntimeException("db error"));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.register(request));
        assertEquals("db error", ex.getMessage());
    }

    @Test
    void login_shouldReturnResponse_whenCredentialsAreValid() {
        UserLoginDTO request = new UserLoginDTO();
        request.setUsername("alex");
        request.setPassword("plain");

        User user = new User();
        user.setId(2L);
        user.setUsername("alex");
        user.setEmail("alex@example.com");
        user.setPassword("encoded");
        user.setRole(Role.USER);
        when(repository.findByUsername("alex")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("plain", "encoded")).thenReturn(true);

        AuthResponseDTO response = service.login(request);

        assertEquals(2L, response.getUserId());
        assertEquals("alex", response.getUsername());
        assertEquals("alex@example.com", response.getEmail());
        assertEquals("USER", response.getRole());
        assertEquals("Login Successful", response.getMessage());
    }

    @Test
    void login_shouldThrow_whenUserNotFound() {
        UserLoginDTO request = new UserLoginDTO();
        request.setUsername("alex");
        request.setPassword("plain");

        when(repository.findByUsername("alex")).thenReturn(Optional.empty());

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.login(request));
        assertEquals("User not found", ex.getMessage());
    }

    @Test
    void login_shouldThrow_whenPasswordIsInvalid() {
        UserLoginDTO request = new UserLoginDTO();
        request.setUsername("alex");
        request.setPassword("wrong");

        User user = new User();
        user.setId(2L);
        user.setUsername("alex");
        user.setEmail("alex@example.com");
        user.setPassword("encoded");
        user.setRole(Role.USER);
        when(repository.findByUsername("alex")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded")).thenReturn(false);

        RuntimeException ex = assertThrows(RuntimeException.class, () -> service.login(request));
        assertEquals("Invalid password", ex.getMessage());
    }
}
