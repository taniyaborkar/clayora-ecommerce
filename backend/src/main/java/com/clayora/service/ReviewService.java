package com.clayora.service;

import com.clayora.dto.request.ReviewRequest;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.ReviewResponse;
import com.clayora.entity.Product;
import com.clayora.entity.Review;
import com.clayora.entity.User;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.ProductRepository;
import com.clayora.repository.ReviewRepository;
import com.clayora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public PageResponse<ReviewResponse> getApprovedByProduct(Long productId, int page, int size) {
        Page<Review> result = reviewRepository
                .findByProductIdAndApprovedTrueOrderByCreatedAtDesc(productId, PageRequest.of(page, size));
        return toPage(result, result.getContent().stream().map(this::toResponse).toList());
    }

    @Transactional
    public ReviewResponse createReview(Long productId, ReviewRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (reviewRepository.existsByProductIdAndUserId(productId, user.getId())) {
            throw new IllegalStateException("You have already reviewed this product.");
        }

        Review review = Review.builder()
                .product(product)
                .user(user)
                .rating(request.getRating())
                .title(request.getTitle())
                .body(request.getBody())
                .approved(false)
                .build();

        return toResponse(reviewRepository.save(review));
    }

    public PageResponse<ReviewResponse> getMyReviews(Long userId, int page, int size) {
        Page<Review> result = reviewRepository
                .findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
        return toPage(result, result.getContent().stream().map(this::toResponse).toList());
    }

    public PageResponse<ReviewResponse> getAdminByProduct(Long productId, int page, int size) {
        Page<Review> result = reviewRepository
                .findByProductIdOrderByCreatedAtDesc(productId, PageRequest.of(page, size));
        return toPage(result, result.getContent().stream().map(this::toResponse).toList());
    }

    @Transactional
    public ReviewResponse approveReview(Long id) {
        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id));
        review.setApproved(true);
        return toResponse(reviewRepository.save(review));
    }

    @Transactional
    public void deleteReview(Long id) {
        reviewRepository.delete(reviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Review not found with id: " + id)));
    }

    private ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .productId(r.getProduct().getId())
                .userId(r.getUser().getId())
                .userFullName(r.getUser().getFullName())
                .rating(r.getRating())
                .title(r.getTitle())
                .body(r.getBody())
                .approved(r.isApproved())
                .createdAt(r.getCreatedAt())
                .build();
    }

    private <T> PageResponse<T> toPage(Page<?> page, List<T> content) {
        return PageResponse.<T>builder()
                .content(content)
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }
}
