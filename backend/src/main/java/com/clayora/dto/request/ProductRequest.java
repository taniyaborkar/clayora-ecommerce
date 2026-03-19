package com.clayora.dto.request;

import com.clayora.entity.ProductStatus;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {

    @NotBlank(message = "Product name is required")
    @Size(max = 255, message = "Name must be under 255 characters")
    private String name;

    @NotNull(message = "Category is required")
    private Long categoryId;

    @Size(max = 500, message = "Short description must be under 500 characters")
    private String shortDescription;

    private String description;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than 0")
    private BigDecimal price;

    private BigDecimal comparePrice;

    private ProductStatus status = ProductStatus.DRAFT;

    private boolean isFeatured = false;

    @NotNull(message = "Download limit is required")
    @Min(value = 1, message = "Download limit must be at least 1")
    private Integer downloadLimit;
}
