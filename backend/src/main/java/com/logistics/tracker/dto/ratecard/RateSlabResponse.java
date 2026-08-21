package com.logistics.tracker.dto.ratecard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RateSlabResponse {
    private Long id;
    private Long rateCardId;
    private BigDecimal minWeightKg;
    private BigDecimal maxWeightKg;
    private BigDecimal ratePerKg;
    private BigDecimal flatExtraFee;
}
