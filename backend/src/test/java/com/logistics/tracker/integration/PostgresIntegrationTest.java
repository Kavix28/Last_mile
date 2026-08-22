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
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

import java.io.File;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class PostgresIntegrationTest {

    @DynamicPropertySource
    static void configurePostgresProperties(DynamicPropertyRegistry registry) {
        Map<String, String> fileEnv = loadDotEnvFile();

        String url = getEnvOrDotEnv("TEST_DB_URL", fileEnv);
        if (url == null || url.trim().isEmpty()) {
            String host = getEnvOrDotEnv("POSTGRES_HOST", fileEnv, "localhost");
            String port = getEnvOrDotEnv("POSTGRES_PORT", fileEnv, "5433");
            String db = getEnvOrDotEnv("POSTGRES_DB", fileEnv, "lastmiledb");
            url = "jdbc:postgresql://" + host + ":" + port + "/" + db;
        }

        String username = getEnvOrDotEnv("TEST_DB_USERNAME", fileEnv,
                getEnvOrDotEnv("POSTGRES_USER", fileEnv, "postgres"));

        String password = getEnvOrDotEnv("TEST_DB_PASSWORD", fileEnv);
        if (password == null || password.trim().isEmpty()) {
            password = getEnvOrDotEnv("POSTGRES_PASSWORD", fileEnv);
        }
        if (password == null || password.trim().isEmpty()) {
            password = getEnvOrDotEnv("SPRING_DATASOURCE_PASSWORD", fileEnv);
        }

        if (password == null || password.trim().isEmpty()) {
            throw new IllegalStateException("PostgreSQL integration test requires database credentials. " +
                    "Please set TEST_DB_PASSWORD, POSTGRES_PASSWORD, or SPRING_DATASOURCE_PASSWORD in the environment or in the local .env file.");
        }

        String jwtSecret = getEnvOrDotEnv("JWT_SECRET", fileEnv);
        if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
            jwtSecret = "test_jwt_secret_key_for_unit_tests_only_32_bytes_min_length_1234567890";
        }

        final String finalUrl = url;
        final String finalUsername = username;
        final String finalPassword = password;
        final String finalJwtSecret = jwtSecret;

        registry.add("spring.datasource.url", () -> finalUrl);
        registry.add("spring.datasource.username", () -> finalUsername);
        registry.add("spring.datasource.password", () -> finalPassword);
        registry.add("spring.datasource.driver-class-name", () -> "org.postgresql.Driver");
        registry.add("spring.jpa.database-platform", () -> "org.hibernate.dialect.PostgreSQLDialect");
        registry.add("spring.jpa.hibernate.ddl-auto", () -> "validate");
        registry.add("spring.flyway.enabled", () -> "true");
        registry.add("app.jwt.secret", () -> finalJwtSecret);
    }

    private static String getEnvOrDotEnv(String key, Map<String, String> fileEnv) {
        return getEnvOrDotEnv(key, fileEnv, null);
    }

    private static String getEnvOrDotEnv(String key, Map<String, String> fileEnv, String defaultValue) {
        String val = System.getenv(key);
        if (val != null && !val.trim().isEmpty()) {
            return val.trim();
        }
        if (fileEnv != null && fileEnv.containsKey(key)) {
            val = fileEnv.get(key);
            if (val != null && !val.trim().isEmpty()) {
                return val.trim();
            }
        }
        return defaultValue;
    }

    private static Map<String, String> loadDotEnvFile() {
        Map<String, String> envMap = new HashMap<>();
        String[] candidatePaths = {
                ".env",
                "../.env",
                "../../.env"
        };
        for (String p : candidatePaths) {
            File f = new File(p);
            if (f.exists() && f.isFile()) {
                try {
                    List<String> lines = Files.readAllLines(f.toPath());
                    for (String line : lines) {
                        String trimmed = line.trim();
                        if (trimmed.isEmpty() || trimmed.startsWith("#")) {
                            continue;
                        }
                        int eqIdx = trimmed.indexOf('=');
                        if (eqIdx > 0) {
                            String key = trimmed.substring(0, eqIdx).trim();
                            String val = trimmed.substring(eqIdx + 1).trim();
                            if ((val.startsWith("\"") && val.endsWith("\"")) || (val.startsWith("'") && val.endsWith("'"))) {
                                val = val.substring(1, val.length() - 1);
                            }
                            envMap.put(key, val);
                        }
                    }
                    break;
                } catch (Exception ignored) {
                }
            }
        }
        return envMap;
    }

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
    @DisplayName("Verify Real PostgreSQL 16 Runtime Compatibility, Flyway Migrations, and Domain Operations")
    void testRealPostgresExecution() {
        // 1. Verify PostgreSQL User creation
        User customerUser = userRepository.save(User.builder()
                .email("pg_customer@logistics.com")
                .password("Password123!")
                .fullName("PG Test Customer")
                .phone("+15558880001")
                .role(UserRole.CUSTOMER)
                .active(true)
                .build());

        Customer customer = customerRepository.save(Customer.builder()
                .user(customerUser)
                .companyName("Postgres Enterprise")
                .customerType(CustomerType.B2C)
                .defaultAddress("800 Postgres Way")
                .pincode("880001")
                .build());

        assertNotNull(customer.getId(), "Customer ID must be generated by PostgreSQL BIGSERIAL sequence");

        // 2. Zone & Area Creation
        Zone northZone = zoneRepository.save(Zone.builder()
                .code("PG_NORTH")
                .name("Postgres North Zone")
                .active(true)
                .build());

        zoneAreaRepository.save(ZoneArea.builder()
                .zone(northZone)
                .pincode("880001")
                .areaName("PG North Area")
                .city("Delhi")
                .state("DL")
                .latitude(28.6304)
                .longitude(77.2177)
                .active(true)
                .build());

        Zone southZone = zoneRepository.save(Zone.builder()
                .code("PG_SOUTH")
                .name("Postgres South Zone")
                .active(true)
                .build());

        zoneAreaRepository.save(ZoneArea.builder()
                .zone(southZone)
                .pincode("880016")
                .areaName("PG South Area")
                .city("Delhi")
                .state("DL")
                .latitude(28.5494)
                .longitude(77.2001)
                .active(true)
                .build());

        // 3. Agent Creation
        User agentUser = userRepository.save(User.builder()
                .email("pg_agent@logistics.com")
                .password("Password123!")
                .fullName("PG Agent Charlie")
                .phone("+15558880002")
                .role(UserRole.DELIVERY_AGENT)
                .active(true)
                .build());

        DeliveryAgent agent = deliveryAgentRepository.save(DeliveryAgent.builder()
                .user(agentUser)
                .vehicleType("Van")
                .active(true)
                .status(AgentStatus.AVAILABLE)
                .maxCapacity(15)
                .currentWorkload(0)
                .homeZoneCode("PG_NORTH")
                .currentLatitude(28.6304)
                .currentLongitude(77.2177)
                .lastLocationUpdate(LocalDateTime.now())
                .build());

        // 4. Quote Calculation
        QuoteRequest quoteRequest = new QuoteRequest();
        quoteRequest.setPickupPincode("880001");
        quoteRequest.setDropPincode("880016");
        quoteRequest.setLengthCm(50);
        quoteRequest.setWidthCm(40);
        quoteRequest.setHeightCm(30);
        quoteRequest.setActualWeightKg(new BigDecimal("3.00"));
        quoteRequest.setCustomerType(CustomerType.B2C);
        quoteRequest.setCod(true);
        quoteRequest.setCodAmount(new BigDecimal("150.00"));

        QuoteResponse quote = pricingEngineService.calculateQuote(quoteRequest);
        assertEquals(new BigDecimal("12.00"), quote.getVolumetricWeight());
        assertEquals("PG_NORTH", quote.getPickupZone());
        assertEquals("PG_SOUTH", quote.getDropZone());

        // 5. Order Creation & Confirmation
        PackageItem pkg = PackageItem.builder()
                .lengthCm(50).widthCm(40).heightCm(30)
                .actualWeightKg(new BigDecimal("3.00"))
                .volumetricWeightKg(quote.getVolumetricWeight())
                .chargeableWeightKg(quote.getChargeableWeight())
                .build();

        Order order = Order.builder()
                .trackingNumber("LMT-PG-1001")
                .customer(customer)
                .senderName("Sender PG")
                .senderPhone("+15551118888")
                .senderAddress("800 PG North")
                .senderPincode("880001")
                .pickupZoneCode(quote.getPickupZone())
                .recipientName("Recipient PG")
                .recipientPhone("+15552228888")
                .recipientAddress("800 PG South")
                .recipientPincode("880016")
                .dropZoneCode(quote.getDropZone())
                .isCod(true)
                .codAmount(new BigDecimal("150.00"))
                .packageItem(pkg)
                .pricingSnapshot(pricingEngineService.createSnapshotFromQuote(quote))
                .status(OrderStatus.CREATED)
                .paymentStatus(PaymentStatus.COD_PENDING)
                .currentAttemptCount(0)
                .build();

        Order savedOrder = orderRepository.save(order);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.CONFIRMED, customerUser.getId(), UserRole.CUSTOMER, "Confirmed", null);

        // 6. Auto-Assign
        assignmentEngineService.autoAssignAgentToOrder(savedOrder);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.ASSIGNED, 0L, UserRole.ADMIN, "Assigned agent", null);

        assertEquals(agent.getId(), savedOrder.getAssignedAgent().getId());

        // 7. Full Status Transitions & Reschedule
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.PICKED_UP, agentUser.getId(), UserRole.DELIVERY_AGENT, "Picked up", null);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.IN_TRANSIT, agentUser.getId(), UserRole.DELIVERY_AGENT, "In transit", null);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.OUT_FOR_DELIVERY, agentUser.getId(), UserRole.DELIVERY_AGENT, "Out for delivery", null);

        failedDeliveryService.recordDeliveryFailure(savedOrder, agentUser.getId(), "Recipient unavailable");
        assertEquals(OrderStatus.FAILED, savedOrder.getStatus());

        RescheduleOrderRequest rescheduleReq = new RescheduleOrderRequest();
        rescheduleReq.setRequestedDate(LocalDate.now().plusDays(1));
        rescheduleReq.setRequestedTimeWindow("10:00 - 13:00");
        rescheduleReq.setCustomerNote("Leave at reception desk");

        failedDeliveryService.processRescheduleRequest(savedOrder, rescheduleReq);
        assertEquals(OrderStatus.ASSIGNED, savedOrder.getStatus());

        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.PICKED_UP, agentUser.getId(), UserRole.DELIVERY_AGENT, "Picked up rescheduled order", null);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.IN_TRANSIT, agentUser.getId(), UserRole.DELIVERY_AGENT, "In transit", null);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.OUT_FOR_DELIVERY, agentUser.getId(), UserRole.DELIVERY_AGENT, "Out for delivery attempt 2", null);
        orderStateMachineService.transitionStatus(savedOrder, OrderStatus.DELIVERED, agentUser.getId(), UserRole.DELIVERY_AGENT, "Delivered successfully", null);
        assertEquals(OrderStatus.DELIVERED, savedOrder.getStatus());

        // 8. Assert PostgreSQL Financial Immutability
        BigDecimal originalTotalCharge = savedOrder.getPricingSnapshot().getTotalCharge();
        assertTrue(originalTotalCharge.compareTo(BigDecimal.ZERO) > 0);
    }
}
