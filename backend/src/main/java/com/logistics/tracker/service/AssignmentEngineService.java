package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.Assignment;
import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.Order;

import java.util.Optional;

public interface AssignmentEngineService {
    Optional<DeliveryAgent> findBestAgentForOrder(Order order);
    Assignment autoAssignAgentToOrder(Order order);
    Assignment assignSpecificAgentToOrder(Order order, Long agentId, String reason);
}
