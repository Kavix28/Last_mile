package com.logistics.tracker.dto.order;

import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TrackingTimelineResponse {
    private Long id;
    private Long orderId;
    private OrderStatus previousStatus;
    private OrderStatus newStatus;
    private Long actorId;
    private UserRole actorRole;
    private LocalDateTime timestamp;
    private String reason;
    private String metadata;
}
