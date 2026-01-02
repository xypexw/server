package com.example.lateserver.service;

import com.realestate.dto.PropertyResponse;
import com.realestate.model.Favorite;
import com.realestate.model.Property;
import com.realestate.model.User;
import com.realestate.repository.FavoriteRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class FavoriteService {
    
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    
    @Transactional
    public void addFavorite(Long userId, Long propertyId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new RuntimeException("Property not found"));
        
        if (favoriteRepository.existsByUserAndProperty(user, property)) {
            throw new RuntimeException("Property already in favorites");
        }
        
        Favorite favorite = Favorite.builder()
            .user(user)
            .property(property)
            .build();
        
        favoriteRepository.save(favorite);
    }
    
    @Transactional
    public void removeFavorite(Long userId, Long propertyId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new RuntimeException("Property not found"));
        
        favoriteRepository.deleteByUserAndProperty(user, property);
    }
    
    @Transactional(readOnly = true)
    public Page<PropertyResponse> getUserFavorites(Long userId, Pageable pageable) {
        return favoriteRepository.findFavoritePropertiesByUserId(userId, pageable)
            .map(PropertyResponse::fromEntity);
    }
    
    @Transactional(readOnly = true)
    public boolean isFavorite(Long userId, Long propertyId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Property property = propertyRepository.findById(propertyId)
            .orElseThrow(() -> new RuntimeException("Property not found"));
        
        return favoriteRepository.existsByUserAndProperty(user, property);
    }
}
