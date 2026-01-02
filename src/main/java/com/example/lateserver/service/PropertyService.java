package com.example.lateserver.service;

import com.example.lateserver.dto.PropertyResponse;
import com.example.lateserver.model.Property;
import com.example.lateserver.repository.PropertyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PropertyService {
    
    private final PropertyRepository propertyRepository;
    
    public Page<PropertyResponse> getAllProperties(
        String type,
        String city,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Double minArea,
        Double maxArea,
        Pageable pageable
    ) {
        Property.PropertyType propertyType = type != null ? Property.PropertyType.valueOf(type.toUpperCase()) : null;
        
        return propertyRepository.findByFilters(
            propertyType,
            city,
            minPrice,
            maxPrice,
            minArea,
            maxArea,
            pageable
        ).map(PropertyResponse::fromEntity);
    }
    
    public PropertyResponse getPropertyById(Long id) {
        Property property = propertyRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Property not found"));
        return PropertyResponse.fromEntity(property);
    }
    
    public Page<PropertyResponse> getAvailableProperties(Pageable pageable) {
        return propertyRepository.findByStatus(Property.PropertyStatus.AVAILABLE, pageable)
            .map(PropertyResponse::fromEntity);
    }
}
