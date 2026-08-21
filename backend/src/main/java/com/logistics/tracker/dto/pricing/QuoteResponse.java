package com.logistics.tracker.dto.pricing;

import com.logistics.tracker.domain.enums.MovementType;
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
public class QuoteResponse {
    private String quoteId;
    private String pickupZone;
    private String dropZone;
    private MovementType movementType;
    private BigDecimal actualWeight;
    private BigDecimal volumetricWeight;
    private BigDecimal chargeableWeight;
    private String rateCard;
    private BigDecimal baseCharge;
    private BigDecimal codSurcharge;
    private BigDecimal totalCharge;
    private String currency;
    private LocalDateTime expiresAt;
}
