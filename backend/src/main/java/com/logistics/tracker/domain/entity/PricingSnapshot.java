package com.logistics.tracker.domain.entity;

import com.logistics.tracker.domain.enums.MovementType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pricing_snapshots")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PricingSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 64)
    private String quoteId;

    @Column(nullable = false, length = 50)
    private String rateCardCode;

    @Column(nullable = false, length = 100)
    private String rateCardName;

    @Column(nullable = false, length = 20)
    private String pickupZoneCode;

    @Column(nullable = false, length = 20)
    private String dropZoneCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MovementType movementType;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal actualWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal volumetricWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal chargeableWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal baseCharge;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal codSurcharge;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalCharge;

    @Column(nullable = false, length = 10)
    private String currency = "USD";

    @Column(nullable = false)
    private LocalDateTime capturedAt;
}
