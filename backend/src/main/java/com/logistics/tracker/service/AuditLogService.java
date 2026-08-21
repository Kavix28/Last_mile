package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.AuditLog;
import com.logistics.tracker.domain.enums.UserRole;

public interface AuditLogService {
    AuditLog logAction(Long actorId, UserRole actorRole, String action, String resource, String details, String ipAddress);
}
