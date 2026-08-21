package com.logistics.tracker.domain.entity;

import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "rate_cards")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RateCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code; // e.g. B2C_INTRA_DEFAULT

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CustomerType customerType; // B2B or B2C

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MovementType movementType; // INTRA_ZONE or INTER_ZONE

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal baseRate; // Flat base fee

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal minWeightKg;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal codSurchargePercentage; // e.g. 2.50%

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal codMinSurcharge; // e.g. $5.00

    @Column(nullable = false)
    private boolean active = true;

    @OneToMany(mappedBy = "rateCard", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<RateSlab> slabs = new ArrayList<>();
}
