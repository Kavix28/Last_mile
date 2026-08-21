package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.User;
import com.logistics.tracker.domain.enums.AgentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeliveryAgentRepository extends JpaRepository<DeliveryAgent, Long> {
    Optional<DeliveryAgent> findByUser(User user);
    Optional<DeliveryAgent> findByUserId(Long userId);
    List<DeliveryAgent> findByActiveTrueAndStatus(AgentStatus status);
    long countByActiveTrueAndStatus(AgentStatus status);

    @Query("SELECT a FROM DeliveryAgent a WHERE a.active = true AND a.status = :status AND a.currentWorkload < a.maxCapacity")
    List<DeliveryAgent> findEligibleAgents(@Param("status") AgentStatus status);
}
