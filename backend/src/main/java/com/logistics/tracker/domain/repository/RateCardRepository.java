package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.RateCard;
import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RateCardRepository extends JpaRepository<RateCard, Long> {
    Optional<RateCard> findByCode(String code);
    Optional<RateCard> findByCustomerTypeAndMovementTypeAndActiveTrue(CustomerType customerType, MovementType movementType);
}
