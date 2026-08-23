package com.logistics.tracker.config;

import com.logistics.tracker.domain.entity.*;
import com.logistics.tracker.domain.enums.*;
import com.logistics.tracker.domain.repository.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

        private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

        private final UserRepository userRepository;
        private final CustomerRepository customerRepository;
        private final DeliveryAgentRepository deliveryAgentRepository;
        private final ZoneRepository zoneRepository;
        private final ZoneAreaRepository zoneAreaRepository;
        private final RateCardRepository rateCardRepository;
        private final PasswordEncoder passwordEncoder;

        @Override
        @Transactional
        public void run(String... args) throws Exception {
                if (userRepository.count() > 0) {
                        log.info("Database already seeded with demo data.");
                        return;
                }

                log.info("Seeding initial data for Last-Mile Logistics Tracker platform...");

                User adminUser = userRepository.save(User.builder()
                                .email("admin@logistics.com")
                                .password(passwordEncoder.encode("AdminPass123!"))
                                .fullName("System Administrator")
                                .phone("+15550000001")
                                .role(UserRole.ADMIN)
                                .active(true)
                                .build());

                User customerUser = userRepository.save(User.builder()
                                .email("customer@logistics.com")
                                .password(passwordEncoder.encode("CustomerPass123!"))
                                .fullName("Alice Customer")
                                .phone("+15550000002")
                                .role(UserRole.CUSTOMER)
                                .active(true)
                                .build());

                User agent1User = userRepository.save(User.builder()
                                .email("agent1@logistics.com")
                                .password(passwordEncoder.encode("AgentPass123!"))
                                .fullName("Bob Speedster")
                                .phone("+15550000003")
                                .role(UserRole.DELIVERY_AGENT)
                                .active(true)
                                .build());

                User agent2User = userRepository.save(User.builder()
                                .email("agent2@logistics.com")
                                .password(passwordEncoder.encode("AgentPass123!"))
                                .fullName("Charlie Runner")
                                .phone("+15550000004")
                                .role(UserRole.DELIVERY_AGENT)
                                .active(true)
                                .build());

                customerRepository.save(Customer.builder()
                                .user(customerUser)
                                .companyName("Acme E-Commerce")
                                .customerType(CustomerType.B2C)
                                .defaultAddress("100 Connaught Place, Block A")
                                .pincode("110001")
                                .build());

                deliveryAgentRepository.save(DeliveryAgent.builder()
                                .user(agent1User)
                                .vehicleType("Scooter")
                                .active(true)
                                .status(AgentStatus.AVAILABLE)
                                .maxCapacity(10)
                                .currentWorkload(0)
                                .homeZoneCode("ZONE_NORTH")
                                .currentLatitude(28.6304)
                                .currentLongitude(77.2177)
                                .lastLocationUpdate(LocalDateTime.now())
                                .build());

                deliveryAgentRepository.save(DeliveryAgent.builder()
                                .user(agent2User)
                                .vehicleType("Van")
                                .active(true)
                                .status(AgentStatus.AVAILABLE)
                                .maxCapacity(15)
                                .currentWorkload(0)
                                .homeZoneCode("ZONE_SOUTH")
                                .currentLatitude(28.5494)
                                .currentLongitude(77.2001)
                                .lastLocationUpdate(LocalDateTime.now())
                                .build());

                Zone northZone = Zone.builder()
                                .code("ZONE_NORTH")
                                .name("North Metro Zone")
                                .description("North Central Metro Region")
                                .active(true)
                                .areas(new ArrayList<>())
                                .build();

                ZoneArea area1 = ZoneArea.builder()
                                .zone(northZone)
                                .pincode("110001")
                                .areaName("Connaught Place")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.6304)
                                .longitude(77.2177)
                                .active(true)
                                .build();

                ZoneArea area2 = ZoneArea.builder()
                                .zone(northZone)
                                .pincode("110002")
                                .areaName("Daryaganj")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.6433)
                                .longitude(77.2407)
                                .active(true)
                                .build();

                northZone.getAreas().add(area1);
                northZone.getAreas().add(area2);
                zoneRepository.save(northZone);

                Zone southZone = Zone.builder()
                                .code("ZONE_SOUTH")
                                .name("South Metro Zone")
                                .description("South Metro Tech Region")
                                .active(true)
                                .areas(new ArrayList<>())
                                .build();

                ZoneArea area3 = ZoneArea.builder()
                                .zone(southZone)
                                .pincode("110016")
                                .areaName("Hauz Khas")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.5494)
                                .longitude(77.2001)
                                .active(true)
                                .build();

                ZoneArea area4 = ZoneArea.builder()
                                .zone(southZone)
                                .pincode("110017")
                                .areaName("Malviya Nagar")
                                .city("Delhi")
                                .state("DL")
                                .latitude(28.5355)
                                .longitude(77.2100)
                                .active(true)
                                .build();

                southZone.getAreas().add(area3);
                southZone.getAreas().add(area4);
                zoneRepository.save(southZone);

                RateCard b2cIntra = RateCard.builder()
                                .code("B2C_INTRA_DEFAULT")
                                .name("B2C Intra-Zone Standard Rate")
                                .customerType(CustomerType.B2C)
                                .movementType(MovementType.INTRA_ZONE)
                                .baseRate(new BigDecimal("10.00"))
                                .minWeightKg(new BigDecimal("0.50"))
                                .codSurchargePercentage(new BigDecimal("2.50"))
                                .codMinSurcharge(new BigDecimal("2.00"))
                                .active(true)
                                .slabs(new ArrayList<>())
                                .build();

                RateSlab b2cIntraSlab1 = RateSlab.builder()
                                .rateCard(b2cIntra)
                                .minWeightKg(new BigDecimal("0.00"))
                                .maxWeightKg(new BigDecimal("5.00"))
                                .ratePerKg(new BigDecimal("2.00"))
                                .flatExtraFee(BigDecimal.ZERO)
                                .build();

                RateSlab b2cIntraSlab2 = RateSlab.builder()
                                .rateCard(b2cIntra)
                                .minWeightKg(new BigDecimal("5.01"))
                                .maxWeightKg(new BigDecimal("50.00"))
                                .ratePerKg(new BigDecimal("1.50"))
                                .flatExtraFee(new BigDecimal("5.00"))
                                .build();

                b2cIntra.getSlabs().add(b2cIntraSlab1);
                b2cIntra.getSlabs().add(b2cIntraSlab2);
                rateCardRepository.save(b2cIntra);

                RateCard b2cInter = RateCard.builder()
                                .code("B2C_INTER_DEFAULT")
                                .name("B2C Inter-Zone Standard Rate")
                                .customerType(CustomerType.B2C)
                                .movementType(MovementType.INTER_ZONE)
                                .baseRate(new BigDecimal("25.00"))
                                .minWeightKg(new BigDecimal("0.50"))
                                .codSurchargePercentage(new BigDecimal("3.00"))
                                .codMinSurcharge(new BigDecimal("5.00"))
                                .active(true)
                                .slabs(new ArrayList<>())
                                .build();

                RateSlab b2cInterSlab1 = RateSlab.builder()
                                .rateCard(b2cInter)
                                .minWeightKg(new BigDecimal("0.00"))
                                .maxWeightKg(new BigDecimal("5.00"))
                                .ratePerKg(new BigDecimal("4.00"))
                                .flatExtraFee(BigDecimal.ZERO)
                                .build();

                b2cInter.getSlabs().add(b2cInterSlab1);
                rateCardRepository.save(b2cInter);

                RateCard b2bIntra = RateCard.builder()
                                .code("B2B_INTRA_DEFAULT")
                                .name("B2B Intra-Zone Freight Rate")
                                .customerType(CustomerType.B2B)
                                .movementType(MovementType.INTRA_ZONE)
                                .baseRate(new BigDecimal("8.00"))
                                .minWeightKg(new BigDecimal("1.00"))
                                .codSurchargePercentage(new BigDecimal("1.50"))
                                .codMinSurcharge(new BigDecimal("1.50"))
                                .active(true)
                                .slabs(new ArrayList<>())
                                .build();

                RateSlab b2bIntraSlab1 = RateSlab.builder()
                                .rateCard(b2bIntra)
                                .minWeightKg(new BigDecimal("0.00"))
                                .maxWeightKg(new BigDecimal("100.00"))
                                .ratePerKg(new BigDecimal("1.00"))
                                .flatExtraFee(BigDecimal.ZERO)
                                .build();

                b2bIntra.getSlabs().add(b2bIntraSlab1);
                rateCardRepository.save(b2bIntra);

                log.info("Demo data seeding completed successfully.");
        }
}
