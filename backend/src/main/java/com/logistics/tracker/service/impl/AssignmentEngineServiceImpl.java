package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.Assignment;
import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.ZoneArea;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.AssignmentStatus;
import com.logistics.tracker.domain.repository.AssignmentRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.service.AssignmentEngineService;
import com.logistics.tracker.service.ZoneResolverService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class AssignmentEngineServiceImpl implements AssignmentEngineService {

    private final DeliveryAgentRepository agentRepository;
    private final AssignmentRepository assignmentRepository;
    private final ZoneResolverService zoneResolverService;

    @Override
    public Optional<DeliveryAgent> findBestAgentForOrder(Order order) {
        // 1. Fetch active, available agents below workload capacity
        List<DeliveryAgent> eligibleAgents = agentRepository.findEligibleAgents(AgentStatus.AVAILABLE);

        if (eligibleAgents.isEmpty()) {
            return Optional.empty();
        }

        // 2. Obtain pickup zone & coordinates if available
        Optional<ZoneArea> pickupArea = zoneResolverService.resolvePincode(order.getSenderPincode());
        Double pickupLat = pickupArea.map(ZoneArea::getLatitude).orElse(null);
        Double pickupLon = pickupArea.map(ZoneArea::getLongitude).orElse(null);
        String pickupZoneCode = order.getPickupZoneCode();

        // 3. Rank candidates based on zone compatibility, Haversine distance, and current workload
        return eligibleAgents.stream()
                .min(Comparator.comparingDouble(agent -> calculateAgentPenalty(agent, pickupZoneCode, pickupLat, pickupLon)));
    }

    @Override
    public Assignment autoAssignAgentToOrder(Order order) {
        DeliveryAgent bestAgent = findBestAgentForOrder(order)
                .orElseThrow(() -> new IllegalStateException("No available delivery agents found for order " + order.getTrackingNumber()));

        return createAssignment(order, bestAgent, "Auto-assigned by AssignmentEngine based on distance and workload suitability");
    }

    @Override
    public Assignment assignSpecificAgentToOrder(Order order, Long agentId, String reason) {
        DeliveryAgent agent = agentRepository.findById(agentId)
                .orElseThrow(() -> new IllegalArgumentException("Agent not found with ID: " + agentId));

        if (!agent.isActive()) {
            throw new IllegalStateException("Agent " + agent.getUser().getFullName() + " is inactive");
        }

        return createAssignment(order, agent, reason != null ? reason : "Manually assigned by administrator");
    }

    private Assignment createAssignment(Order order, DeliveryAgent agent, String reason) {
        // Calculate distance if coordinates exist
        Double distanceKm = null;
        Optional<ZoneArea> pickupArea = zoneResolverService.resolvePincode(order.getSenderPincode());
        if (pickupArea.isPresent() && pickupArea.get().getLatitude() != null && agent.getCurrentLatitude() != null) {
            distanceKm = haversineDistance(
                    agent.getCurrentLatitude(), agent.getCurrentLongitude(),
                    pickupArea.get().getLatitude(), pickupArea.get().getLongitude()
            );
        }

        // Link order to agent & update agent workload
        order.setAssignedAgent(agent);
        agent.setCurrentWorkload(agent.getCurrentWorkload() + 1);
        agent.setStatus(AgentStatus.ON_DELIVERY);
        agentRepository.save(agent);

        Assignment assignment = Assignment.builder()
                .order(order)
                .agent(agent)
                .status(AssignmentStatus.ACCEPTED)
                .assignedAt(LocalDateTime.now())
                .distanceKm(distanceKm)
                .reason(reason)
                .build();

        return assignmentRepository.save(assignment);
    }

    private double calculateAgentPenalty(DeliveryAgent agent, String pickupZoneCode, Double pickupLat, Double pickupLon) {
        double score = 0.0;

        // Zone penalty: preferred if agent's home zone matches pickup zone
        if (agent.getHomeZoneCode() != null && !agent.getHomeZoneCode().equalsIgnoreCase(pickupZoneCode)) {
            score += 50.0;
        }

        // Distance penalty: Haversine distance in km (if coordinates exist)
        if (pickupLat != null && pickupLon != null && agent.getCurrentLatitude() != null && agent.getCurrentLongitude() != null) {
            double distanceKm = haversineDistance(agent.getCurrentLatitude(), agent.getCurrentLongitude(), pickupLat, pickupLon);
            score += distanceKm * 10.0;
        }

        // Workload penalty: higher workload adds penalty
        score += agent.getCurrentWorkload() * 15.0;

        return score;
    }

    public static double haversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Earth radius in km
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }
}
