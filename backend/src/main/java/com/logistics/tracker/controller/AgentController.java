package com.logistics.tracker.controller;

import com.logistics.tracker.domain.entity.AgentLocation;
import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.AgentLocationRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.dto.agent.AgentAvailabilityRequest;
import com.logistics.tracker.dto.agent.AgentLocationRequest;
import com.logistics.tracker.dto.agent.AgentResponse;
import com.logistics.tracker.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/agents")
@RequiredArgsConstructor
@Tag(name = "Agent Management & Geolocation API", description = "Agent availability status toggles, real-time location telemetry, and active delivery assignments")
public class AgentController {

    private final DeliveryAgentRepository agentRepository;
    private final AgentLocationRepository agentLocationRepository;
    private final OrderRepository orderRepository;

    @PostMapping("/{id}/availability")
    @Operation(summary = "Update agent availability status (AVAILABLE, UNAVAILABLE)")
    public ResponseEntity<AgentResponse> updateAvailability(
            @PathVariable Long id,
            @Valid @RequestBody AgentAvailabilityRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        DeliveryAgent agent = agentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agent not found with ID: " + id));

        verifyAgentAccess(agent, principal);

        agent.setStatus(request.getStatus());
        DeliveryAgent savedAgent = agentRepository.save(agent);
        return ResponseEntity.ok(mapToResponse(savedAgent));
    }

    @PostMapping("/{id}/location")
    @Operation(summary = "Post real-time agent GPS location coordinates")
    public ResponseEntity<AgentResponse> updateLocation(
            @PathVariable Long id,
            @Valid @RequestBody AgentLocationRequest request,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        DeliveryAgent agent = agentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agent not found with ID: " + id));

        verifyAgentAccess(agent, principal);

        agent.setCurrentLatitude(request.getLatitude());
        agent.setCurrentLongitude(request.getLongitude());
        agent.setLastLocationUpdate(LocalDateTime.now());
        DeliveryAgent savedAgent = agentRepository.save(agent);

        AgentLocation locationRecord = AgentLocation.builder()
                .agentId(agent.getId())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .speed(request.getSpeed())
                .heading(request.getHeading())
                .timestamp(LocalDateTime.now())
                .build();

        agentLocationRepository.save(locationRecord);

        return ResponseEntity.ok(mapToResponse(savedAgent));
    }

    @GetMapping
    @Operation(summary = "List all delivery agents")
    public ResponseEntity<List<AgentResponse>> getAllAgents() {
        List<DeliveryAgent> agents = agentRepository.findAll();
        List<AgentResponse> response = agents.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get delivery agent by ID")
    public ResponseEntity<AgentResponse> getAgentById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        DeliveryAgent agent = agentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agent not found with ID: " + id));

        verifyAgentAccess(agent, principal);

        return ResponseEntity.ok(mapToResponse(agent));
    }

    @GetMapping("/{id}/deliveries")
    @Operation(summary = "Get list of assigned delivery orders for agent")
    public ResponseEntity<List<Order>> getAgentDeliveries(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        DeliveryAgent agent = agentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Agent not found with ID: " + id));

        verifyAgentAccess(agent, principal);

        List<Order> orders = orderRepository.findByAssignedAgentIdOrderByCreatedAtDesc(id);
        return ResponseEntity.ok(orders);
    }

    private void verifyAgentAccess(DeliveryAgent agent, CustomUserPrincipal principal) {
        if (principal == null) return;
        if (principal.getUser().getRole() == UserRole.ADMIN) return;

        if (!agent.getUser().getId().equals(principal.getId())) {
            throw new AccessDeniedException("Access denied: You are not authorized to access or modify another delivery agent's data");
        }
    }

    private AgentResponse mapToResponse(DeliveryAgent agent) {
        return AgentResponse.builder()
                .id(agent.getId())
                .userId(agent.getUser().getId())
                .fullName(agent.getUser().getFullName())
                .email(agent.getUser().getEmail())
                .phone(agent.getUser().getPhone())
                .vehicleType(agent.getVehicleType())
                .active(agent.isActive())
                .status(agent.getStatus())
                .maxCapacity(agent.getMaxCapacity())
                .currentWorkload(agent.getCurrentWorkload())
                .homeZoneCode(agent.getHomeZoneCode())
                .currentLatitude(agent.getCurrentLatitude())
                .currentLongitude(agent.getCurrentLongitude())
                .lastLocationUpdate(agent.getLastLocationUpdate())
                .build();
    }
}
