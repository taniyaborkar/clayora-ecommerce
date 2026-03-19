package com.clayora.dto.response;

import com.clayora.entity.CouponType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class CouponResponse {

    private Long id;
    private String code;
    private CouponType type;
    private BigDecimal value;
    private BigDecimal minOrderAmount;
    private BigDecimal maxDiscount;
    private Integer usageLimit;
    private int usedCount;
    private boolean isActive;
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;

    // Computed: true if expiresAt is set and in the past
    private boolean isExpired;
}
