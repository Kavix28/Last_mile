package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.Notification;
import com.logistics.tracker.domain.repository.NotificationRepository;
import com.logistics.tracker.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationServiceImpl implements NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationServiceImpl.class);
    private final NotificationRepository notificationRepository;

    @Override
    public Notification sendNotification(String email, String phone, String title, String message, String channel) {
        log.info("[NOTIFICATION ADAPTER] Channel: {} | Recipient: {} | Title: {} | Body: {}",
                channel, email != null ? email : phone, title, message);

        Notification notification = Notification.builder()
                .recipientEmail(email)
                .recipientPhone(phone)
                .title(title)
                .message(message)
                .channel(channel != null ? channel : "EMAIL")
                .sentAt(LocalDateTime.now())
                .status("SENT")
                .build();

        return notificationRepository.save(notification);
    }
}
