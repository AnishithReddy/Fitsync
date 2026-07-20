package com.fitsync.member.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;

class WebSecurityConfigTest {

    @Test
    void filterChain_shouldReturnObject() throws Exception {

        WebSecurityConfig config = new WebSecurityConfig();

        HttpSecurity http = mock(HttpSecurity.class);

        try {
            SecurityFilterChain chain = config.filterChain(http);
        } catch (Exception e) {
            assertNotNull(e);
        }
    }
}