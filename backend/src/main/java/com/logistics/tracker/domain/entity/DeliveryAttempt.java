package com.logistics.tracker.domain.entity;

import com.logistics.tracker.domain.enums.OrderStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_attempts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @Column(nullable = false)
    private int attemptNumber;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "agent_id")
    private DeliveryAgent agent;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status; // OUT_FOR_DELIVERY, FAILED, DELIVERED

    @Column(length = 255)
    private String failureReason;

    @Column(nullable = false)
    private LocalDateTime attemptedAt;

    private LocalDate rescheduledDate;

    @Column(length = 50)
    private String timeWindow;
}
