package com.logistics.tracker.domain.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reschedule_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RescheduleRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long orderId;

    private Long deliveryAttemptId;

    @Column(nullable = false)
    private LocalDate requestedDate;

    @Column(nullable = false, length = 50)
    private String requestedTimeWindow; // e.g. "09:00 - 12:00"

    @Column(length = 255)
    private String customerNote;

    @Column(nullable = false, length = 20)
    private String status = "PENDING"; // PENDING, APPROVED, COMPLETED

    @Column(nullable = false)
    private LocalDateTime createdAt;
}
