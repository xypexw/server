package com.example.lateserver.controller;

import com.example.lateserver.dto.PropertyResponse;
import com.example.lateserver.security.UserPrincipal;
import com.example.lateserver.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {
    
    private final FavoriteService favoriteService;
    // property ID API
    @PostMapping("/{propertyId}")
    public ResponseEntity<Map<String, String>> addFavorite(
        @PathVariable Long propertyId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        favoriteService.addFavorite(userPrincipal.getUser().getId(), propertyId);
        return ResponseEntity.ok(Map.of("message", "Property added to favorites"));
    }
    
    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Map<String, String>> removeFavorite(
        @PathVariable Long propertyId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        favoriteService.removeFavorite(userPrincipal.getUser().getId(), propertyId);
        return ResponseEntity.ok(Map.of("message", "Property removed from favorites"));
    }
    
    @GetMapping
    public ResponseEntity<Page<PropertyResponse>> getUserFavorites(
        @AuthenticationPrincipal UserPrincipal userPrincipal,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<PropertyResponse> favorites = favoriteService.getUserFavorites(
            userPrincipal.getUser().getId(), 
            pageable
        );
        return ResponseEntity.ok(favorites);
    }
    
    @GetMapping("/check/{propertyId}")
    public ResponseEntity<Map<String, Boolean>> checkFavorite(
        @PathVariable Long propertyId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        boolean isFavorite = favoriteService.isFavorite(
            userPrincipal.getUser().getId(), 
            propertyId
        );
        return ResponseEntity.ok(Map.of("isFavorite", isFavorite));
    }
}
