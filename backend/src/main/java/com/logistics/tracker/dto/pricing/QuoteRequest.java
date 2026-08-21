package com.logistics.tracker.dto.pricing;

import com.logistics.tracker.domain.enums.CustomerType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class QuoteRequest {
    @NotBlank(message = "Pickup pincode is required")
    private String pickupPincode;

    @NotBlank(message = "Drop pincode is required")
    private String dropPincode;

    @Min(value = 1, message = "Length must be at least 1 cm")
    private double lengthCm;

    @Min(value = 1, message = "Width must be at least 1 cm")
    private double widthCm;

    @Min(value = 1, message = "Height must be at least 1 cm")
    private double heightCm;

    @NotNull(message = "Actual weight is required")
    private BigDecimal actualWeightKg;

    private CustomerType customerType = CustomerType.B2C; // B2B or B2C

    private boolean isCod = false;

    private BigDecimal codAmount = BigDecimal.ZERO;
}
