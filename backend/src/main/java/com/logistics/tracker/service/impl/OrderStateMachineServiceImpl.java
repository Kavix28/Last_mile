package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.TrackingEvent;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.PaymentStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.domain.repository.TrackingEventRepository;
import com.logistics.tracker.service.OrderStateMachineService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderStateMachineServiceImpl implements OrderStateMachineService {

    private final OrderRepository orderRepository;
    private final TrackingEventRepository trackingEventRepository;

    private static final Map<OrderStatus, Set<OrderStatus>> VALID_TRANSITIONS = new EnumMap<>(OrderStatus.class);

    static {
        VALID_TRANSITIONS.put(OrderStatus.CREATED, Set.of(OrderStatus.CONFIRMED));
        VALID_TRANSITIONS.put(OrderStatus.CONFIRMED, Set.of(OrderStatus.ASSIGNED));
        VALID_TRANSITIONS.put(OrderStatus.ASSIGNED, Set.of(OrderStatus.PICKED_UP, OrderStatus.CONFIRMED));
        VALID_TRANSITIONS.put(OrderStatus.PICKED_UP, Set.of(OrderStatus.IN_TRANSIT));
        VALID_TRANSITIONS.put(OrderStatus.IN_TRANSIT, Set.of(OrderStatus.OUT_FOR_DELIVERY));
        VALID_TRANSITIONS.put(OrderStatus.OUT_FOR_DELIVERY, Set.of(OrderStatus.DELIVERED, OrderStatus.FAILED));
        VALID_TRANSITIONS.put(OrderStatus.FAILED, Set.of(OrderStatus.RESCHEDULED));
        VALID_TRANSITIONS.put(OrderStatus.RESCHEDULED, Set.of(OrderStatus.ASSIGNED, OrderStatus.CONFIRMED));
        VALID_TRANSITIONS.put(OrderStatus.DELIVERED, Collections.emptySet()); // Terminal state
    }

    @Override
    public boolean isValidTransition(OrderStatus currentStatus, OrderStatus newStatus) {
        if (currentStatus == null || newStatus == null) return false;
        if (currentStatus == newStatus) return false; // Repeated transition not allowed
        Set<OrderStatus> allowedNextStates = VALID_TRANSITIONS.getOrDefault(currentStatus, Collections.emptySet());
        return allowedNextStates.contains(newStatus);
    }

    @Override
    public Order transitionStatus(Order order, OrderStatus newStatus, Long actorId, UserRole actorRole, String reason, String metadata) {
        OrderStatus previousStatus = order.getStatus();

        if (!isValidTransition(previousStatus, newStatus)) {
            throw new IllegalArgumentException(String.format(
                    "Invalid order status transition from %s to %s for order %s",
                    previousStatus, newStatus, order.getTrackingNumber()
            ));
        }

        // Perform status transition
        order.setStatus(newStatus);

        // Update payment status if delivered and COD
        if (newStatus == OrderStatus.DELIVERED && order.isCod()) {
            order.setPaymentStatus(PaymentStatus.COD_COLLECTED);
        }

        Order savedOrder = orderRepository.save(order);

        // Create IMMUTABLE TrackingEvent
        TrackingEvent trackingEvent = TrackingEvent.builder()
                .orderId(order.getId())
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .actorId(actorId != null ? actorId : 0L)
                .actorRole(actorRole != null ? actorRole : UserRole.ADMIN)
                .timestamp(LocalDateTime.now())
                .reason(reason)
                .metadata(metadata)
                .build();

        trackingEventRepository.save(trackingEvent);

        return savedOrder;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TrackingEvent> getOrderTimeline(Long orderId) {
        return trackingEventRepository.findByOrderIdOrderByTimestampAsc(orderId);
    }
}
