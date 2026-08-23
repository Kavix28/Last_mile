package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.RateCard;
import com.logistics.tracker.domain.entity.RateSlab;
import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import com.logistics.tracker.domain.repository.RateCardRepository;
import com.logistics.tracker.domain.repository.RateSlabRepository;
import com.logistics.tracker.dto.pricing.QuoteRequest;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.service.impl.PricingEngineServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PricingEngineTest {

        @Mock
        private ZoneResolverService zoneResolverService;

        @Mock
        private RateCardRepository rateCardRepository;

        @Mock
        private RateSlabRepository rateSlabRepository;

        @InjectMocks
        private PricingEngineServiceImpl pricingEngine;

        private RateCard defaultRateCard;
        private RateSlab defaultSlab;

        @BeforeEach
        void setUp() {
                defaultRateCard = RateCard.builder()
                                .id(1L)
                                .code("B2C_INTRA_DEFAULT")
                                .name("B2C Intra Zone")
                                .customerType(CustomerType.B2C)
                                .movementType(MovementType.INTRA_ZONE)
                                .baseRate(new BigDecimal("10.00"))
                                .minWeightKg(new BigDecimal("0.50"))
                                .codSurchargePercentage(new BigDecimal("2.50"))
                                .codMinSurcharge(new BigDecimal("2.00"))
                                .active(true)
                                .slabs(new ArrayList<>())
                                .build();

                defaultSlab = RateSlab.builder()
                                .id(1L)
                                .rateCard(defaultRateCard)
                                .minWeightKg(BigDecimal.ZERO)
                                .maxWeightKg(new BigDecimal("10.00"))
                                .ratePerKg(new BigDecimal("2.00"))
                                .flatExtraFee(BigDecimal.ZERO)
                                .build();

                defaultRateCard.getSlabs().add(defaultSlab);
        }

        @Test
        @DisplayName("Volumetric Weight Formula: (L x W x H) / 5000")
        void testVolumetricWeightCalculation() {
                when(zoneResolverService.getZoneCodeForPincode("110001")).thenReturn("ZONE_NORTH");
                when(zoneResolverService.getZoneCodeForPincode("110002")).thenReturn("ZONE_NORTH");
                when(rateCardRepository.findByCustomerTypeAndMovementTypeAndActiveTrue(CustomerType.B2C,
                                MovementType.INTRA_ZONE))
                                .thenReturn(Optional.of(defaultRateCard));
                when(rateSlabRepository.findMatchingSlab(eq(1L), any(BigDecimal.class)))
                                .thenReturn(Optional.of(defaultSlab));

                QuoteRequest request = new QuoteRequest();
                request.setPickupPincode("110001");
                request.setDropPincode("110002");
                request.setLengthCm(50);
                request.setWidthCm(40);
                request.setHeightCm(30);
                request.setActualWeightKg(new BigDecimal("2.00"));
                request.setCustomerType(CustomerType.B2C);

                QuoteResponse response = pricingEngine.calculateQuote(request);

                assertEquals(new BigDecimal("12.00"), response.getVolumetricWeight());
                assertEquals(new BigDecimal("12.00"), response.getChargeableWeight());
        }

        @Test
        @DisplayName("Chargeable Weight uses Actual Weight when Actual > Volumetric")
        void testActualWeightHigher() {
                when(zoneResolverService.getZoneCodeForPincode("110001")).thenReturn("ZONE_NORTH");
                when(zoneResolverService.getZoneCodeForPincode("110002")).thenReturn("ZONE_NORTH");
                when(rateCardRepository.findByCustomerTypeAndMovementTypeAndActiveTrue(CustomerType.B2C,
                                MovementType.INTRA_ZONE))
                                .thenReturn(Optional.of(defaultRateCard));
                when(rateSlabRepository.findMatchingSlab(eq(1L), any(BigDecimal.class)))
                                .thenReturn(Optional.of(defaultSlab));

                QuoteRequest request = new QuoteRequest();
                request.setPickupPincode("110001");
                request.setDropPincode("110002");
                request.setLengthCm(10);
                request.setWidthCm(10);
                request.setHeightCm(10);
                request.setActualWeightKg(new BigDecimal("8.00"));
                request.setCustomerType(CustomerType.B2C);

                QuoteResponse response = pricingEngine.calculateQuote(request);

                assertEquals(new BigDecimal("0.20"), response.getVolumetricWeight());
                assertEquals(new BigDecimal("8.00"), response.getChargeableWeight());
        }

        @Test
        @DisplayName("COD Surcharge is correctly added when requested")
        void testCodSurcharge() {
                when(zoneResolverService.getZoneCodeForPincode("110001")).thenReturn("ZONE_NORTH");
                when(zoneResolverService.getZoneCodeForPincode("110002")).thenReturn("ZONE_NORTH");
                when(rateCardRepository.findByCustomerTypeAndMovementTypeAndActiveTrue(CustomerType.B2C,
                                MovementType.INTRA_ZONE))
                                .thenReturn(Optional.of(defaultRateCard));
                when(rateSlabRepository.findMatchingSlab(eq(1L), any(BigDecimal.class)))
                                .thenReturn(Optional.of(defaultSlab));

                QuoteRequest request = new QuoteRequest();
                request.setPickupPincode("110001");
                request.setDropPincode("110002");
                request.setLengthCm(10);
                request.setWidthCm(10);
                request.setHeightCm(10);
                request.setActualWeightKg(new BigDecimal("1.00"));
                request.setCod(true);
                request.setCodAmount(new BigDecimal("200.00"));

                QuoteResponse response = pricingEngine.calculateQuote(request);

                assertEquals(new BigDecimal("5.00"), response.getCodSurcharge());
                assertEquals(new BigDecimal("17.00"), response.getTotalCharge());
        }

        @Test
        @DisplayName("Invalid zero weight throws IllegalArgumentException")
        void testInvalidZeroWeight() {
                QuoteRequest request = new QuoteRequest();
                request.setActualWeightKg(BigDecimal.ZERO);
                assertThrows(IllegalArgumentException.class, () -> pricingEngine.calculateQuote(request));
        }
}
