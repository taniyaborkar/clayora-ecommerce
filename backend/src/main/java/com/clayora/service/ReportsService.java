package com.clayora.service;

import com.clayora.dto.response.DashboardSummaryResponse;
import com.clayora.entity.OrderStatus;
import com.clayora.repository.OrderRepository;
import com.clayora.repository.ProductRepository;
import com.clayora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportsService {

    private final OrderRepository   orderRepository;
    private final UserRepository    userRepository;
    private final ProductRepository productRepository;

    public DashboardSummaryResponse getSummary() {
        return DashboardSummaryResponse.builder()
                .totalOrders(orderRepository.count())
                .pendingOrders(orderRepository.countByStatus(OrderStatus.PENDING))
                .totalRevenue(orderRepository.sumPaidRevenue())
                .totalUsers(userRepository.count())
                .totalProducts(productRepository.count())
                .build();
    }

    public List<DashboardSummaryResponse.MonthlyEntry> getMonthlyRevenue(int months) {
        LocalDateTime startDate = LocalDateTime.now().minusMonths(months).withDayOfMonth(1)
                .toLocalDate().atStartOfDay();

        return orderRepository.findMonthlyRevenue(startDate).stream()
                .map(row -> DashboardSummaryResponse.MonthlyEntry.builder()
                        .month((String) row[0])
                        .revenue(new BigDecimal(row[1].toString()))
                        .build())
                .toList();
    }

    public List<DashboardSummaryResponse.TopProduct> getTopProducts(int limit) {
        return productRepository
                .findAll(PageRequest.of(0, limit, Sort.by("totalSales").descending()))
                .getContent()
                .stream()
                .map(p -> DashboardSummaryResponse.TopProduct.builder()
                        .id(p.getId())
                        .name(p.getName())
                        .thumbnailUrl(p.getThumbnailUrl())
                        .totalSales(p.getTotalSales())
                        .build())
                .toList();
    }
}
