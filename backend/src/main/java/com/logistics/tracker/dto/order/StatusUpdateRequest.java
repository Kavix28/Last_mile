package com.logistics.tracker.dto.order;

import com.logistics.tracker.domain.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class StatusUpdateRequest {
    @NotNull(message = "New status is required")
    private OrderStatus newStatus;

    private String reason;
    private String metadata;
}
