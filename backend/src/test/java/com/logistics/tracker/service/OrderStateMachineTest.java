package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.TrackingEvent;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.domain.repository.TrackingEventRepository;
import com.logistics.tracker.service.impl.OrderStateMachineServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderStateMachineTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private TrackingEventRepository trackingEventRepository;

    @InjectMocks
    private OrderStateMachineServiceImpl stateMachine;

    private Order sampleOrder;

    @BeforeEach
    void setUp() {
        sampleOrder = Order.builder()
                .id(100L)
                .trackingNumber("LMT-TEST-001")
                .status(OrderStatus.CREATED)
                .isCod(false)
                .build();
    }

    @Test
    @DisplayName("Valid transition CREATED -> CONFIRMED succeeds and records TrackingEvent")
    void testValidTransition() {
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order updated = stateMachine.transitionStatus(sampleOrder, OrderStatus.CONFIRMED, 1L, UserRole.CUSTOMER, "Confirmed order", null);

        assertEquals(OrderStatus.CONFIRMED, updated.getStatus());
        verify(trackingEventRepository, times(1)).save(any(TrackingEvent.class));
    }

    @Test
    @DisplayName("Invalid transition CREATED -> DELIVERED throws IllegalArgumentException")
    void testInvalidTransitionThrows() {
        assertThrows(IllegalArgumentException.class, () ->
                stateMachine.transitionStatus(sampleOrder, OrderStatus.DELIVERED, 1L, UserRole.CUSTOMER, "Direct delivery", null)
        );
        verify(trackingEventRepository, never()).save(any(TrackingEvent.class));
    }

    @Test
    @DisplayName("Repeated status update CREATED -> CREATED throws Exception")
    void testRepeatedStatusUpdateThrows() {
        assertThrows(IllegalArgumentException.class, () ->
                stateMachine.transitionStatus(sampleOrder, OrderStatus.CREATED, 1L, UserRole.CUSTOMER, "Same status", null)
        );
    }
}
