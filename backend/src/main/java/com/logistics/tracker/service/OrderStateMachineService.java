package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.TrackingEvent;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.UserRole;

import java.util.List;

public interface OrderStateMachineService {
    boolean isValidTransition(OrderStatus currentStatus, OrderStatus newStatus);
    Order transitionStatus(Order order, OrderStatus newStatus, Long actorId, UserRole actorRole, String reason, String metadata);
    List<TrackingEvent> getOrderTimeline(Long orderId);
}
