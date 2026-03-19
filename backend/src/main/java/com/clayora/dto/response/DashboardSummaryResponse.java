package com.clayora.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class DashboardSummaryResponse {
    private long       totalOrders;
    private long       pendingOrders;
    private BigDecimal totalRevenue;
    private long       totalUsers;
    private long       totalProducts;

    @Getter
    @Builder
    public static class MonthlyEntry {
        private String     month;    // "yyyy-MM"
        private BigDecimal revenue;
    }

    @Getter
    @Builder
    public static class TopProduct {
        private Long   id;
        private String name;
        private String thumbnailUrl;
        private int    totalSales;
    }
}
