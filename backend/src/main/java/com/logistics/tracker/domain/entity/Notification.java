package com.logistics.tracker.domain.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 100)
    private String recipientEmail;

    @Column(length = 20)
    private String recipientPhone;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(nullable = false, length = 20)
    private String channel; // EMAIL, SMS

    @Column(nullable = false)
    private LocalDateTime sentAt;

    @Column(nullable = false, length = 20)
    private String status = "SENT";
}
