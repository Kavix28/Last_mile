package com.logistics.tracker.dto.admin;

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
public class AuditLogResponse {
    private Long id;
    private Long actorId;
    private UserRole actorRole;
    private String action;
    private String resource;
    private String details;
    private LocalDateTime timestamp;
    private String ipAddress;
}
