package com.logistics.tracker.domain.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "packages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PackageItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private double lengthCm;

    @Column(nullable = false)
    private double widthCm;

    @Column(nullable = false)
    private double heightCm;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal actualWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal volumetricWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal chargeableWeightKg;

    @Column(precision = 10, scale = 2)
    private BigDecimal declaredValue;

    @Column(length = 255)
    private String description;

    @Column(length = 50)
    private String itemCategory;
}
