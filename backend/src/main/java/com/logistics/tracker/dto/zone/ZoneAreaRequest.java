package com.logistics.tracker.dto.zone;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ZoneAreaRequest {
    @NotBlank(message = "Pincode is required")
    private String pincode;

    @NotBlank(message = "Area name is required")
    private String areaName;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    private Double latitude;
    private Double longitude;
}
