package com.logistics.tracker.dto.agent;

import com.logistics.tracker.domain.enums.AgentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AgentAvailabilityRequest {
    @NotNull(message = "Agent status is required")
    private AgentStatus status;
}
