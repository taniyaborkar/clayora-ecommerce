package com.clayora.service;

import com.clayora.dto.response.WishlistItemResponse;
import com.clayora.entity.Product;
import com.clayora.entity.ProductStatus;
import com.clayora.entity.User;
import com.clayora.entity.WishlistItem;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.ProductRepository;
import com.clayora.repository.UserRepository;
import com.clayora.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistRepository wishlistRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public List<WishlistItemResponse> getMyWishlist(Long userId) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public WishlistItemResponse addToWishlist(Long productId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

        if (product.getStatus() != ProductStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Product not found with id: " + productId);
        }

        if (wishlistRepository.existsByUserIdAndProductId(user.getId(), productId)) {
            throw new IllegalStateException("Product is already in your wishlist.");
        }

        WishlistItem item = WishlistItem.builder()
                .user(user)
                .product(product)
                .build();

        return toResponse(wishlistRepository.save(item));
    }

    @Transactional
    public void removeFromWishlist(Long productId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));
        wishlistRepository.deleteByUserIdAndProductId(user.getId(), productId);
    }

    public boolean isWishlisted(Long productId, Long userId) {
        return wishlistRepository.existsByUserIdAndProductId(userId, productId);
    }

    private WishlistItemResponse toResponse(WishlistItem item) {
        return WishlistItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .productSlug(item.getProduct().getSlug())
                .thumbnailUrl(item.getProduct().getThumbnailUrl())
                .price(item.getProduct().getPrice())
                .comparePrice(item.getProduct().getComparePrice())
                .addedAt(item.getCreatedAt())
                .build();
    }
}
