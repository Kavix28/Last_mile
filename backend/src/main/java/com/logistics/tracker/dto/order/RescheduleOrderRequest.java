package com.logistics.tracker.dto.order;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class RescheduleOrderRequest {
    @NotNull(message = "Requested date is required")
    @FutureOrPresent(message = "Requested date must be today or in the future")
    private LocalDate requestedDate;

    @NotBlank(message = "Time window is required")
    private String requestedTimeWindow; // e.g. "09:00 - 12:00", "14:00 - 18:00"

    private String customerNote;
}
