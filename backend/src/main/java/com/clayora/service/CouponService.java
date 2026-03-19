package com.clayora.service;

import com.clayora.dto.request.CouponRequest;
import com.clayora.dto.response.CouponResponse;
import com.clayora.dto.response.CouponValidateResponse;
import com.clayora.entity.Coupon;
import com.clayora.entity.CouponType;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;

    public List<CouponResponse> getAllAdmin() {
        return couponRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public CouponResponse getAdminById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public CouponResponse create(CouponRequest request) {
        if (couponRepository.existsByCode(request.getCode().toUpperCase().trim())) {
            throw new IllegalArgumentException("Coupon code already exists: " + request.getCode());
        }

        Coupon coupon = Coupon.builder()
                .code(request.getCode().toUpperCase().trim())
                .type(request.getType())
                .value(request.getValue())
                .minOrderAmount(request.getMinOrderAmount())
                .maxDiscount(request.getMaxDiscount())
                .usageLimit(request.getUsageLimit())
                .isActive(request.isActive())
                .expiresAt(request.getExpiresAt())
                .build();

        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public CouponResponse update(Long id, CouponRequest request) {
        Coupon coupon = findById(id);

        if (couponRepository.existsByCodeAndIdNot(request.getCode().toUpperCase().trim(), id)) {
            throw new IllegalArgumentException("Coupon code already exists: " + request.getCode());
        }

        coupon.setCode(request.getCode().toUpperCase().trim());
        coupon.setType(request.getType());
        coupon.setValue(request.getValue());
        coupon.setMinOrderAmount(request.getMinOrderAmount());
        coupon.setMaxDiscount(request.getMaxDiscount());
        coupon.setUsageLimit(request.getUsageLimit());
        coupon.setActive(request.isActive());
        coupon.setExpiresAt(request.getExpiresAt());

        return toResponse(couponRepository.save(coupon));
    }

    @Transactional
    public void delete(Long id) {
        couponRepository.delete(findById(id));
    }

    /**
     * Validates a coupon code against the given subtotal and returns the discount amount.
     * Does NOT increment usedCount — call {@link #incrementUsedCount(String)} after order is saved.
     */
    public BigDecimal applyToSubtotal(String code, BigDecimal subtotal) {
        String normalised = code.toUpperCase().trim();
        Coupon coupon = couponRepository.findByCode(normalised)
                .orElseThrow(() -> new IllegalArgumentException("Coupon code not found: " + code));

        if (!coupon.isActive()) {
            throw new IllegalArgumentException("Coupon is inactive: " + code);
        }
        if (coupon.getExpiresAt() != null && coupon.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Coupon has expired: " + code);
        }
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new IllegalArgumentException("Coupon usage limit reached: " + code);
        }
        if (coupon.getMinOrderAmount() != null && subtotal.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new IllegalArgumentException(
                    "Order subtotal does not meet the minimum of ₹" + coupon.getMinOrderAmount());
        }

        BigDecimal discount;
        if (coupon.getType() == CouponType.PERCENTAGE) {
            discount = subtotal.multiply(coupon.getValue())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            if (coupon.getMaxDiscount() != null && discount.compareTo(coupon.getMaxDiscount()) > 0) {
                discount = coupon.getMaxDiscount();
            }
        } else {
            discount = coupon.getValue().min(subtotal);   // FIXED — never exceeds subtotal
        }
        return discount;
    }

    /**
     * Validates a coupon code against the given subtotal and returns a structured response
     * with discount amount, final amount, and a human-readable message.
     */
    public CouponValidateResponse validateCoupon(String code, BigDecimal subtotal) {
        BigDecimal discount = applyToSubtotal(code, subtotal);
        BigDecimal finalAmount = subtotal.subtract(discount);
        String normalised = code.toUpperCase().trim();
        Coupon coupon = couponRepository.findByCode(normalised)
                .orElseThrow(() -> new IllegalArgumentException("Coupon code not found: " + code));

        String msg;
        if (coupon.getType() == CouponType.PERCENTAGE) {
            msg = coupon.getValue().stripTrailingZeros().toPlainString()
                    + "% off applied — saving ₹" + discount.setScale(2, RoundingMode.HALF_UP);
        } else {
            msg = "Flat ₹" + discount.setScale(2, RoundingMode.HALF_UP) + " off applied";
        }

        return CouponValidateResponse.builder()
                .code(normalised)
                .discountAmount(discount)
                .finalAmount(finalAmount)
                .message(msg)
                .build();
    }

    /** Increments usedCount for the coupon with the given code. Call inside checkout transaction. */
    @Transactional
    public void incrementUsedCount(String code) {
        couponRepository.findByCode(code.toUpperCase().trim()).ifPresent(c -> {
            c.setUsedCount(c.getUsedCount() + 1);
            couponRepository.save(c);
        });
    }

    private Coupon findById(Long id) {
        return couponRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Coupon not found with id: " + id));
    }

    private CouponResponse toResponse(Coupon c) {
        return CouponResponse.builder()
                .id(c.getId())
                .code(c.getCode())
                .type(c.getType())
                .value(c.getValue())
                .minOrderAmount(c.getMinOrderAmount())
                .maxDiscount(c.getMaxDiscount())
                .usageLimit(c.getUsageLimit())
                .usedCount(c.getUsedCount())
                .isActive(c.isActive())
                .expiresAt(c.getExpiresAt())
                .createdAt(c.getCreatedAt())
                .isExpired(c.getExpiresAt() != null && c.getExpiresAt().isBefore(LocalDateTime.now()))
                .build();
    }
}
