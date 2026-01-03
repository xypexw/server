package com.example.lateserver.controller;

import com.example.lateserver.dto.UserProfileResponse;
import com.example.lateserver.exception.ResourceNotFoundException;
import com.example.lateserver.exception.UnauthorizedException;
import com.example.lateserver.model.User;
import com.example.lateserver.repository.UserRepository;
import com.example.lateserver.security.UserPrincipal;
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
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;

    // Check if user is admin
    private void checkAdmin(UserPrincipal userPrincipal) {
        if (userPrincipal.getUser().getRole() != User.Role.ADMIN) {
            throw new UnauthorizedException("Admin access required");
        }
    }

    // Get all users
    @GetMapping("/users")
    public ResponseEntity<Page<UserProfileResponse>> getAllUsers(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String role
    ) {
        checkAdmin(userPrincipal);
        
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<User> users;
        
        if (role != null && !role.isEmpty()) {
            users = userRepository.findByRole(User.Role.valueOf(role.toUpperCase()), pageable);
        } else {
            users = userRepository.findAll(pageable);
        }
        
        return ResponseEntity.ok(users.map(UserProfileResponse::fromEntity));
    }

    // Update user role
    @PatchMapping("/users/{userId}/role")
    public ResponseEntity<UserProfileResponse> updateUserRole(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @PathVariable Long userId,
            @RequestParam String role
    ) {
        checkAdmin(userPrincipal);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Prevent changing own role
        if (user.getId().equals(userPrincipal.getUser().getId())) {
            throw new UnauthorizedException("Cannot change your own role");
        }
        
        user.setRole(User.Role.valueOf(role.toUpperCase()));
        user = userRepository.save(user);
        
        return ResponseEntity.ok(UserProfileResponse.fromEntity(user));
    }

    // Get dashboard stats
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats(
            @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        checkAdmin(userPrincipal);
        
        long totalUsers = userRepository.count();
        long totalAgents = userRepository.countByRole(User.Role.AGENT);
        long totalAdmins = userRepository.countByRole(User.Role.ADMIN);
        
        return ResponseEntity.ok(Map.of(
                "totalUsers", totalUsers,
                "totalAgents", totalAgents,
                "totalAdmins", totalAdmins,
                "regularUsers", totalUsers - totalAgents - totalAdmins
        ));
    }
}
