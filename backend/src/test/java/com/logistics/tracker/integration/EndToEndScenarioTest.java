package com.logistics.tracker.integration;

import com.logistics.tracker.domain.entity.*;
import com.logistics.tracker.domain.enums.*;
import com.logistics.tracker.domain.repository.*;
import com.logistics.tracker.dto.order.RescheduleOrderRequest;
import com.logistics.tracker.dto.pricing.QuoteRequest;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.service.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class EndToEndScenarioTest {

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private CustomerRepository customerRepository;

        @Autowired
        private DeliveryAgentRepository deliveryAgentRepository;

        @Autowired
        private ZoneRepository zoneRepository;

        @Autowired
        private ZoneAreaRepository zoneAreaRepository;

        @Autowired
        private RateCardRepository rateCardRepository;

        @Autowired
        private PricingEngineService pricingEngineService;

        @Autowired
        private OrderStateMachineService orderStateMachineService;

        @Autowired
        private AssignmentEngineService assignmentEngineService;

        @Autowired
        private FailedDeliveryService failedDeliveryService;

        @Autowired
        private OrderRepository orderRepository;

        @Autowired
        private TrackingEventRepository trackingEventRepository;

        @Test
        @DisplayName("Execute Full 30-Step End-To-End Last-Mile Logistics Scenario")
        void executeFullEndToEndScenario() {
                User customerUser = userRepository.save(User.builder()
                                .email("e2e_customer@logistics.com")
                                .password("Password123!")
                                .fullName("E2E Test Customer")
                                .phone("+15559990001")
                                .role(UserRole.CUSTOMER)
                                .active(true)
                                .build());

                Customer customer = customerRepository.save(Customer.builder()
                                .user(customerUser)
                                .companyName("E2E Retail Corp")
                                .customerType(CustomerType.B2C)
                                .defaultAddress("500 Central Ave")
                                .pincode("990001")
                                .build());

                Zone northZone = zoneRepository.save(Zone.builder()
                                .code("E2E_NORTH")
                                .name("E2E North Zone")
                                .active(true)
                                .build());

                zoneAreaRepository.save(ZoneArea.builder()
                                .zone(northZone)
                                .pincode("990001")
                                .areaName("CP North")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.6304)
                                .longitude(77.2177)
                                .active(true)
                                .build());

                Zone southZone = zoneRepository.save(Zone.builder()
                                .code("E2E_SOUTH")
                                .name("E2E South Zone")
                                .active(true)
                                .build());

                zoneAreaRepository.save(ZoneArea.builder()
                                .zone(southZone)
                                .pincode("990016")
                                .areaName("HK South")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.5494)
                                .longitude(77.2001)
                                .active(true)
                                .build());

                User agentUser = userRepository.save(User.builder()
                                .email("e2e_agent@logistics.com")
                                .password("Password123!")
                                .fullName("E2E Agent Dave")
                                .phone("+15559990002")
                                .role(UserRole.DELIVERY_AGENT)
                                .active(true)
                                .build());

                DeliveryAgent agent = deliveryAgentRepository.save(DeliveryAgent.builder()
                                .user(agentUser)
                                .vehicleType("Scooter")
                                .active(true)
                                .status(AgentStatus.AVAILABLE)
                                .maxCapacity(10)
                                .currentWorkload(0)
                                .homeZoneCode("E2E_NORTH")
                                .currentLatitude(28.6304)
                                .currentLongitude(77.2177)
                                .lastLocationUpdate(LocalDateTime.now())
                                .build());

                QuoteRequest quoteRequest = new QuoteRequest();
                quoteRequest.setPickupPincode("990001");
                quoteRequest.setDropPincode("990016");
                quoteRequest.setLengthCm(50);
                quoteRequest.setWidthCm(40);
                quoteRequest.setHeightCm(30);
                quoteRequest.setActualWeightKg(new BigDecimal("3.00"));
                quoteRequest.setCustomerType(CustomerType.B2C);
                quoteRequest.setCod(true);
                quoteRequest.setCodAmount(new BigDecimal("100.00"));

                QuoteResponse quote = pricingEngineService.calculateQuote(quoteRequest);

                assertEquals(new BigDecimal("12.00"), quote.getVolumetricWeight());
                assertEquals(new BigDecimal("12.00"), quote.getChargeableWeight());
                assertEquals("E2E_NORTH", quote.getPickupZone());
                assertEquals("E2E_SOUTH", quote.getDropZone());
                assertEquals(MovementType.INTER_ZONE, quote.getMovementType());
                assertTrue(quote.getCodSurcharge().compareTo(BigDecimal.ZERO) > 0);

                PackageItem pkg = PackageItem.builder()
                                .lengthCm(50)
                                .widthCm(40)
                                .heightCm(30)
                                .actualWeightKg(new BigDecimal("3.00"))
                                .volumetricWeightKg(quote.getVolumetricWeight())
                                .chargeableWeightKg(quote.getChargeableWeight())
                                .build();

                Order order = Order.builder()
                                .trackingNumber("LMT-E2E-9999")
                                .customer(customer)
                                .senderName("Sender Alice")
                                .senderPhone("+15551112222")
                                .senderAddress("100 CP North")
                                .senderPincode("990001")
                                .pickupZoneCode(quote.getPickupZone())
                                .recipientName("Recipient Bob")
                                .recipientPhone("+15553334444")
                                .recipientAddress("200 HK South")
                                .recipientPincode("990016")
                                .dropZoneCode(quote.getDropZone())
                                .isCod(true)
                                .codAmount(new BigDecimal("100.00"))
                                .packageItem(pkg)
                                .pricingSnapshot(pricingEngineService.createSnapshotFromQuote(quote))
                                .status(OrderStatus.CREATED)
                                .paymentStatus(PaymentStatus.COD_PENDING)
                                .currentAttemptCount(0)
                                .build();

                Order savedOrder = orderRepository.save(order);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.CONFIRMED, customerUser.getId(),
                                UserRole.CUSTOMER, "Confirmed", null);

                assignmentEngineService.autoAssignAgentToOrder(savedOrder);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.ASSIGNED, 0L, UserRole.ADMIN,
                                "Auto-assigned agent", null);

                assertNotNull(savedOrder.getAssignedAgent());
                assertEquals(agent.getId(), savedOrder.getAssignedAgent().getId());

                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.PICKED_UP, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "Picked up", null);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.IN_TRANSIT, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "In transit", null);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.OUT_FOR_DELIVERY, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "Out for delivery", null);

                failedDeliveryService.recordDeliveryFailure(savedOrder, agentUser.getId(),
                                "Recipient unavailable at delivery address");
                assertEquals(OrderStatus.FAILED, savedOrder.getStatus());
                assertEquals(1, savedOrder.getCurrentAttemptCount());

                RescheduleOrderRequest rescheduleReq = new RescheduleOrderRequest();
                rescheduleReq.setRequestedDate(LocalDate.now().plusDays(1));
                rescheduleReq.setRequestedTimeWindow("14:00 - 17:00");
                rescheduleReq.setCustomerNote("Please leave at front office desk");

                failedDeliveryService.processRescheduleRequest(savedOrder, rescheduleReq);
                assertEquals(OrderStatus.ASSIGNED, savedOrder.getStatus());

                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.PICKED_UP, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "Picked up for 2nd attempt", null);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.IN_TRANSIT, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "In transit", null);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.OUT_FOR_DELIVERY, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "Out for delivery attempt 2", null);
                orderStateMachineService.transitionStatus(savedOrder, OrderStatus.DELIVERED, agentUser.getId(),
                                UserRole.DELIVERY_AGENT, "Delivered successfully", null);

                assertEquals(OrderStatus.DELIVERED, savedOrder.getStatus());
                assertEquals(PaymentStatus.COD_COLLECTED, savedOrder.getPaymentStatus());

                List<TrackingEvent> timeline = trackingEventRepository
                                .findByOrderIdOrderByTimestampAsc(savedOrder.getId());
                assertTrue(timeline.size() >= 8, "Timeline must record all state transitions immutably");

                BigDecimal originalTotalCharge = savedOrder.getPricingSnapshot().getTotalCharge();

                RateCard card = rateCardRepository.findAll().get(0);
                card.setBaseRate(new BigDecimal("9999.00"));
                rateCardRepository.save(card);

                Order reloadedOrder = orderRepository.findById(savedOrder.getId()).orElseThrow();
                assertEquals(originalTotalCharge, reloadedOrder.getPricingSnapshot().getTotalCharge(),
                                "Historical pricing snapshot must remain immutable!");
        }
}
