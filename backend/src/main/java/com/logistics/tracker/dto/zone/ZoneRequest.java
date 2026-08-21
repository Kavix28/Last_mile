package com.logistics.tracker.dto.zone;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ZoneRequest {
    @NotBlank(message = "Zone code is required")
    private String code;

    @NotBlank(message = "Zone name is required")
    private String name;

    private String description;
    private boolean active = true;
}
