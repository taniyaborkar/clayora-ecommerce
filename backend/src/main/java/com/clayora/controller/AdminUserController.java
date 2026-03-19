package com.clayora.controller;

import com.clayora.dto.request.SetRoleRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.UserSummaryResponse;
import com.clayora.entity.Role;
import com.clayora.service.AdminUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    // GET /api/admin/users
    @GetMapping("/api/admin/users")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<UserSummaryResponse>>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) Boolean blocked,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved.",
                adminUserService.getAll(search, role, blocked, page, size)));
    }

    // GET /api/admin/users/{id}
    @GetMapping("/api/admin/users/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("User retrieved.", adminUserService.getById(id)));
    }

    // PATCH /api/admin/users/{id}/block?blocked=true|false
    @PatchMapping("/api/admin/users/{id}/block")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> setBlocked(
            @PathVariable Long id,
            @RequestParam boolean blocked) {
        return ResponseEntity.ok(ApiResponse.ok(
                blocked ? "User blocked." : "User unblocked.",
                adminUserService.setBlocked(id, blocked)));
    }

    // PATCH /api/admin/users/{id}/role
    @PatchMapping("/api/admin/users/{id}/role")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> setRole(
            @PathVariable Long id,
            @Valid @RequestBody SetRoleRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Role updated.", adminUserService.setRole(id, request)));
    }
}
