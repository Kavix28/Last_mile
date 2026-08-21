package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.DeliveryAttempt;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.RescheduleRequest;
import com.logistics.tracker.dto.order.RescheduleOrderRequest;

import java.util.List;

public interface FailedDeliveryService {
    DeliveryAttempt recordDeliveryFailure(Order order, Long agentId, String failureReason);
    RescheduleRequest processRescheduleRequest(Order order, RescheduleOrderRequest request);
    List<DeliveryAttempt> getDeliveryAttempts(Long orderId);
}
