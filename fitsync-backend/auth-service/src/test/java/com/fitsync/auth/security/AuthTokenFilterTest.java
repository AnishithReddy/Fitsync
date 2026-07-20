package com.fitsync.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;

import java.util.Collections;

import static org.mockito.Mockito.*;

class AuthTokenFilterTest {

    @Test
    void doFilterInternal_shouldWork() throws Exception {

        JwtTokenProvider provider = mock(JwtTokenProvider.class);
        UserDetailsService service = mock(UserDetailsService.class);

        AuthTokenFilter filter =
                new AuthTokenFilter(provider, service);

        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization"))
                .thenReturn("Bearer token");

        when(provider.validateToken("token"))
                .thenReturn(true);

        when(provider.getUsernameFromToken("token"))
                .thenReturn("alex");

        UserDetails user =
                new User(
                        "alex",
                        "pass",
                        Collections.emptyList()
                );

        when(service.loadUserByUsername("alex"))
                .thenReturn(user);

        filter.doFilterInternal(request, response, chain);

        verify(chain, times(1))
                .doFilter(request, response);
    }
}