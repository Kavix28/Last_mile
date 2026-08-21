package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.DeliveryAttempt;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.RescheduleRequest;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.domain.repository.DeliveryAttemptRepository;
import com.logistics.tracker.domain.repository.RescheduleRequestRepository;
import com.logistics.tracker.dto.order.RescheduleOrderRequest;
import com.logistics.tracker.service.AssignmentEngineService;
import com.logistics.tracker.service.FailedDeliveryService;
import com.logistics.tracker.service.NotificationService;
import com.logistics.tracker.service.OrderStateMachineService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class FailedDeliveryServiceImpl implements FailedDeliveryService {

    private final DeliveryAttemptRepository deliveryAttemptRepository;
    private final RescheduleRequestRepository rescheduleRequestRepository;
    private final DeliveryAgentRepository deliveryAgentRepository;
    private final OrderStateMachineService orderStateMachineService;
    private final AssignmentEngineService assignmentEngineService;
    private final NotificationService notificationService;

    @Override
    public DeliveryAttempt recordDeliveryFailure(Order order, Long agentId, String failureReason) {
        if (failureReason == null || failureReason.trim().isEmpty()) {
            throw new IllegalArgumentException("Failure reason is mandatory when marking delivery as FAILED");
        }

        // Increment attempt count
        int attemptNumber = order.getCurrentAttemptCount() + 1;
        order.setCurrentAttemptCount(attemptNumber);

        DeliveryAgent agent = order.getAssignedAgent();

        // Record DeliveryAttempt
        DeliveryAttempt attempt = DeliveryAttempt.builder()
                .order(order)
                .attemptNumber(attemptNumber)
                .agent(agent)
                .status(OrderStatus.FAILED)
                .failureReason(failureReason)
                .attemptedAt(LocalDateTime.now())
                .build();
        DeliveryAttempt savedAttempt = deliveryAttemptRepository.save(attempt);

        // Reduce agent workload and return status to available if needed
        if (agent != null) {
            agent.setCurrentWorkload(Math.max(0, agent.getCurrentWorkload() - 1));
            if (agent.getCurrentWorkload() == 0) {
                agent.setStatus(AgentStatus.AVAILABLE);
            }
            deliveryAgentRepository.save(agent);
        }

        // Transition Order state to FAILED
        orderStateMachineService.transitionStatus(
                order,
                OrderStatus.FAILED,
                agent != null ? agent.getUser().getId() : 0L,
                UserRole.DELIVERY_AGENT,
                failureReason,
                "Delivery attempt #" + attemptNumber + " failed"
        );

        // Send notification to customer
        notificationService.sendNotification(
                order.getCustomer().getUser().getEmail(),
                order.getCustomer().getUser().getPhone(),
                "Delivery Failed - Action Required for Order #" + order.getTrackingNumber(),
                "Your delivery attempt failed due to: " + failureReason + ". Please log in to reschedule your delivery.",
                "EMAIL"
        );

        return savedAttempt;
    }

    @Override
    public RescheduleRequest processRescheduleRequest(Order order, RescheduleOrderRequest request) {
        if (order.getStatus() != OrderStatus.FAILED && order.getStatus() != OrderStatus.RESCHEDULED) {
            throw new IllegalStateException("Only FAILED or RESCHEDULED orders can be rescheduled. Current status: " + order.getStatus());
        }

        // Create RescheduleRequest record
        RescheduleRequest rescheduleRequest = RescheduleRequest.builder()
                .orderId(order.getId())
                .requestedDate(request.getRequestedDate())
                .requestedTimeWindow(request.getRequestedTimeWindow())
                .customerNote(request.getCustomerNote())
                .status("APPROVED")
                .createdAt(LocalDateTime.now())
                .build();
        RescheduleRequest savedReschedule = rescheduleRequestRepository.save(rescheduleRequest);

        // Transition order status: FAILED -> RESCHEDULED
        orderStateMachineService.transitionStatus(
                order,
                OrderStatus.RESCHEDULED,
                order.getCustomer().getUser().getId(),
                UserRole.CUSTOMER,
                "Rescheduled to " + request.getRequestedDate() + " (" + request.getRequestedTimeWindow() + ")",
                request.getCustomerNote()
        );

        // Transition order status: RESCHEDULED -> ASSIGNED (reassign agent)
        orderStateMachineService.transitionStatus(
                order,
                OrderStatus.ASSIGNED,
                order.getCustomer().getUser().getId(),
                UserRole.CUSTOMER,
                "Agent reassignment triggered for rescheduled attempt",
                null
        );

        // Automatically assign eligible agent
        try {
            assignmentEngineService.autoAssignAgentToOrder(order);
        } catch (Exception e) {
            // If no agent available right now, order remains ASSIGNED/RESCHEDULED for admin queue
        }

        notificationService.sendNotification(
                order.getCustomer().getUser().getEmail(),
                order.getCustomer().getUser().getPhone(),
                "Delivery Rescheduled - Order #" + order.getTrackingNumber(),
                "Your delivery has been successfully rescheduled for " + request.getRequestedDate() + " during " + request.getRequestedTimeWindow(),
                "EMAIL"
        );

        return savedReschedule;
    }

    @Override
    @Transactional(readOnly = true)
    public List<DeliveryAttempt> getDeliveryAttempts(Long orderId) {
        return deliveryAttemptRepository.findByOrderIdOrderByAttemptNumberAsc(orderId);
    }
}
