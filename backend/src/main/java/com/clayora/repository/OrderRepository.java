package com.clayora.repository;

import com.clayora.entity.Order;
import com.clayora.entity.OrderStatus;
import com.clayora.entity.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long>, JpaSpecificationExecutor<Order> {

    boolean existsByOrderNumber(String orderNumber);
    long countByStatus(OrderStatus status);
    long countByPaymentStatus(PaymentStatus paymentStatus);

    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.paymentStatus = com.clayora.entity.PaymentStatus.PAID")
    BigDecimal sumPaidRevenue();

    @Query(value = "SELECT DATE_FORMAT(created_at, '%Y-%m') AS month, SUM(total_amount) AS revenue " +
                   "FROM orders WHERE payment_status = 'PAID' AND created_at >= :startDate " +
                   "GROUP BY DATE_FORMAT(created_at, '%Y-%m') ORDER BY month",
           nativeQuery = true)
    List<Object[]> findMonthlyRevenue(@Param("startDate") LocalDateTime startDate);
}
