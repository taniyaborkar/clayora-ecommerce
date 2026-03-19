package com.clayora.service;

import com.clayora.dto.request.CheckoutItemRequest;
import com.clayora.dto.request.CheckoutRequest;
import com.clayora.dto.request.OrderStatusRequest;
import com.clayora.dto.response.OrderItemResponse;
import com.clayora.dto.response.OrderResponse;
import com.clayora.dto.response.OrderSummaryResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.entity.*;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.OrderRepository;
import com.clayora.repository.ProductRepository;
import com.clayora.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository   orderRepository;
    private final UserRepository    userRepository;
    private final ProductRepository productRepository;
    private final CouponService     couponService;
    private final DownloadService   downloadService;
    private final EmailService      emailService;

    // ── Admin ────────────────────────────────────────────────────────────────

    public PageResponse<OrderSummaryResponse> getAdminListing(
            OrderStatus status, PaymentStatus paymentStatus, String search,
            int page, int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Specification<Order> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (paymentStatus != null) {
                predicates.add(cb.equal(root.get("paymentStatus"), paymentStatus));
            }
            if (StringUtils.hasText(search)) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("orderNumber")), pattern),
                        cb.like(cb.lower(root.get("customerEmail")), pattern),
                        cb.like(cb.lower(root.get("customerName")), pattern)
                ));
            }

            return predicates.isEmpty() ? null : cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Order> orderPage = orderRepository.findAll(spec, pageable);

        return PageResponse.<OrderSummaryResponse>builder()
                .content(orderPage.getContent().stream().map(this::toSummary).toList())
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .totalPages(orderPage.getTotalPages())
                .first(orderPage.isFirst())
                .last(orderPage.isLast())
                .build();
    }

    public OrderResponse getAdminById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public OrderResponse updateStatus(Long id, OrderStatusRequest request) {
        Order order = findById(id);
        order.setStatus(request.getStatus());
        if (StringUtils.hasText(request.getNotes())) {
            order.setNotes(request.getNotes());
        }
        return toResponse(orderRepository.save(order));
    }

    // ── Checkout ─────────────────────────────────────────────────────────────

    @Transactional
    public OrderResponse checkout(CheckoutRequest request, String userEmail) {
        // 1. Resolve authenticated user
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        // 2. Validate items + compute subtotal
        BigDecimal subtotal = BigDecimal.ZERO;
        List<CheckoutItemRequest> requestItems = request.getItems();
        List<Product> resolvedProducts = new ArrayList<>();

        for (CheckoutItemRequest item : requestItems) {
            Product product = productRepository.findById(item.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Product not found: " + item.getProductId()));
            if (product.getStatus() != ProductStatus.PUBLISHED) {
                throw new IllegalArgumentException(
                        "Product is not available for purchase: " + product.getName());
            }
            subtotal = subtotal.add(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            resolvedProducts.add(product);
        }

        // 3. Apply coupon if provided
        BigDecimal discountAmount = BigDecimal.ZERO;
        String couponCodeSnapshot = null;
        if (StringUtils.hasText(request.getCouponCode())) {
            discountAmount = couponService.applyToSubtotal(request.getCouponCode(), subtotal);
            couponCodeSnapshot = request.getCouponCode().toUpperCase().trim();
        }

        BigDecimal totalAmount = subtotal.subtract(discountAmount);

        // 4. Generate mock payment ID
        String paymentId = "DEV-" + UUID.randomUUID().toString().replace("-", "")
                .substring(0, 8).toUpperCase();

        // 5. Build order (no orderNumber yet — set after first save to get DB ID)
        Order order = Order.builder()
                .user(user)
                .orderNumber(paymentId)           // unique temp value; replaced after first save
                .customerName(user.getFullName())
                .customerEmail(user.getEmail())
                .subtotal(subtotal)
                .discountAmount(discountAmount)
                .totalAmount(totalAmount)
                .couponCode(couponCodeSnapshot)
                .paymentMethod("MOCK")
                .paymentId(paymentId)
                .status(OrderStatus.COMPLETED)
                .paymentStatus(PaymentStatus.PAID)
                .build();

        Order saved = orderRepository.save(order);

        // 6. Assign readable order number using DB-assigned ID
        String orderNumber = "CLY-"
                + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                + "-"
                + String.format("%06d", saved.getId());
        saved.setOrderNumber(orderNumber);

        // 7. Attach order items (price snapshot)
        for (int i = 0; i < requestItems.size(); i++) {
            CheckoutItemRequest itemReq = requestItems.get(i);
            Product product = resolvedProducts.get(i);
            OrderItem orderItem = OrderItem.builder()
                    .order(saved)
                    .product(product)
                    .productName(product.getName())
                    .unitPrice(product.getPrice())
                    .quantity(itemReq.getQuantity())
                    .build();
            saved.getItems().add(orderItem);
        }

        orderRepository.save(saved);

        // 8. Post-save side effects
        for (int i = 0; i < requestItems.size(); i++) {
            productRepository.incrementTotalSales(requestItems.get(i).getProductId(),
                    requestItems.get(i).getQuantity());
        }
        if (couponCodeSnapshot != null) {
            couponService.incrementUsedCount(couponCodeSnapshot);
        }

        downloadService.generateOrRefreshTokens(saved, user);

        OrderResponse response = toResponse(saved);
        emailService.sendOrderConfirmationEmail(response);
        return response;
    }

    // ── User-facing order history ─────────────────────────────────────────────

    public PageResponse<OrderSummaryResponse> getMyOrders(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orderPage = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return PageResponse.<OrderSummaryResponse>builder()
                .content(orderPage.getContent().stream().map(this::toSummary).toList())
                .page(orderPage.getNumber())
                .size(orderPage.getSize())
                .totalElements(orderPage.getTotalElements())
                .totalPages(orderPage.getTotalPages())
                .first(orderPage.isFirst())
                .last(orderPage.isLast())
                .build();
    }

    public OrderResponse getMyById(Long orderId, Long userId) {
        Order order = findById(orderId);
        if (order.getUser() == null || !order.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Order not found with id: " + orderId);
        }
        downloadService.generateOrRefreshTokens(order, order.getUser());
        return toResponse(order);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private Order findById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + id));
    }

    private OrderSummaryResponse toSummary(Order o) {
        return OrderSummaryResponse.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus())
                .paymentStatus(o.getPaymentStatus())
                .customerName(o.getCustomerName())
                .customerEmail(o.getCustomerEmail())
                .totalAmount(o.getTotalAmount())
                .itemCount(o.getItems().size())
                .createdAt(o.getCreatedAt())
                .build();
    }

    private OrderResponse toResponse(Order o) {
        return OrderResponse.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus())
                .customerName(o.getCustomerName())
                .customerEmail(o.getCustomerEmail())
                .userId(o.getUser() != null ? o.getUser().getId() : null)
                .subtotal(o.getSubtotal())
                .discountAmount(o.getDiscountAmount())
                .totalAmount(o.getTotalAmount())
                .couponCode(o.getCouponCode())
                .paymentMethod(o.getPaymentMethod())
                .paymentId(o.getPaymentId())
                .paymentStatus(o.getPaymentStatus())
                .notes(o.getNotes())
                .items(o.getItems().stream().map(this::toItemResponse).toList())
                .createdAt(o.getCreatedAt())
                .updatedAt(o.getUpdatedAt())
                .build();
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        return OrderItemResponse.builder()
                .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                .productName(item.getProductName())
                .unitPrice(item.getUnitPrice())
                .quantity(item.getQuantity())
                .lineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                .downloadToken(downloadService.findTokenForItem(item.getId()))
                .build();
    }
}
