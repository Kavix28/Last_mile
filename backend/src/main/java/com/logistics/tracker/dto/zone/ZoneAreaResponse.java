package com.logistics.tracker.dto.zone;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ZoneAreaResponse {
    private Long id;
    private Long zoneId;
    private String pincode;
    private String areaName;
    private String city;
    private String state;
    private Double latitude;
    private Double longitude;
    private boolean active;
}
