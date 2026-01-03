package com.example.lateserver.controller;

import com.example.lateserver.dto.UpdateProfileRequest;
import com.example.lateserver.dto.UserProfileResponse;
import com.example.lateserver.security.UserPrincipal;
import com.example.lateserver.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class UserController {
    
    private final UserService userService;
    
    @GetMapping
    public ResponseEntity<UserProfileResponse> getProfile(
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        UserProfileResponse profile = userService.getUserProfile(
            userPrincipal.getUser().getId()
        );
        return ResponseEntity.ok(profile);
    }
    
    @PutMapping
    public ResponseEntity<UserProfileResponse> updateProfile(
        @RequestBody UpdateProfileRequest request,
        @AuthenticationPrincipal UserPrincipal userPrincipal
    ) {
        UserProfileResponse profile = userService.updateProfile(
            userPrincipal.getUser().getId(),
            request
        );
        return ResponseEntity.ok(profile);
    }
}
