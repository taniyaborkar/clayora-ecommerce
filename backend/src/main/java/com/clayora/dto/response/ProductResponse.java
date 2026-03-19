package com.clayora.dto.response;

import com.clayora.entity.ProductStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProductResponse {
    private Long id;
    private String name;
    private String slug;
    private CategoryResponse category;
    private String shortDescription;
    private String description;
    private BigDecimal price;
    private BigDecimal comparePrice;
    private ProductStatus status;
    private boolean isFeatured;
    private Integer downloadLimit;
    private String thumbnailUrl;
    private List<String> imageUrls;
    private int totalSales;
    private Double avgRating;
    private long reviewCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    // digitalFileUrl is intentionally excluded from public response
}
