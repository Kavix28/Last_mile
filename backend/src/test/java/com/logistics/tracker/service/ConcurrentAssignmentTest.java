package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.repository.AssignmentRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.service.impl.AssignmentEngineServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ConcurrentAssignmentTest {

    @Mock
    private DeliveryAgentRepository agentRepository;

    @Mock
    private AssignmentRepository assignmentRepository;

    @Mock
    private ZoneResolverService zoneResolverService;

    @InjectMocks
    private AssignmentEngineServiceImpl assignmentEngineService;

    @Test
    @DisplayName("Verify synchronized thread-safe agent auto-assignment under high concurrency")
    void testConcurrentAgentAssignment() throws InterruptedException {
        DeliveryAgent agent1 = DeliveryAgent.builder()
                .id(1L)
                .active(true)
                .status(AgentStatus.AVAILABLE)
                .maxCapacity(20)
                .currentWorkload(0)
                .homeZoneCode("ZONE_NORTH")
                .currentLatitude(28.6304)
                .currentLongitude(77.2177)
                .build();

        when(agentRepository.findEligibleAgents(AgentStatus.AVAILABLE)).thenReturn(List.of(agent1));
        when(zoneResolverService.resolvePincode(any())).thenReturn(Optional.empty());
        when(agentRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        when(assignmentRepository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));

        int threadCount = 10;
        ExecutorService executorService = Executors.newFixedThreadPool(threadCount);
        CountDownLatch startLatch = new CountDownLatch(1);
        CountDownLatch doneLatch = new CountDownLatch(threadCount);
        AtomicInteger successCount = new AtomicInteger(0);

        for (int i = 0; i < threadCount; i++) {
            final int index = i;
            executorService.submit(() -> {
                try {
                    startLatch.await();
                    Order order = Order.builder()
                            .id((long) index)
                            .senderPincode("110001")
                            .pickupZoneCode("ZONE_NORTH")
                            .dropZoneCode("ZONE_NORTH")
                            .build();

                    assignmentEngineService.autoAssignAgentToOrder(order);
                    successCount.incrementAndGet();
                } catch (Exception ignored) {
                } finally {
                    doneLatch.countDown();
                }
            });
        }

        startLatch.countDown();
        doneLatch.await();
        executorService.shutdown();

        assertEquals(threadCount, successCount.get(), "All 10 concurrent assignments must succeed safely without race conditions");
    }
}
