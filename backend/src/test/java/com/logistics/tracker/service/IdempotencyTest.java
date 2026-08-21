package com.logistics.tracker.service;

import com.logistics.tracker.controller.OrderController;
import com.logistics.tracker.domain.entity.Customer;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.PackageItem;
import com.logistics.tracker.domain.entity.User;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.PaymentStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.CustomerRepository;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.dto.order.CreateOrderRequest;
import com.logistics.tracker.dto.order.OrderResponse;
import com.logistics.tracker.dto.pricing.QuoteResponse;
import com.logistics.tracker.security.CustomUserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IdempotencyTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private ZoneResolverService zoneResolverService;

    @Mock
    private PricingEngineService pricingEngineService;

    @Mock
    private AuditLogService auditLogService;

    @InjectMocks
    private OrderController orderController;

    private User user;
    private Customer customer;
    private CreateOrderRequest createRequest;
    private Order existingOrder;

    @BeforeEach
    void setUp() {
        user = User.builder().id(1L).email("cust@test.com").role(UserRole.CUSTOMER).fullName("Alice Customer").build();
        customer = Customer.builder().id(10L).user(user).build();

        createRequest = new CreateOrderRequest();
        createRequest.setSenderName("Alice");
        createRequest.setSenderPhone("+15550001111");
        createRequest.setSenderAddress("100 Main St");
        createRequest.setSenderPincode("110001");
        createRequest.setRecipientName("Bob");
        createRequest.setRecipientPhone("+15550002222");
        createRequest.setRecipientAddress("200 Second St");
        createRequest.setRecipientPincode("110016");
        createRequest.setLengthCm(50);
        createRequest.setWidthCm(40);
        createRequest.setHeightCm(30);
        createRequest.setActualWeightKg(new BigDecimal("3.00"));

        PackageItem pkg = PackageItem.builder()
                .lengthCm(50).widthCm(40).heightCm(30)
                .actualWeightKg(new BigDecimal("3.00"))
                .volumetricWeightKg(new BigDecimal("12.00"))
                .chargeableWeightKg(new BigDecimal("12.00"))
                .build();

        existingOrder = Order.builder()
                .id(999L)
                .trackingNumber("LMT-IDEM-" + Math.abs("KEY-12345".hashCode()))
                .customer(customer)
                .senderName("Alice")
                .senderPhone("+15550001111")
                .senderAddress("100 Main St")
                .senderPincode("110001")
                .recipientName("Bob")
                .recipientPhone("+15550002222")
                .recipientAddress("200 Second St")
                .recipientPincode("110016")
                .packageItem(pkg)
                .status(OrderStatus.CREATED)
                .paymentStatus(PaymentStatus.PREPAID)
                .build();
    }

    @Test
    @DisplayName("Duplicate request with same X-Idempotency-Key returns cached existing order")
    void testDuplicateIdempotentRequestReturnsExistingOrder() {
        String key = "KEY-12345";
        String expectedTracking = "LMT-IDEM-" + Math.abs(key.hashCode());

        when(orderRepository.findByTrackingNumber(expectedTracking)).thenReturn(Optional.of(existingOrder));

        CustomUserPrincipal principal = new CustomUserPrincipal(user);
        ResponseEntity<OrderResponse> response = orderController.createOrder(principal, key, createRequest);

        assertEquals(200, response.getStatusCode().value());
        assertEquals(999L, response.getBody().getId());
        assertEquals(expectedTracking, response.getBody().getTrackingNumber());

        // Verify orderRepository.save was NOT called on duplicate request!
        verify(orderRepository, never()).save(any());
    }
}
