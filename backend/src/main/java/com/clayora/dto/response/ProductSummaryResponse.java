package com.clayora.dto.response;

import com.clayora.entity.ProductStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Lightweight DTO used in product listing (no heavy description field)
@Data
@Builder
public class ProductSummaryResponse {
    private Long id;
    private String name;
    private String slug;
    private String categoryName;
    private String shortDescription;
    private BigDecimal price;
    private BigDecimal comparePrice;
    private ProductStatus status;
    private boolean isFeatured;
    private String thumbnailUrl;
    private int totalSales;
    private Double avgRating;
    private LocalDateTime createdAt;
}
