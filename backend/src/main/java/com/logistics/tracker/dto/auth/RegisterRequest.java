package com.logistics.tracker.dto.auth;

import com.logistics.tracker.domain.enums.CustomerType;
import com.logistics.tracker.domain.enums.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private String phone;

    @NotNull(message = "Role is required")
    private UserRole role;

    // Optional customer details
    private String companyName;
    private CustomerType customerType; // B2B or B2C
    private String defaultAddress;
    private String pincode;

    // Optional agent details
    private String vehicleType;
}
