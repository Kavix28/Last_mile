package com.logistics.tracker.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class DashboardAnalyticsResponse {
    private long totalOrders;
    private long activeOrders;
    private long deliveredOrders;
    private long failedOrders;
    private long totalCustomers;
    private long activeAgents;
    private BigDecimal totalRevenue;
    private double deliverySuccessRatePercent;
    private double avgDeliveryTimeHours;
    private Map<String, Long> ordersByStatus;
}
