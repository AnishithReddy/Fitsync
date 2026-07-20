package com.fitsync.auth.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider provider;

    @BeforeEach
    void setUp() {

        provider = new JwtTokenProvider();

        ReflectionTestUtils.setField(
                provider,
                "jwtSecret",
                "fitsyncsupersecurejwtsecretkeyforhs512algorithm2026projectsecuritykeywithminimum512bitsrequired"
        );

        ReflectionTestUtils.setField(
                provider,
                "jwtExpirationInMs",
                86400000L
        );
    }

    @Test
    void generateToken_shouldWork() {

        String token =
                provider.generateToken(
                        1L,
                        "alex",
                        "USER"
                );

        assertNotNull(token);
    }

    @Test
    void validateToken_shouldReturnTrue() {

        String token =
                provider.generateToken(
                        1L,
                        "alex",
                        "USER"
                );

        assertTrue(provider.validateToken(token));
    }

    @Test
    void getUsername_shouldReturnCorrectValue() {

        String token =
                provider.generateToken(
                        1L,
                        "alex",
                        "USER"
                );

        assertEquals(
                "alex",
                provider.getUsernameFromToken(token)
        );
    }

    @Test
    void getRole_shouldReturnCorrectValue() {

        String token =
                provider.generateToken(
                        1L,
                        "alex",
                        "USER"
                );

        assertEquals(
                "USER",
                provider.getRoleFromToken(token)
        );
    }

    @Test
    void getUserId_shouldReturnCorrectValue() {

        String token =
                provider.generateToken(
                        1L,
                        "alex",
                        "USER"
                );

        assertEquals(
                1L,
                provider.getUserIdFromToken(token)
        );
    }
    
    @Test
    void invalidToken_shouldReturnFalse() {

        assertFalse(provider.validateToken("invalid.token.value"));
    }
}