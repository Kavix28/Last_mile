package com.logistics.tracker.dto.zone;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ZoneResponse {
    private Long id;
    private String code;
    private String name;
    private String description;
    private boolean active;
    private List<ZoneAreaResponse> areas;
}
