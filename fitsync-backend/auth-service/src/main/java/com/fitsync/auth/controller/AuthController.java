package com.fitsync.auth.controller;

import com.fitsync.auth.dto.AuthResponseDTO;
import com.fitsync.auth.dto.HealthResponseDTO;
import com.fitsync.auth.dto.UserLoginDTO;
import com.fitsync.auth.dto.UserRegisterDTO;
import com.fitsync.auth.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping({"/auth", "/api/auth"})
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private AuthService authService;

    @PostMapping({"/register", "/signup"})
    public ResponseEntity<AuthResponseDTO> register(
            @RequestBody UserRegisterDTO registerDTO) {
        logger.info("Received registration request for username: {}", registerDTO.getUsername());
        AuthResponseDTO response = authService.register(registerDTO);
        logger.debug("Registration successful for userId: {}", response.getUserId());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping({"/login", "/signin"})
    public ResponseEntity<AuthResponseDTO> login(
            @RequestBody UserLoginDTO loginDTO) {
        logger.info("Received login request for username: {}", loginDTO.getUsername());
        AuthResponseDTO response = authService.login(loginDTO);
        logger.debug("Login successful for userId: {}", response.getUserId());
        return new ResponseEntity<>(response, HttpStatus.OK);
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponseDTO> health() {
        logger.info("Health check requested");
        HealthResponseDTO response = new HealthResponseDTO("UP", "auth-service");
        return new ResponseEntity<>(response, HttpStatus.OK);
    }
    
}
