package com.clayora.controller;

import com.clayora.dto.request.UpdateProfileRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.UserProfileResponse;
import com.clayora.entity.User;
import com.clayora.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> getProfile(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(
                ApiResponse.ok("Profile fetched.", userService.getProfile(currentUser.getEmail())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileResponse>> updateProfile(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(
                ApiResponse.ok("Profile updated.", userService.updateProfile(currentUser.getEmail(), request)));
    }
}
