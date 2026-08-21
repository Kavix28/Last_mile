package com.logistics.tracker.dto.ratecard;

import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class RateCardRequest {
    @NotBlank(message = "Code is required")
    private String code;

    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Customer type is required")
    private CustomerType customerType;

    @NotNull(message = "Movement type is required")
    private MovementType movementType;

    @NotNull(message = "Base rate is required")
    private BigDecimal baseRate;

    @NotNull(message = "Min weight is required")
    private BigDecimal minWeightKg;

    private BigDecimal codSurchargePercentage = BigDecimal.ZERO;
    private BigDecimal codMinSurcharge = BigDecimal.ZERO;

    private List<RateSlabRequest> slabs;
}
