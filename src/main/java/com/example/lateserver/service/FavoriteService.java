package com.example.lateserver.service;

import com.example.lateserver.dto.PropertyResponse;
import com.example.lateserver.model.Favorite;
import com.example.lateserver.model.Property;
import com.example.lateserver.model.User;
import com.example.lateserver.repository.FavoriteRepository;
import com.example.lateserver.repository.PropertyRepository;
import com.example.lateserver.repository.UserRepository;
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
        // Viết ngắn gọn bằng orElseThrow
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        // Dùng exists cho nhanh, không cần kéo cả object Favorite lên
        if (favoriteRepository.existsByUserAndProperty(user, property)) {
            throw new RuntimeException("Property already in favorites");
        }

        Favorite favorite = Favorite.builder().user(user).property(property).build();
        favoriteRepository.save(favorite);
    }

    @Transactional
    public void removeFavorite(Long userId, Long propertyId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));

        // Tìm thấy thì xóa, không thấy thì thôi, tránh lỗi xóa hụt
        favoriteRepository.findByUserAndProperty(user, property)
                .ifPresent(favoriteRepository::delete);
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponse> getUserFavorites(Long userId, Pageable pageable) {
        return favoriteRepository.findFavoritePropertiesByUserId(userId, pageable).map(PropertyResponse::fromEntity);
    }

    @Transactional(readOnly = true)
    public boolean isFavorite(Long userId, Long propertyId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new RuntimeException("Property not found"));
        return favoriteRepository.existsByUserAndProperty(user, property);
    }

}