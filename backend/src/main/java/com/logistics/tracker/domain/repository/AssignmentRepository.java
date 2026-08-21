package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByOrderIdOrderByAssignedAtDesc(Long orderId);
    List<Assignment> findByAgentIdOrderByAssignedAtDesc(Long agentId);
}
