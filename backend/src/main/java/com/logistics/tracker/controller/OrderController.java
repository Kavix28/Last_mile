package com.logistics.tracker.controller;

import com.logistics.tracker.domain.entity.*;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.PaymentStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.CustomerRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.dto.order.*;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.security.CustomUserPrincipal;
import com.logistics.tracker.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
@Tag(name = "Orders API", description = "Order creation, confirmation, lifecycle state transitions, tracking timelines, and rescheduling")
public class OrderController {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final DeliveryAgentRepository deliveryAgentRepository;
    private final ZoneResolverService zoneResolverService;
    private final PricingEngineService pricingEngineService;
    private final AssignmentEngineService assignmentEngineService;
    private final OrderStateMachineService orderStateMachineService;
    private final FailedDeliveryService failedDeliveryService;
    private final AuditLogService auditLogService;

    @PostMapping
    @Operation(summary = "Create shipment order draft (Status: CREATED)")
    public ResponseEntity<OrderResponse> createOrder(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestHeader(value = "X-Idempotency-Key", required = false) String idempotencyKey,
            @Valid @RequestBody CreateOrderRequest request
    ) {
        if (idempotencyKey != null && !idempotencyKey.trim().isEmpty()) {
            String trackingNum = "LMT-IDEM-" + Math.abs(idempotencyKey.trim().hashCode());
            java.util.Optional<Order> existingOrder = orderRepository.findByTrackingNumber(trackingNum);
            if (existingOrder.isPresent()) {
                return ResponseEntity.ok(mapToResponse(existingOrder.get()));
            }
        }
        Customer customer;
        if (principal != null && principal.getUser().getRole() == UserRole.CUSTOMER) {
            customer = customerRepository.findByUserId(principal.getUser().getId())
                    .orElseThrow(() -> new IllegalStateException("Customer profile not found"));
        } else {
            customer = customerRepository.findAll().stream().findFirst()
                    .orElseThrow(() -> new IllegalStateException("No default customer found"));
        }

        String pickupZone = zoneResolverService.getZoneCodeForPincode(request.getSenderPincode());
        String dropZone = zoneResolverService.getZoneCodeForPincode(request.getRecipientPincode());

        // Package calculations
        double volWeightVal = (request.getLengthCm() * request.getWidthCm() * request.getHeightCm()) / 5000.0;
        BigDecimal volumetricWeight = BigDecimal.valueOf(volWeightVal).setScale(2, RoundingMode.HALF_UP);
        BigDecimal chargeableWeight = request.getActualWeightKg().max(volumetricWeight);

        PackageItem packageItem = PackageItem.builder()
                .lengthCm(request.getLengthCm())
                .widthCm(request.getWidthCm())
                .heightCm(request.getHeightCm())
                .actualWeightKg(request.getActualWeightKg())
                .volumetricWeightKg(volumetricWeight)
                .chargeableWeightKg(chargeableWeight)
                .declaredValue(request.getDeclaredValue())
                .description(request.getDescription())
                .itemCategory(request.getItemCategory())
                .build();

        String trackingNum = (idempotencyKey != null && !idempotencyKey.trim().isEmpty())
                ? "LMT-IDEM-" + Math.abs(idempotencyKey.trim().hashCode())
                : "LMT-" + System.currentTimeMillis() % 100000000;

        Order order = Order.builder()
                .trackingNumber(trackingNum)
                .customer(customer)
                .senderName(request.getSenderName())
                .senderPhone(request.getSenderPhone())
                .senderAddress(request.getSenderAddress())
                .senderPincode(request.getSenderPincode())
                .pickupZoneCode(pickupZone)
                .recipientName(request.getRecipientName())
                .recipientPhone(request.getRecipientPhone())
                .recipientAddress(request.getRecipientAddress())
                .recipientPincode(request.getRecipientPincode())
                .dropZoneCode(dropZone)
                .isCod(request.isCod())
                .codAmount(request.isCod() ? request.getCodAmount() : BigDecimal.ZERO)
                .packageItem(packageItem)
                .status(OrderStatus.CREATED)
                .paymentStatus(request.isCod() ? PaymentStatus.COD_PENDING : PaymentStatus.PREPAID)
                .currentAttemptCount(0)
                .build();

        // Calculate and attach pricing snapshot
        PricingSnapshot snapshot = pricingEngineService.createSnapshotForOrder(order);
        order.setPricingSnapshot(snapshot);

        Order savedOrder = orderRepository.save(order);

        auditLogService.logAction(
                principal != null ? principal.getId() : 0L,
                principal != null ? principal.getUser().getRole() : UserRole.CUSTOMER,
                "ORDER_CREATE", "ORDER", "Created order " + savedOrder.getTrackingNumber(), null
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(mapToResponse(savedOrder));
    }

    @PostMapping("/{id}/confirm")
    @Operation(summary = "Confirm shipment order, lock pricing snapshot, and trigger agent assignment")
    public ResponseEntity<OrderResponse> confirmOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        verifyOrderAccess(order, principal);

        if (order.getStatus() != OrderStatus.CREATED) {
            throw new IllegalStateException("Order " + order.getTrackingNumber() + " is already confirmed or processed");
        }

        // Transition status CREATED -> CONFIRMED
        order = orderStateMachineService.transitionStatus(
                order, OrderStatus.CONFIRMED,
                principal != null ? principal.getId() : order.getCustomer().getUser().getId(),
                principal != null ? principal.getUser().getRole() : UserRole.CUSTOMER,
                "Order confirmed by customer", null
        );

        // Auto-assign candidate agent
        try {
            assignmentEngineService.autoAssignAgentToOrder(order);
            order = orderStateMachineService.transitionStatus(
                    order, OrderStatus.ASSIGNED,
                    principal != null ? principal.getId() : 0L,
                    UserRole.ADMIN, "Automatically assigned nearest candidate agent", null
            );
        } catch (Exception ex) {
            // Agent assignment deferred
        }

        return ResponseEntity.ok(mapToResponse(order));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get detailed order information by ID")
    public ResponseEntity<OrderResponse> getOrderById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        verifyOrderAccess(order, principal);

        return ResponseEntity.ok(mapToResponse(order));
    }

    @GetMapping("/tracking/{trackingNumber}")
    @Operation(summary = "Get order by tracking number")
    public ResponseEntity<OrderResponse> getOrderByTrackingNumber(@PathVariable String trackingNumber) {
        Order order = orderRepository.findByTrackingNumber(trackingNumber)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with tracking number: " + trackingNumber));
        return ResponseEntity.ok(mapToResponse(order));
    }

    @GetMapping("/{id}/timeline")
    @Operation(summary = "Get complete immutable tracking timeline for order")
    public ResponseEntity<List<TrackingTimelineResponse>> getOrderTimeline(@PathVariable Long id) {
        List<TrackingEvent> events = orderStateMachineService.getOrderTimeline(id);
        List<TrackingTimelineResponse> response = events.stream()
                .map(e -> TrackingTimelineResponse.builder()
                        .id(e.getId())
                        .orderId(e.getOrderId())
                        .previousStatus(e.getPreviousStatus())
                        .newStatus(e.getNewStatus())
                        .actorId(e.getActorId())
                        .actorRole(e.getActorRole())
                        .timestamp(e.getTimestamp())
                        .reason(e.getReason())
                        .metadata(e.getMetadata())
                        .build())
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/status")
    @Operation(summary = "Update order lifecycle status (PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, DELIVERED, FAILED)")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusUpdateRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        if (principal != null) {
            UserRole role = principal.getUser().getRole();
            if (role == UserRole.CUSTOMER) {
                throw new AccessDeniedException("Customers are not authorized to alter delivery status directly");
            }
            if (role == UserRole.DELIVERY_AGENT) {
                DeliveryAgent agent = deliveryAgentRepository.findByUserId(principal.getId()).orElse(null);
                if (agent == null || order.getAssignedAgent() == null || !order.getAssignedAgent().getId().equals(agent.getId())) {
                    throw new AccessDeniedException("Delivery agents can only update status for orders assigned to them");
                }
            }
        }

        Long actorId = principal != null ? principal.getId() : 0L;
        UserRole actorRole = principal != null ? principal.getUser().getRole() : UserRole.DELIVERY_AGENT;

        if (request.getNewStatus() == OrderStatus.FAILED) {
            failedDeliveryService.recordDeliveryFailure(order, actorId, request.getReason());
        } else {
            order = orderStateMachineService.transitionStatus(
                    order, request.getNewStatus(), actorId, actorRole, request.getReason(), request.getMetadata()
            );

            if (request.getNewStatus() == OrderStatus.DELIVERED && order.getAssignedAgent() != null) {
                DeliveryAgent agent = order.getAssignedAgent();
                agent.setCurrentWorkload(Math.max(0, agent.getCurrentWorkload() - 1));
                if (agent.getCurrentWorkload() == 0) {
                    agent.setStatus(AgentStatus.AVAILABLE);
                }
                deliveryAgentRepository.save(agent);
            }
        }

        return ResponseEntity.ok(mapToResponse(order));
    }

    @PostMapping("/{id}/auto-assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Trigger auto-assignment algorithm for order")
    public ResponseEntity<OrderResponse> autoAssignOrder(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        assignmentEngineService.autoAssignAgentToOrder(order);

        if (order.getStatus() == OrderStatus.CONFIRMED || order.getStatus() == OrderStatus.RESCHEDULED) {
            order = orderStateMachineService.transitionStatus(
                    order, OrderStatus.ASSIGNED, 0L, UserRole.ADMIN, "Auto-assigned by admin trigger", null
            );
        }

        return ResponseEntity.ok(mapToResponse(order));
    }

    @PostMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Manually assign specific delivery agent to order")
    public ResponseEntity<OrderResponse> manualAssignOrder(
            @PathVariable Long id,
            @RequestParam Long agentId,
            @RequestParam(required = false) String reason
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        assignmentEngineService.assignSpecificAgentToOrder(order, agentId, reason);

        if (order.getStatus() == OrderStatus.CONFIRMED || order.getStatus() == OrderStatus.RESCHEDULED) {
            order = orderStateMachineService.transitionStatus(
                    order, OrderStatus.ASSIGNED, 0L, UserRole.ADMIN, "Manually assigned agent ID: " + agentId, reason
            );
        }

        return ResponseEntity.ok(mapToResponse(order));
    }

    @PostMapping("/{id}/reschedule")
    @Operation(summary = "Reschedule a failed or rescheduled delivery attempt")
    public ResponseEntity<OrderResponse> rescheduleOrder(
            @PathVariable Long id,
            @Valid @RequestBody RescheduleOrderRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + id));

        verifyOrderAccess(order, principal);

        failedDeliveryService.processRescheduleRequest(order, request);

        Order updatedOrder = orderRepository.findById(id).orElse(order);
        return ResponseEntity.ok(mapToResponse(updatedOrder));
    }

    @GetMapping
    @Operation(summary = "List orders with optional status, customer, or agent filters")
    public ResponseEntity<List<OrderResponse>> getOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) Long agentId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        List<Order> orders;

        if (principal != null && principal.getUser().getRole() == UserRole.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(principal.getId()).orElse(null);
            orders = customer != null ? orderRepository.findByCustomerIdOrderByCreatedAtDesc(customer.getId()) : List.of();
        } else if (principal != null && principal.getUser().getRole() == UserRole.DELIVERY_AGENT) {
            DeliveryAgent agent = deliveryAgentRepository.findByUserId(principal.getId()).orElse(null);
            orders = agent != null ? orderRepository.findByAssignedAgentIdOrderByCreatedAtDesc(agent.getId()) : List.of();
        } else {
            if (status != null) {
                orders = orderRepository.findByStatusOrderByCreatedAtDesc(status);
            } else if (customerId != null) {
                orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
            } else if (agentId != null) {
                orders = orderRepository.findByAssignedAgentIdOrderByCreatedAtDesc(agentId);
            } else {
                orders = orderRepository.findAll().stream()
                        .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                        .collect(Collectors.toList());
            }
        }

        List<OrderResponse> responseList = orders.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }

    private void verifyOrderAccess(Order order, CustomUserPrincipal principal) {
        if (principal == null) return;
        UserRole role = principal.getUser().getRole();
        if (role == UserRole.ADMIN) return;

        if (role == UserRole.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(principal.getId()).orElse(null);
            if (customer == null || !order.getCustomer().getId().equals(customer.getId())) {
                throw new AccessDeniedException("Access denied: Order does not belong to the current customer");
            }
        } else if (role == UserRole.DELIVERY_AGENT) {
            DeliveryAgent agent = deliveryAgentRepository.findByUserId(principal.getId()).orElse(null);
            if (agent == null || order.getAssignedAgent() == null || !order.getAssignedAgent().getId().equals(agent.getId())) {
                throw new AccessDeniedException("Access denied: Order is not assigned to current delivery agent");
            }
        }
    }

    private OrderResponse mapToResponse(Order order) {
        PricingSnapshot ps = order.getPricingSnapshot();
        QuoteResponse quoteResp = null;

        if (ps != null) {
            quoteResp = QuoteResponse.builder()
                    .quoteId(ps.getQuoteId())
                    .pickupZone(ps.getPickupZoneCode())
                    .dropZone(ps.getDropZoneCode())
                    .movementType(ps.getMovementType())
                    .actualWeight(ps.getActualWeightKg())
                    .volumetricWeight(ps.getVolumetricWeightKg())
                    .chargeableWeight(ps.getChargeableWeightKg())
                    .rateCard(ps.getRateCardCode())
                    .baseCharge(ps.getBaseCharge())
                    .codSurcharge(ps.getCodSurcharge())
                    .totalCharge(ps.getTotalCharge())
                    .currency(ps.getCurrency())
                    .build();
        }

        return OrderResponse.builder()
                .id(order.getId())
                .trackingNumber(order.getTrackingNumber())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getUser().getFullName())
                .customerEmail(order.getCustomer().getUser().getEmail())
                .senderName(order.getSenderName())
                .senderPhone(order.getSenderPhone())
                .senderAddress(order.getSenderAddress())
                .senderPincode(order.getSenderPincode())
                .pickupZoneCode(order.getPickupZoneCode())
                .recipientName(order.getRecipientName())
                .recipientPhone(order.getRecipientPhone())
                .recipientAddress(order.getRecipientAddress())
                .recipientPincode(order.getRecipientPincode())
                .dropZoneCode(order.getDropZoneCode())
                .isCod(order.isCod())
                .codAmount(order.getCodAmount())
                .lengthCm(order.getPackageItem().getLengthCm())
                .widthCm(order.getPackageItem().getWidthCm())
                .heightCm(order.getPackageItem().getHeightCm())
                .actualWeightKg(order.getPackageItem().getActualWeightKg())
                .volumetricWeightKg(order.getPackageItem().getVolumetricWeightKg())
                .chargeableWeightKg(order.getPackageItem().getChargeableWeightKg())
                .totalCharge(ps != null ? ps.getTotalCharge() : BigDecimal.ZERO)
                .currency(ps != null ? ps.getCurrency() : "USD")
                .pricingSnapshot(quoteResp)
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .assignedAgentId(order.getAssignedAgent() != null ? order.getAssignedAgent().getId() : null)
                .assignedAgentName(order.getAssignedAgent() != null ? order.getAssignedAgent().getUser().getFullName() : null)
                .assignedAgentPhone(order.getAssignedAgent() != null ? order.getAssignedAgent().getUser().getPhone() : null)
                .currentAttemptCount(order.getCurrentAttemptCount())
                .createdAt(order.getCreatedAt())
                .updatedAt(order.getUpdatedAt())
                .build();
    }
}
