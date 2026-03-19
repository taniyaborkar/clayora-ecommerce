package com.clayora.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class OrderItemResponse {

    private Long productId;        // nullable: product may have been deleted
    private String productName;    // snapshot
    private BigDecimal unitPrice;  // snapshot
    private int quantity;
    private BigDecimal lineTotal;  // unitPrice * quantity

    private DownloadTokenResponse downloadToken;   // null if product has no digital file
}
