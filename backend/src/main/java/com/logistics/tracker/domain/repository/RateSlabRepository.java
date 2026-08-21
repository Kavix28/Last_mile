package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.RateSlab;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.Optional;

@Repository
public interface RateSlabRepository extends JpaRepository<RateSlab, Long> {

    @Query("SELECT s FROM RateSlab s WHERE s.rateCard.id = :rateCardId AND :weight >= s.minWeightKg AND :weight <= s.maxWeightKg")
    Optional<RateSlab> findMatchingSlab(@Param("rateCardId") Long rateCardId, @Param("weight") BigDecimal weight);
}
