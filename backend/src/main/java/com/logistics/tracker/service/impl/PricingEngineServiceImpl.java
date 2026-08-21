package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.PricingSnapshot;
import com.logistics.tracker.domain.entity.RateCard;
import com.logistics.tracker.domain.entity.RateSlab;
import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.MovementType;
import com.logistics.tracker.domain.repository.RateCardRepository;
import com.logistics.tracker.domain.repository.RateSlabRepository;
import com.logistics.tracker.dto.pricing.QuoteRequest;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.service.PricingEngineService;
import com.logistics.tracker.service.ZoneResolverService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PricingEngineServiceImpl implements PricingEngineService {

    private final ZoneResolverService zoneResolverService;
    private final RateCardRepository rateCardRepository;
    private final RateSlabRepository rateSlabRepository;

    @Override
    public QuoteResponse calculateQuote(QuoteRequest request) {
        if (request.getActualWeightKg() == null || request.getActualWeightKg().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Actual weight must be greater than zero");
        }
        if (request.getLengthCm() <= 0 || request.getWidthCm() <= 0 || request.getHeightCm() <= 0) {
            throw new IllegalArgumentException("Package dimensions must be positive non-zero values");
        }

        // 1. Calculate Volumetric Weight: (L x W x H) / 5000
        double volWeightVal = (request.getLengthCm() * request.getWidthCm() * request.getHeightCm()) / 5000.0;
        BigDecimal volumetricWeight = BigDecimal.valueOf(volWeightVal).setScale(2, RoundingMode.HALF_UP);

        // 2. Chargeable Weight: MAX(actualWeight, volumetricWeight)
        BigDecimal chargeableWeight = request.getActualWeightKg().max(volumetricWeight);

        // 3. Determine Zones and Movement Type
        String pickupZone = zoneResolverService.getZoneCodeForPincode(request.getPickupPincode());
        String dropZone = zoneResolverService.getZoneCodeForPincode(request.getDropPincode());
        MovementType movementType = pickupZone.equalsIgnoreCase(dropZone) ? MovementType.INTRA_ZONE : MovementType.INTER_ZONE;

        CustomerType customerType = request.getCustomerType() != null ? request.getCustomerType() : CustomerType.B2C;

        // 4. Rate Card Lookup
        RateCard rateCard = rateCardRepository.findByCustomerTypeAndMovementTypeAndActiveTrue(customerType, movementType)
                .orElseGet(() -> rateCardRepository.findAll().stream()
                        .filter(rc -> rc.isActive() && rc.getMovementType() == movementType)
                        .findFirst()
                        .orElseThrow(() -> new IllegalStateException("No active rate card found for " + customerType + " / " + movementType)));

        // 5. Weight Slab Lookup
        RateSlab slab = rateSlabRepository.findMatchingSlab(rateCard.getId(), chargeableWeight)
                .orElseGet(() -> {
                    // Fallback to highest slab or default calculation
                    if (!rateCard.getSlabs().isEmpty()) {
                        return rateCard.getSlabs().get(rateCard.getSlabs().size() - 1);
                    }
                    return RateSlab.builder()
                            .minWeightKg(BigDecimal.ZERO)
                            .maxWeightKg(new BigDecimal("9999"))
                            .ratePerKg(new BigDecimal("2.00"))
                            .flatExtraFee(BigDecimal.ZERO)
                            .build();
                });

        // 6. Base Charge = baseRate + (chargeableWeight * ratePerKg) + flatExtraFee
        BigDecimal weightCharge = chargeableWeight.multiply(slab.getRatePerKg());
        BigDecimal baseCharge = rateCard.getBaseRate().add(weightCharge).add(slab.getFlatExtraFee()).setScale(2, RoundingMode.HALF_UP);

        // 7. COD Surcharge
        BigDecimal codSurcharge = BigDecimal.ZERO;
        if (request.isCod() && request.getCodAmount() != null && request.getCodAmount().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal percentageSurcharge = request.getCodAmount()
                    .multiply(rateCard.getCodSurchargePercentage())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            codSurcharge = percentageSurcharge.max(rateCard.getCodMinSurcharge());
        }

        // 8. Total Charge
        BigDecimal totalCharge = baseCharge.add(codSurcharge).setScale(2, RoundingMode.HALF_UP);

        return QuoteResponse.builder()
                .quoteId("QT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .pickupZone(pickupZone)
                .dropZone(dropZone)
                .movementType(movementType)
                .actualWeight(request.getActualWeightKg().setScale(2, RoundingMode.HALF_UP))
                .volumetricWeight(volumetricWeight)
                .chargeableWeight(chargeableWeight)
                .rateCard(rateCard.getCode())
                .baseCharge(baseCharge)
                .codSurcharge(codSurcharge)
                .totalCharge(totalCharge)
                .currency("USD")
                .expiresAt(LocalDateTime.now().plusHours(2))
                .build();
    }

    @Override
    public PricingSnapshot createSnapshotFromQuote(QuoteResponse quote) {
        return PricingSnapshot.builder()
                .quoteId(quote.getQuoteId())
                .rateCardCode(quote.getRateCard())
                .rateCardName("Rate Card " + quote.getRateCard())
                .pickupZoneCode(quote.getPickupZone())
                .dropZoneCode(quote.getDropZone())
                .movementType(quote.getMovementType())
                .actualWeightKg(quote.getActualWeight())
                .volumetricWeightKg(quote.getVolumetricWeight())
                .chargeableWeightKg(quote.getChargeableWeight())
                .baseCharge(quote.getBaseCharge())
                .codSurcharge(quote.getCodSurcharge())
                .totalCharge(quote.getTotalCharge())
                .currency(quote.getCurrency() != null ? quote.getCurrency() : "USD")
                .capturedAt(LocalDateTime.now())
                .build();
    }

    @Override
    public PricingSnapshot createSnapshotForOrder(Order order) {
        QuoteRequest request = new QuoteRequest();
        request.setPickupPincode(order.getSenderPincode());
        request.setDropPincode(order.getRecipientPincode());
        request.setLengthCm(order.getPackageItem().getLengthCm());
        request.setWidthCm(order.getPackageItem().getWidthCm());
        request.setHeightCm(order.getPackageItem().getHeightCm());
        request.setActualWeightKg(order.getPackageItem().getActualWeightKg());
        request.setCustomerType(order.getCustomer().getCustomerType());
        request.setCod(order.isCod());
        request.setCodAmount(order.getCodAmount());

        QuoteResponse quote = calculateQuote(request);
        return createSnapshotFromQuote(quote);
    }
}
