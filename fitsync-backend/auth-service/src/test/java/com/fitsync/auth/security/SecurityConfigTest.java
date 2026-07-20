package com.fitsync.auth.security;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.mock;
import org.springframework.security.crypto.password.PasswordEncoder;

class SecurityConfigTest {

    @Test
    void passwordEncoderTest() {

        AuthTokenFilter authTokenFilter = mock(AuthTokenFilter.class);

        SecurityConfig config = new SecurityConfig(authTokenFilter);

        PasswordEncoder encoder = config.passwordEncoder();

        assertNotNull(encoder);

        String encoded = encoder.encode("password");

        assertTrue(encoder.matches("password", encoded));
    }
}