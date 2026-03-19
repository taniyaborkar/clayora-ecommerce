package com.clayora.dto.request;

import com.clayora.entity.ProductStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ProductStatusRequest {
    @NotNull(message = "Status is required")
    private ProductStatus status;
}
