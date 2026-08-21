package com.logistics.tracker.dto.ratecard;

import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RateCardResponse {
    private Long id;
    private String code;
    private String name;
    private CustomerType customerType;
    private MovementType movementType;
    private BigDecimal baseRate;
    private BigDecimal minWeightKg;
    private BigDecimal codSurchargePercentage;
    private BigDecimal codMinSurcharge;
    private boolean active;
    private List<RateSlabResponse> slabs;
}
