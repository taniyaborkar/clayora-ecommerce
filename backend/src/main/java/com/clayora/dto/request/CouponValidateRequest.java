package com.clayora.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class CouponValidateRequest {
    @NotBlank
    private String code;

    @NotNull @DecimalMin("0.00")
    private BigDecimal subtotal;
}
