package com.logistics.tracker.domain.entity;

import com.logistics.tracker.domain.enums.OrderStatus;
import com.logistics.tracker.domain.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders", indexes = {
    @Index(name = "idx_orders_tracking_num", columnList = "trackingNumber"),
    @Index(name = "idx_orders_status", columnList = "status"),
    @Index(name = "idx_orders_customer", columnList = "customer_id"),
    @Index(name = "idx_orders_agent", columnList = "assigned_agent_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String trackingNumber;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, length = 100)
    private String senderName;

    @Column(nullable = false, length = 20)
    private String senderPhone;

    @Column(nullable = false, length = 255)
    private String senderAddress;

    @Column(nullable = false, length = 10)
    private String senderPincode;

    @Column(nullable = false, length = 20)
    private String pickupZoneCode;

    @Column(nullable = false, length = 100)
    private String recipientName;

    @Column(nullable = false, length = 20)
    private String recipientPhone;

    @Column(nullable = false, length = 255)
    private String recipientAddress;

    @Column(nullable = false, length = 10)
    private String recipientPincode;

    @Column(nullable = false, length = 20)
    private String dropZoneCode;

    @Column(nullable = false)
    private boolean isCod = false;

    @Column(precision = 10, scale = 2)
    private BigDecimal codAmount;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @JoinColumn(name = "package_id")
    private PackageItem packageItem;

    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @JoinColumn(name = "pricing_snapshot_id")
    private PricingSnapshot pricingSnapshot;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status = OrderStatus.CREATED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private PaymentStatus paymentStatus = PaymentStatus.PREPAID;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "assigned_agent_id")
    private DeliveryAgent assignedAgent;

    @Column(nullable = false)
    private int currentAttemptCount = 0;

    @Version
    private Long version;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
