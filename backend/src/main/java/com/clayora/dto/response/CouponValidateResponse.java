package com.clayora.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class CouponValidateResponse {
    private String code;
    private BigDecimal discountAmount;
    private BigDecimal finalAmount;
    private String message;
}
