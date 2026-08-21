package com.logistics.tracker.controller;

import com.logistics.tracker.domain.entity.RateCard;
import com.logistics.tracker.domain.entity.RateSlab;
import com.logistics.tracker.domain.repository.RateCardRepository;
import com.logistics.tracker.domain.repository.RateSlabRepository;
import com.logistics.tracker.dto.ratecard.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/rate-cards")
@RequiredArgsConstructor
@Tag(name = "Rate Card Management API", description = "Dynamic B2B/B2C rate cards, weight slabs, and COD surcharge configurations")
public class RateCardController {

    private final RateCardRepository rateCardRepository;
    private final RateSlabRepository rateSlabRepository;

    @GetMapping
    @Operation(summary = "List all rate cards and associated weight slabs")
    public ResponseEntity<List<RateCardResponse>> getAllRateCards() {
        List<RateCard> rateCards = rateCardRepository.findAll();
        List<RateCardResponse> response = rateCards.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create new rate card with weight slabs")
    public ResponseEntity<RateCardResponse> createRateCard(@Valid @RequestBody RateCardRequest request) {
        RateCard rateCard = RateCard.builder()
                .code(request.getCode().toUpperCase())
                .name(request.getName())
                .customerType(request.getCustomerType())
                .movementType(request.getMovementType())
                .baseRate(request.getBaseRate())
                .minWeightKg(request.getMinWeightKg())
                .codSurchargePercentage(request.getCodSurchargePercentage())
                .codMinSurcharge(request.getCodMinSurcharge())
                .active(true)
                .slabs(new ArrayList<>())
                .build();

        if (request.getSlabs() != null && !request.getSlabs().isEmpty()) {
            for (RateSlabRequest slabReq : request.getSlabs()) {
                RateSlab slab = RateSlab.builder()
                        .rateCard(rateCard)
                        .minWeightKg(slabReq.getMinWeightKg())
                        .maxWeightKg(slabReq.getMaxWeightKg())
                        .ratePerKg(slabReq.getRatePerKg())
                        .flatExtraFee(slabReq.getFlatExtraFee())
                        .build();
                rateCard.getSlabs().add(slab);
            }
        }

        RateCard savedCard = rateCardRepository.save(rateCard);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapToResponse(savedCard));
    }

    @PostMapping("/{id}/slabs")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add weight slab to existing rate card")
    public ResponseEntity<RateSlabResponse> addRateSlab(
            @PathVariable Long id,
            @Valid @RequestBody RateSlabRequest request
    ) {
        RateCard rateCard = rateCardRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Rate card not found with ID: " + id));

        RateSlab slab = RateSlab.builder()
                .rateCard(rateCard)
                .minWeightKg(request.getMinWeightKg())
                .maxWeightKg(request.getMaxWeightKg())
                .ratePerKg(request.getRatePerKg())
                .flatExtraFee(request.getFlatExtraFee())
                .build();

        RateSlab savedSlab = rateSlabRepository.save(slab);

        RateSlabResponse response = RateSlabResponse.builder()
                .id(savedSlab.getId())
                .rateCardId(rateCard.getId())
                .minWeightKg(savedSlab.getMinWeightKg())
                .maxWeightKg(savedSlab.getMaxWeightKg())
                .ratePerKg(savedSlab.getRatePerKg())
                .flatExtraFee(savedSlab.getFlatExtraFee())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    private RateCardResponse mapToResponse(RateCard card) {
        List<RateSlabResponse> slabs = card.getSlabs().stream()
                .map(s -> RateSlabResponse.builder()
                        .id(s.getId())
                        .rateCardId(card.getId())
                        .minWeightKg(s.getMinWeightKg())
                        .maxWeightKg(s.getMaxWeightKg())
                        .ratePerKg(s.getRatePerKg())
                        .flatExtraFee(s.getFlatExtraFee())
                        .build())
                .collect(Collectors.toList());

        return RateCardResponse.builder()
                .id(card.getId())
                .code(card.getCode())
                .name(card.getName())
                .customerType(card.getCustomerType())
                .movementType(card.getMovementType())
                .baseRate(card.getBaseRate())
                .minWeightKg(card.getMinWeightKg())
                .codSurchargePercentage(card.getCodSurchargePercentage())
                .codMinSurcharge(card.getCodMinSurcharge())
                .active(card.isActive())
                .slabs(slabs)
                .build();
    }
}
