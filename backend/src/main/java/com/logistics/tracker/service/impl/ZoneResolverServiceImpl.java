package com.logistics.tracker.service.impl;

import com.logistics.tracker.domain.entity.ZoneArea;
import com.logistics.tracker.domain.repository.ZoneAreaRepository;
import com.logistics.tracker.service.ZoneResolverService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ZoneResolverServiceImpl implements ZoneResolverService {

    private final ZoneAreaRepository zoneAreaRepository;

    @Override
    public Optional<ZoneArea> resolvePincode(String pincode) {
        if (pincode == null || pincode.trim().isEmpty()) {
            return Optional.empty();
        }
        return zoneAreaRepository.findFirstByPincodeAndActiveTrue(pincode.trim());
    }

    @Override
    public String getZoneCodeForPincode(String pincode) {
        return resolvePincode(pincode)
                .map(area -> area.getZone().getCode())
                .orElse("DEFAULT_ZONE");
    }

    @Override
    public boolean isSameZone(String pickupPincode, String dropPincode) {
        String pickupZone = getZoneCodeForPincode(pickupPincode);
        String dropZone = getZoneCodeForPincode(dropPincode);
        return pickupZone.equalsIgnoreCase(dropZone);
    }
}
