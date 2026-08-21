package com.logistics.tracker.dto.order;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreateOrderRequest {
    @NotBlank(message = "Sender name is required")
    private String senderName;

    @NotBlank(message = "Sender phone is required")
    private String senderPhone;

    @NotBlank(message = "Sender address is required")
    private String senderAddress;

    @NotBlank(message = "Sender pincode is required")
    private String senderPincode;

    @NotBlank(message = "Recipient name is required")
    private String recipientName;

    @NotBlank(message = "Recipient phone is required")
    private String recipientPhone;

    @NotBlank(message = "Recipient address is required")
    private String recipientAddress;

    @NotBlank(message = "Recipient pincode is required")
    private String recipientPincode;

    private boolean isCod = false;
    private BigDecimal codAmount = BigDecimal.ZERO;

    // Package details
    @Min(1)
    private double lengthCm;
    @Min(1)
    private double widthCm;
    @Min(1)
    private double heightCm;

    @NotNull(message = "Actual weight is required")
    private BigDecimal actualWeightKg;

    private BigDecimal declaredValue;
    private String description;
    private String itemCategory;

    // Optional pre-generated quoteId
    private String quoteId;
}
