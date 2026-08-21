package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.PricingSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PricingSnapshotRepository extends JpaRepository<PricingSnapshot, Long> {
}
