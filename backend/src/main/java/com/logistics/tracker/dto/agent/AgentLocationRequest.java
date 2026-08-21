package com.logistics.tracker.dto.agent;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AgentLocationRequest {
    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    private Double speed;
    private Double heading;
}
