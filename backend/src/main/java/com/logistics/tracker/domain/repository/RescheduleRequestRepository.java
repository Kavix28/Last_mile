package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.RescheduleRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RescheduleRequestRepository extends JpaRepository<RescheduleRequest, Long> {
    List<RescheduleRequest> findByOrderIdOrderByCreatedAtDesc(Long orderId);
    Optional<RescheduleRequest> findFirstByOrderIdAndStatusOrderByCreatedAtDesc(Long orderId, String status);
}
