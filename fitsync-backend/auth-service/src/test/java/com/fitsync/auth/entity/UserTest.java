package com.fitsync.auth.entity;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class UserTest {

    @Test
    void testUserEntity() {

        User user = new User();

        user.setId(1L);
        user.setUsername("alex");
        user.setEmail("alex@gmail.com");
        user.setPassword("pass");
        user.setRole(Role.USER);
        user.setEnabled(true);

        LocalDateTime now = LocalDateTime.now();

        user.setCreatedAt(now);
        user.setUpdatedAt(now);

        assertEquals(1L, user.getId());
        assertEquals("alex", user.getUsername());
        assertEquals("alex@gmail.com", user.getEmail());
        assertEquals("pass", user.getPassword());
        assertEquals(Role.USER, user.getRole());
        assertTrue(user.getEnabled());
        assertEquals(now, user.getCreatedAt());
        assertEquals(now, user.getUpdatedAt());
    }

    @Test
    void testConstructor() {

        User user = new User(
                "alex",
                "alex@gmail.com",
                "pass",
                Role.ADMIN
        );

        assertEquals("alex", user.getUsername());
        assertEquals("alex@gmail.com", user.getEmail());
        assertEquals("pass", user.getPassword());
        assertEquals(Role.ADMIN, user.getRole());
        assertTrue(user.getEnabled());
    }

    @Test
    void testPrePersistAndPreUpdate() {

        User user = new User();

        user.onCreate();

        assertNotNull(user.getCreatedAt());
        assertNotNull(user.getUpdatedAt());

        LocalDateTime oldTime = user.getUpdatedAt();

        user.onUpdate();

        assertNotNull(user.getUpdatedAt());
        assertTrue(
                user.getUpdatedAt().isEqual(oldTime)
                        || user.getUpdatedAt().isAfter(oldTime)
        );
    }
}