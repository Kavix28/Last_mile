package com.logistics.tracker.service;

import com.logistics.tracker.domain.entity.ZoneArea;

import java.util.Optional;

public interface ZoneResolverService {
    Optional<ZoneArea> resolvePincode(String pincode);
    String getZoneCodeForPincode(String pincode);
    boolean isSameZone(String pickupPincode, String dropPincode);
}
