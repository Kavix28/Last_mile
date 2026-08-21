package com.logistics.tracker.dto.ratecard;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class RateSlabRequest {
    @NotNull(message = "Min weight is required")
    private BigDecimal minWeightKg;

    @NotNull(message = "Max weight is required")
    private BigDecimal maxWeightKg;

    @NotNull(message = "Rate per kg is required")
    private BigDecimal ratePerKg;

    private BigDecimal flatExtraFee = BigDecimal.ZERO;
}
