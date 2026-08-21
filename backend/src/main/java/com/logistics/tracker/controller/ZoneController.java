package com.logistics.tracker.controller;

import com.logistics.tracker.domain.entity.Zone;
import com.logistics.tracker.domain.entity.ZoneArea;
import com.logistics.tracker.domain.repository.ZoneAreaRepository;
import com.logistics.tracker.domain.repository.ZoneRepository;
import com.logistics.tracker.dto.zone.ZoneAreaRequest;
import com.logistics.tracker.dto.zone.ZoneAreaResponse;
import com.logistics.tracker.dto.zone.ZoneRequest;
import com.logistics.tracker.dto.zone.ZoneResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/zones")
@RequiredArgsConstructor
@Tag(name = "Zone Engine API", description = "Zone & ZoneArea postal code mapping configuration")
public class ZoneController {

    private final ZoneRepository zoneRepository;
    private final ZoneAreaRepository zoneAreaRepository;

    @GetMapping
    @Operation(summary = "List all zones and their area postal code mappings")
    public ResponseEntity<List<ZoneResponse>> getAllZones() {
        List<Zone> zones = zoneRepository.findAll();
        List<ZoneResponse> response = zones.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create new logistics zone")
    public ResponseEntity<ZoneResponse> createZone(@Valid @RequestBody ZoneRequest request) {
        if (zoneRepository.existsByCode(request.getCode())) {
            throw new IllegalArgumentException("Zone code already exists: " + request.getCode());
        }

        Zone zone = Zone.builder()
                .code(request.getCode().toUpperCase())
                .name(request.getName())
                .description(request.getDescription())
                .active(request.isActive())
                .build();

        Zone savedZone = zoneRepository.save(zone);
        return ResponseEntity.status(HttpStatus.CREATED).body(mapToResponse(savedZone));
    }

    @PostMapping("/{id}/areas")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add pincode area mapping to existing zone")
    public ResponseEntity<ZoneAreaResponse> addZoneArea(
            @PathVariable Long id,
            @Valid @RequestBody ZoneAreaRequest request
    ) {
        Zone zone = zoneRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Zone not found with ID: " + id));

        ZoneArea area = ZoneArea.builder()
                .zone(zone)
                .pincode(request.getPincode())
                .areaName(request.getAreaName())
                .city(request.getCity())
                .state(request.getState())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .active(true)
                .build();

        ZoneArea savedArea = zoneAreaRepository.save(area);

        ZoneAreaResponse response = ZoneAreaResponse.builder()
                .id(savedArea.getId())
                .zoneId(zone.getId())
                .pincode(savedArea.getPincode())
                .areaName(savedArea.getAreaName())
                .city(savedArea.getCity())
                .state(savedArea.getState())
                .latitude(savedArea.getLatitude())
                .longitude(savedArea.getLongitude())
                .active(savedArea.isActive())
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    private ZoneResponse mapToResponse(Zone zone) {
        List<ZoneAreaResponse> areas = zone.getAreas().stream()
                .map(a -> ZoneAreaResponse.builder()
                        .id(a.getId())
                        .zoneId(zone.getId())
                        .pincode(a.getPincode())
                        .areaName(a.getAreaName())
                        .city(a.getCity())
                        .state(a.getState())
                        .latitude(a.getLatitude())
                        .longitude(a.getLongitude())
                        .active(a.isActive())
                        .build())
                .collect(Collectors.toList());

        return ZoneResponse.builder()
                .id(zone.getId())
                .code(zone.getCode())
                .name(zone.getName())
                .description(zone.getDescription())
                .active(zone.isActive())
                .areas(areas)
                .build();
    }
}
