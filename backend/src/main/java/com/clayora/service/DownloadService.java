package com.clayora.service;

import com.clayora.dto.response.DownloadTokenResponse;
import com.clayora.entity.DownloadToken;
import com.clayora.entity.Order;
import com.clayora.entity.OrderItem;
import com.clayora.entity.User;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.DownloadTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DownloadService {

    private final DownloadTokenRepository downloadTokenRepository;

    /**
     * Idempotent: creates a new token for each order item that has a digital file.
     * If a valid (non-expired) token already exists for an item, it is kept unchanged.
     * Expired tokens are deleted and replaced.
     */
    @Transactional
    public void generateOrRefreshTokens(Order order, User user) {
        for (OrderItem item : order.getItems()) {
            // Skip items with no product reference or no digital file
            if (item.getProduct() == null || !StringUtils.hasText(item.getProduct().getDigitalFileUrl())) {
                continue;
            }

            Optional<DownloadToken> existing = downloadTokenRepository.findByOrderItemId(item.getId());

            if (existing.isPresent() && existing.get().getExpiresAt().isAfter(LocalDateTime.now())) {
                continue;   // valid token exists — nothing to do
            }

            // Delete expired token if present
            existing.ifPresent(downloadTokenRepository::delete);

            // Create fresh token
            DownloadToken token = DownloadToken.builder()
                    .token(UUID.randomUUID().toString().replace("-", ""))
                    .orderItem(item)
                    .user(user)
                    .downloadsUsed(0)
                    .maxDownloads(item.getProduct().getDownloadLimit())
                    .expiresAt(LocalDateTime.now().plusDays(7))
                    .build();

            downloadTokenRepository.save(token);
        }
    }

    /** Returns token DTO for a given order item, or null if none exists. */
    public DownloadTokenResponse findTokenForItem(Long orderItemId) {
        return downloadTokenRepository.findByOrderItemId(orderItemId)
                .map(this::toResponse)
                .orElse(null);
    }

    /**
     * Validates the token, increments download count, and returns the digital file URL.
     * Throws:
     *   - ResourceNotFoundException if token does not exist
     *   - IllegalStateException if expired or limit reached
     */
    @Transactional
    public String processDownload(String tokenStr) {
        DownloadToken token = downloadTokenRepository.findByToken(tokenStr)
                .orElseThrow(() -> new ResourceNotFoundException("Download token not found."));

        if (token.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("Download link has expired.");
        }
        if (token.getDownloadsUsed() >= token.getMaxDownloads()) {
            throw new IllegalStateException("Download limit reached.");
        }

        token.setDownloadsUsed(token.getDownloadsUsed() + 1);
        downloadTokenRepository.save(token);

        String fileUrl = token.getOrderItem().getProduct() == null
                ? null
                : token.getOrderItem().getProduct().getDigitalFileUrl();

        if (!StringUtils.hasText(fileUrl)) {
            throw new ResourceNotFoundException("Digital file is no longer available.");
        }

        return fileUrl;
    }

    private DownloadTokenResponse toResponse(DownloadToken t) {
        return DownloadTokenResponse.builder()
                .token(t.getToken())
                .downloadsUsed(t.getDownloadsUsed())
                .maxDownloads(t.getMaxDownloads())
                .expiresAt(t.getExpiresAt())
                .expired(t.getExpiresAt().isBefore(LocalDateTime.now()))
                .build();
    }
}
