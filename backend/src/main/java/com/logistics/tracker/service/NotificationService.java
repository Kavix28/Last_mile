package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.Notification;

public interface NotificationService {
    Notification sendNotification(String email, String phone, String title, String message, String channel);
}
