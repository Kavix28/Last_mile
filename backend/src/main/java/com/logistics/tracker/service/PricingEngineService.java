package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.PricingSnapshot;
import com.logistics.tracker.dto.pricing.QuoteRequest;
import com.logistics.tracker.dto.pricing.QuoteResponse;

public interface PricingEngineService {
    QuoteResponse calculateQuote(QuoteRequest request);
    PricingSnapshot createSnapshotFromQuote(QuoteResponse quote);
    PricingSnapshot createSnapshotForOrder(Order order);
}
