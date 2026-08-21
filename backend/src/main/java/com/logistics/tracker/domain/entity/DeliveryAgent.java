package com.logistics.tracker.domain.entity;

import com.logistics.tracker.domain.enums.AgentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "delivery_agents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeliveryAgent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(length = 50)
    private String vehicleType; // e.g. Scooter, Van, Truck

    @Column(nullable = false)
    private boolean active = true;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AgentStatus status = AgentStatus.AVAILABLE;

    @Column(nullable = false)
    private int maxCapacity = 10; // max concurrent deliveries

    @Column(nullable = false)
    private int currentWorkload = 0;

    @Column(length = 20)
    private String homeZoneCode;

    private Double currentLatitude;

    private Double currentLongitude;

    private LocalDateTime lastLocationUpdate;
}
