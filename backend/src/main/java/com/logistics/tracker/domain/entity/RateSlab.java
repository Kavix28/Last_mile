package com.logistics.tracker.domain.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "rate_slabs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RateSlab {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rate_card_id", nullable = false)
    @JsonIgnore
    private RateCard rateCard;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal minWeightKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal maxWeightKg; // inclusive or upper bound

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal ratePerKg;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal flatExtraFee;
}
