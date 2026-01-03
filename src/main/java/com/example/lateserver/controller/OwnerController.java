package com.example.lateserver.controller;

import com.example.lateserver.dto.*;
import com.example.lateserver.security.UserPrincipal;
import com.example.lateserver.service.OwnerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/owner")
@RequiredArgsConstructor
public class OwnerController {
    
    private final OwnerService ownerService;
    
    // ============ DASHBOARD ============
    
    @GetMapping("/dashboard")
    public ResponseEntity<DashboardResponse> getDashboard(
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        DashboardResponse dashboard = ownerService.getDashboard(userPrincipal.getUser().getId());
        return ResponseEntity.ok(dashboard);
    }
    
    // ============ PROPERTY MANAGEMENT ============
    
    @PostMapping("/properties")
    public ResponseEntity<PropertyResponse> createProperty(
        @Valid @RequestBody PropertyRequest request,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        PropertyResponse property = ownerService.createProperty(
            userPrincipal.getUser().getId(),
            request
        );
        return ResponseEntity.ok(property);
    }
    
    @GetMapping("/properties")
    public ResponseEntity<Page<PropertyResponse>> getMyProperties(
        @AuthenticationPrincipal UserPrincipal userPrincipal,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<PropertyResponse> properties = ownerService.getOwnerProperties(
            userPrincipal.getUser().getId(),
            status,
            pageable
        );
        return ResponseEntity.ok(properties);
    }
    
    @GetMapping("/properties/{propertyId}")
    public ResponseEntity<PropertyResponse> getMyProperty(
        @PathVariable Long propertyId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        PropertyResponse property = ownerService.getOwnerProperty(
            propertyId,
            userPrincipal.getUser().getId()
        );
        return ResponseEntity.ok(property);
    }
    
    @PutMapping("/properties/{propertyId}")
    public ResponseEntity<PropertyResponse> updateProperty(
        @PathVariable Long propertyId,
        @Valid @RequestBody PropertyRequest request,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        PropertyResponse property = ownerService.updateProperty(
            propertyId,
            userPrincipal.getUser().getId(),
            request
        );
        return ResponseEntity.ok(property);
    }
    
    @DeleteMapping("/properties/{propertyId}")
    public ResponseEntity<Map<String, String>> deleteProperty(
        @PathVariable Long propertyId,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        ownerService.deleteProperty(propertyId, userPrincipal.getUser().getId());
        return ResponseEntity.ok(Map.of("message", "Property deleted successfully"));
    }
    
    @PatchMapping("/properties/{propertyId}/status")
    public ResponseEntity<PropertyResponse> updatePropertyStatus(
        @PathVariable Long propertyId,
        @RequestParam String status,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        PropertyResponse property = ownerService.updatePropertyStatus(
            propertyId,
            userPrincipal.getUser().getId(),
            status
        );
        return ResponseEntity.ok(property);
    }
    
    // ============ BOOKING MANAGEMENT ============
    
    @GetMapping("/bookings")
    public ResponseEntity<Page<BookingResponse>> getPropertyBookings(
        @AuthenticationPrincipal UserPrincipal userPrincipal,
        @RequestParam(required = false) Long propertyId,
        @RequestParam(required = false) String status,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<BookingResponse> bookings = ownerService.getOwnerBookings(
            userPrincipal.getUser().getId(),
            propertyId,
            status,
            pageable
        );
        return ResponseEntity.ok(bookings);
    }
    
    @PatchMapping("/bookings/{bookingId}/status")
    public ResponseEntity<BookingResponse> updateBookingStatus(
        @PathVariable Long bookingId,
        @RequestParam String status,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        BookingResponse booking = ownerService.updateBookingStatus(
            bookingId,
            userPrincipal.getUser().getId(),
            status
        );
        return ResponseEntity.ok(booking);
    }
}
