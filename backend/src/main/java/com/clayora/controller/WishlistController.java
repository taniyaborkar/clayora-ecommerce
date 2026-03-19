package com.clayora.controller;

import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.WishlistItemResponse;
import com.clayora.entity.User;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.UserRepository;
import com.clayora.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;
    private final UserRepository userRepository;

    // GET /api/wishlist
    @GetMapping("/api/wishlist")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> getMyWishlist(
            Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(ApiResponse.ok("Wishlist retrieved.",
                wishlistService.getMyWishlist(user.getId())));
    }

    // POST /api/wishlist/{productId}
    @PostMapping("/api/wishlist/{productId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<WishlistItemResponse>> add(
            @PathVariable Long productId,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Added to wishlist.",
                        wishlistService.addToWishlist(productId, authentication.getName())));
    }

    // DELETE /api/wishlist/{productId}
    @DeleteMapping("/api/wishlist/{productId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> remove(
            @PathVariable Long productId,
            Authentication authentication) {
        wishlistService.removeFromWishlist(productId, authentication.getName());
        return ResponseEntity.ok(ApiResponse.ok("Removed from wishlist."));
    }

    // GET /api/wishlist/{productId}/check
    @GetMapping("/api/wishlist/{productId}/check")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Boolean>> check(
            @PathVariable Long productId,
            Authentication authentication) {
        User user = resolveUser(authentication);
        return ResponseEntity.ok(ApiResponse.ok("Wishlist check.",
                wishlistService.isWishlisted(productId, user.getId())));
    }

    private User resolveUser(Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found: " + authentication.getName()));
    }
}
