package com.logistics.tracker.dto.order;

import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.PaymentStatus;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderResponse {
    private Long id;
    private String trackingNumber;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    
    private String senderName;
    private String senderPhone;
    private String senderAddress;
    private String senderPincode;
    private String pickupZoneCode;

    private String recipientName;
    private String recipientPhone;
    private String recipientAddress;
    private String recipientPincode;
    private String dropZoneCode;

    private boolean isCod;
    private BigDecimal codAmount;

    private double lengthCm;
    private double widthCm;
    private double heightCm;
    private BigDecimal actualWeightKg;
    private BigDecimal volumetricWeightKg;
    private BigDecimal chargeableWeightKg;

    private BigDecimal totalCharge;
    private String currency;
    private QuoteResponse pricingSnapshot;

    private OrderStatus status;
    private PaymentStatus paymentStatus;

    private Long assignedAgentId;
    private String assignedAgentName;
    private String assignedAgentPhone;

    private int currentAttemptCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
