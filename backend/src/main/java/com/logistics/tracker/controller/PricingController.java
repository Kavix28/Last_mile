package com.logistics.tracker.controller;

import com.logistics.tracker.dto.pricing.QuoteRequest;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.service.PricingEngineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/pricing")
@RequiredArgsConstructor
@Tag(name = "Pricing Engine API", description = "Live delivery pricing quotes, volumetric weight calculations, and rate card evaluations")
public class PricingController {

    private final PricingEngineService pricingEngineService;

    @PostMapping("/quotes")
    @Operation(summary = "Calculate volumetric weight and live pricing quote")
    public ResponseEntity<QuoteResponse> getQuote(@Valid @RequestBody QuoteRequest request) {
        QuoteResponse quote = pricingEngineService.calculateQuote(request);
        return ResponseEntity.ok(quote);
    }
}
