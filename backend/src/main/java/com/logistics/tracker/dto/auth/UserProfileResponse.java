package com.logistics.tracker.dto.auth;

import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserProfileResponse {
    private Long id;
    private String email;
    private String fullName;
    private String phone;
    private UserRole role;
    private Long customerId;
    private CustomerType customerType;
    private String companyName;
    private Long agentId;
    private String vehicleType;
    private String agentStatus;
}
