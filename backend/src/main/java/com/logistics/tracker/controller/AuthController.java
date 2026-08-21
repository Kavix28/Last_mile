package com.logistics.tracker.controller;

import com.logistics.tracker.domain.entity.Customer;
import com.logistics.tracker.domain.entity.DeliveryAgent;
import com.logistics.tracker.domain.entity.User;
import com.logistics.tracker.domain.enums.AgentStatus;
import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.UserRole;
import com.logistics.tracker.domain.repository.CustomerRepository;
import com.logistics.tracker.domain.repository.DeliveryAgentRepository;
import com.logistics.tracker.domain.repository.UserRepository;
import com.logistics.tracker.dto.auth.AuthResponse;
import com.logistics.tracker.dto.auth.LoginRequest;
import com.logistics.tracker.dto.auth.RegisterRequest;
import com.logistics.tracker.dto.auth.UserProfileResponse;
import com.logistics.tracker.security.CustomUserPrincipal;
import com.logistics.tracker.security.JwtTokenProvider;
import com.logistics.tracker.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication API", description = "User registration, login, and user profile endpoints")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final DeliveryAgentRepository deliveryAgentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditLogService auditLogService;

    @PostMapping("/register")
    @Operation(summary = "Register new user (Customer, Agent, or Admin)")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email address is already in use: " + request.getEmail());
        }

        User user = User.builder()
                .email(request.getEmail().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(request.getRole())
                .active(true)
                .build();

        User savedUser = userRepository.save(user);
        Long customerId = null;
        Long agentId = null;

        if (request.getRole() == UserRole.CUSTOMER) {
            Customer customer = Customer.builder()
                    .user(savedUser)
                    .companyName(request.getCompanyName())
                    .customerType(request.getCustomerType() != null ? request.getCustomerType() : CustomerType.B2C)
                    .defaultAddress(request.getDefaultAddress())
                    .pincode(request.getPincode())
                    .build();
            Customer savedCustomer = customerRepository.save(customer);
            customerId = savedCustomer.getId();
        } else if (request.getRole() == UserRole.DELIVERY_AGENT) {
            DeliveryAgent agent = DeliveryAgent.builder()
                    .user(savedUser)
                    .vehicleType(request.getVehicleType() != null ? request.getVehicleType() : "Scooter")
                    .active(true)
                    .status(AgentStatus.AVAILABLE)
                    .maxCapacity(10)
                    .currentWorkload(0)
                    .build();
            DeliveryAgent savedAgent = deliveryAgentRepository.save(agent);
            agentId = savedAgent.getId();
        }

        auditLogService.logAction(savedUser.getId(), savedUser.getRole(), "USER_REGISTER", "USER", "Registered new user: " + savedUser.getEmail(), null);

        String token = jwtTokenProvider.generateToken(savedUser.getId(), savedUser.getEmail(), savedUser.getRole());

        AuthResponse response = AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .role(savedUser.getRole())
                .customerId(customerId)
                .agentId(agentId)
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and issue JWT Bearer token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().toLowerCase(), request.getPassword())
        );

        CustomUserPrincipal principal = (CustomUserPrincipal) authentication.getPrincipal();
        User user = principal.getUser();

        Long customerId = customerRepository.findByUserId(user.getId()).map(Customer::getId).orElse(null);
        Long agentId = deliveryAgentRepository.findByUserId(user.getId()).map(DeliveryAgent::getId).orElse(null);

        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail(), user.getRole());

        auditLogService.logAction(user.getId(), user.getRole(), "USER_LOGIN", "USER", "User logged in: " + user.getEmail(), null);

        AuthResponse response = AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .role(user.getRole())
                .customerId(customerId)
                .agentId(agentId)
                .build();

        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<UserProfileResponse> getCurrentUser(@AuthenticationPrincipal CustomUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User user = principal.getUser();
        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
        DeliveryAgent agent = deliveryAgentRepository.findByUserId(user.getId()).orElse(null);

        UserProfileResponse profile = UserProfileResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .role(user.getRole())
                .customerId(customer != null ? customer.getId() : null)
                .customerType(customer != null ? customer.getCustomerType() : null)
                .companyName(customer != null ? customer.getCompanyName() : null)
                .agentId(agent != null ? agent.getId() : null)
                .vehicleType(agent != null ? agent.getVehicleType() : null)
                .agentStatus(agent != null ? agent.getStatus().name() : null)
                .build();

        return ResponseEntity.ok(profile);
    }
}
