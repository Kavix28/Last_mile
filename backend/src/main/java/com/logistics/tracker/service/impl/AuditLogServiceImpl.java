package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.AuditLog;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.AuditLogRepository;
import com.logistics.tracker.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    public AuditLog logAction(Long actorId, UserRole actorRole, String action, String resource, String details, String ipAddress) {
        AuditLog log = AuditLog.builder()
                .actorId(actorId)
                .actorRole(actorRole)
                .action(action)
                .resource(resource)
                .details(details)
                .timestamp(LocalDateTime.now())
                .ipAddress(ipAddress != null ? ipAddress : "127.0.0.1")
                .build();

        return auditLogRepository.save(log);
    }
}
