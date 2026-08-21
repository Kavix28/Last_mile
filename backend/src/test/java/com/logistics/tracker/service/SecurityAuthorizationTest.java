package com.logistics.tracker.service;

import com.logistics.tracker.controller.AgentController;
import com.logistics.tracker.controller.OrderController;
import com.logistics.tracker.domain.entity.Customer;
import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.Order;
import com.logistics.tracker.domain.entity.User;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.CustomerRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.domain.repository.OrderRepository;
import com.logistics.tracker.dto.agent.AgentLocationRequest;
import com.logistics.tracker.dto.order.StatusUpdateRequest;
import com.logistics.tracker.security.CustomUserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.access.AccessDeniedException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SecurityAuthorizationTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private DeliveryAgentRepository deliveryAgentRepository;

    @Mock
    private FailedDeliveryService failedDeliveryService;

    @Mock
    private OrderStateMachineService orderStateMachineService;

    @InjectMocks
    private OrderController orderController;

    @InjectMocks
    private AgentController agentController;

    private User customerAUser;
    private Customer customerA;
    private User customerBUser;
    private Customer customerB;

    private User agentAUser;
    private DeliveryAgent agentA;
    private User agentBUser;
    private DeliveryAgent agentB;

    private Order orderCustomerA;

    @BeforeEach
    void setUp() {
        customerAUser = User.builder().id(1L).email("custA@test.com").role(UserRole.CUSTOMER).build();
        customerA = Customer.builder().id(10L).user(customerAUser).build();

        customerBUser = User.builder().id(2L).email("custB@test.com").role(UserRole.CUSTOMER).build();
        customerB = Customer.builder().id(20L).user(customerBUser).build();

        agentAUser = User.builder().id(3L).email("agentA@test.com").role(UserRole.DELIVERY_AGENT).build();
        agentA = DeliveryAgent.builder().id(30L).user(agentAUser).status(AgentStatus.AVAILABLE).build();

        agentBUser = User.builder().id(4L).email("agentB@test.com").role(UserRole.DELIVERY_AGENT).build();
        agentB = DeliveryAgent.builder().id(40L).user(agentBUser).status(AgentStatus.AVAILABLE).build();

        orderCustomerA = Order.builder()
                .id(100L)
                .trackingNumber("LMT-CUST-A")
                .customer(customerA)
                .assignedAgent(agentA)
                .status(OrderStatus.ASSIGNED)
                .build();
    }

    @Test
    @DisplayName("Customer B accessing Customer A's order throws AccessDeniedException")
    void testCustomerCrossOrderAccessDenied() {
        when(orderRepository.findById(100L)).thenReturn(Optional.of(orderCustomerA));
        when(customerRepository.findByUserId(2L)).thenReturn(Optional.of(customerB));

        CustomUserPrincipal principalB = new CustomUserPrincipal(customerBUser);

        assertThrows(AccessDeniedException.class, () -> orderController.getOrderById(100L, principalB));
    }

    @Test
    @DisplayName("Customer attempting direct delivery status update throws AccessDeniedException")
    void testCustomerDirectStatusUpdateDenied() {
        when(orderRepository.findById(100L)).thenReturn(Optional.of(orderCustomerA));

        CustomUserPrincipal principalA = new CustomUserPrincipal(customerAUser);
        StatusUpdateRequest req = new StatusUpdateRequest();
        req.setNewStatus(OrderStatus.DELIVERED);

        assertThrows(AccessDeniedException.class, () -> orderController.updateOrderStatus(100L, req, principalA));
    }

    @Test
    @DisplayName("Agent B updating Agent A's assigned order status throws AccessDeniedException")
    void testAgentCrossOrderUpdateDenied() {
        when(orderRepository.findById(100L)).thenReturn(Optional.of(orderCustomerA));
        when(deliveryAgentRepository.findByUserId(4L)).thenReturn(Optional.of(agentB));

        CustomUserPrincipal principalAgentB = new CustomUserPrincipal(agentBUser);
        StatusUpdateRequest req = new StatusUpdateRequest();
        req.setNewStatus(OrderStatus.PICKED_UP);

        assertThrows(AccessDeniedException.class, () -> orderController.updateOrderStatus(100L, req, principalAgentB));
    }

    @Test
    @DisplayName("Agent B updating Agent A's location telemetry throws AccessDeniedException")
    void testAgentCrossLocationUpdateDenied() {
        when(deliveryAgentRepository.findById(30L)).thenReturn(Optional.of(agentA));

        CustomUserPrincipal principalAgentB = new CustomUserPrincipal(agentBUser);
        AgentLocationRequest req = new AgentLocationRequest();
        req.setLatitude(28.6304);
        req.setLongitude(77.2177);

        assertThrows(AccessDeniedException.class, () -> agentController.updateLocation(30L, req, principalAgentB));
    }
}
