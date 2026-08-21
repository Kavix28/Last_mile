package com.logistics.tracker.domain.repository;

import com.logistics.tracker.domain.entity.AgentLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AgentLocationRepository extends JpaRepository<AgentLocation, Long> {
    List<AgentLocation> findByAgentIdOrderByTimestampDesc(Long agentId);
    Optional<AgentLocation> findFirstByAgentIdOrderByTimestampDesc(Long agentId);
}
