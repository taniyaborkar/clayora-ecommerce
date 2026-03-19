package com.clayora.controller;

import com.clayora.dto.request.ReviewRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.ReviewResponse;
import com.clayora.entity.User;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.UserRepository;
import com.clayora.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;
    private final UserRepository userRepository;

    // GET /api/products/{productId}/reviews — public
    @GetMapping("/api/products/{productId}/reviews")
    public ResponseEntity<ApiResponse<PageResponse<ReviewResponse>>> getApproved(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok("Reviews retrieved.",
                reviewService.getApprovedByProduct(productId, page, size)));
    }

    // POST /api/products/{productId}/reviews — authenticated
    @PostMapping("/api/products/{productId}/reviews")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<ReviewResponse>> create(
            @PathVariable Long productId,
            @Valid @RequestBody ReviewRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Review submitted.",
                        reviewService.createReview(productId, request, authentication.getName())));
    }

    // GET /api/reviews/my — authenticated
    @GetMapping("/api/reviews/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<PageResponse<ReviewResponse>>> getMyReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found: " + authentication.getName()));
        return ResponseEntity.ok(ApiResponse.ok("My reviews retrieved.",
                reviewService.getMyReviews(user.getId(), page, size)));
    }

    // GET /api/admin/reviews?productId= — admin
    @GetMapping("/api/admin/reviews")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<ReviewResponse>>> getAdminByProduct(
            @RequestParam Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok("Reviews retrieved.",
                reviewService.getAdminByProduct(productId, page, size)));
    }

    // PATCH /api/admin/reviews/{id}/approve — admin
    @PatchMapping("/api/admin/reviews/{id}/approve")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ReviewResponse>> approve(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Review approved.", reviewService.approveReview(id)));
    }

    // DELETE /api/admin/reviews/{id} — admin
    @DeleteMapping("/api/admin/reviews/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        reviewService.deleteReview(id);
        return ResponseEntity.ok(ApiResponse.ok("Review deleted."));
    }
}
