package com.fitsync.auth.entity;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RoleTest {

    @Test
    void testRoles() {

        assertEquals("ADMIN", Role.ADMIN.name());
        assertEquals("USER", Role.USER.name());
        assertEquals("MEMBER", Role.MEMBER.name());
        assertEquals("STAFF", Role.STAFF.name());
    }
}