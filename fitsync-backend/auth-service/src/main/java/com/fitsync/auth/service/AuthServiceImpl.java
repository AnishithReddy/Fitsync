package com.fitsync.auth.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.fitsync.auth.dto.AuthResponseDTO;
import com.fitsync.auth.dto.UserLoginDTO;
import com.fitsync.auth.dto.UserRegisterDTO;
import com.fitsync.auth.entity.Role;
import com.fitsync.auth.entity.User;
import com.fitsync.auth.repository.UserRepository;
import com.fitsync.auth.security.JwtTokenProvider;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthServiceImpl(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider jwtTokenProvider
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    public AuthResponseDTO register(UserRegisterDTO dto) {

        if (repository.findByUsername(dto.getUsername()).isPresent()) {
            throw new RuntimeException("Username already exists");
        }

        if (!dto.getPassword().equals(dto.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        User user = new User();

        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setRole(Role.MEMBER);
        user.setEnabled(true);

        User saved = repository.save(user);

        String token = jwtTokenProvider.generateToken(
                saved.getId(),
                saved.getUsername(),
                saved.getRole().name()
        );

        return new AuthResponseDTO(
                saved.getId(),
                saved.getUsername(),
                saved.getEmail(),
                saved.getRole().name(),
                token,
                "Bearer",
                "Registered Successfully"
        );
    }

    @Override
    public AuthResponseDTO login(UserLoginDTO dto) {

        User user = repository.findByUsername(dto.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtTokenProvider.generateToken(
                user.getId(),
                user.getUsername(),
                user.getRole().name()
        );

        return new AuthResponseDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getRole().name(),
                token,
                "Bearer",
                "Login Successful"
        );
    }
}