package com.fitsync.booking.client;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class ClientInterfaceTest {

    @Test
    void testInterfacesExist() {

        assertNotNull(MemberClient.class);
        assertNotNull(EquipmentClient.class);
    }
}