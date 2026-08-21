package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.User;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.service.impl.AssignmentEngineServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class AssignmentEngineTest {

    @Test
    @DisplayName("Haversine distance calculation produces accurate geographical distance in km")
    void testHaversineDistance() {
        // Distance between Connaught Place Delhi (28.6304, 77.2177) and Hauz Khas Delhi (28.5494, 77.2001)
        double distance = AssignmentEngineServiceImpl.haversineDistance(28.6304, 77.2177, 28.5494, 77.2001);
        // Approx 9.1 km
        assertEquals(9.1, distance, 0.5);
    }
}
