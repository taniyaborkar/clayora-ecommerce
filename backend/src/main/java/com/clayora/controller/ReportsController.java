package com.clayora.controller;

import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.DashboardSummaryResponse;
import com.clayora.service.ReportsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class ReportsController {

    private final ReportsService reportsService;

    // GET /api/admin/reports/summary
    @GetMapping("/api/admin/reports/summary")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getSummary() {
        return ResponseEntity.ok(ApiResponse.ok("Summary retrieved.", reportsService.getSummary()));
    }

    // GET /api/admin/reports/revenue?months=6
    @GetMapping("/api/admin/reports/revenue")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<DashboardSummaryResponse.MonthlyEntry>>> getMonthlyRevenue(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(ApiResponse.ok("Monthly revenue retrieved.",
                reportsService.getMonthlyRevenue(months)));
    }

    // GET /api/admin/reports/top-products?limit=5
    @GetMapping("/api/admin/reports/top-products")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<DashboardSummaryResponse.TopProduct>>> getTopProducts(
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(ApiResponse.ok("Top products retrieved.",
                reportsService.getTopProducts(limit)));
    }
}
