package com.clayora.controller;

import com.clayora.dto.request.CheckoutRequest;
import com.clayora.dto.request.OrderStatusRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.OrderResponse;
import com.clayora.dto.response.OrderSummaryResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.entity.OrderStatus;
import com.clayora.entity.PaymentStatus;
import com.clayora.entity.User;
import com.clayora.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // ── Admin endpoints ───────────────────────────────────────────────────────

    // GET /api/admin/orders?status=&paymentStatus=&search=&page=&size=
    @GetMapping("/api/admin/orders")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<OrderSummaryResponse>>> listing(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) PaymentStatus paymentStatus,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(ApiResponse.ok("Orders retrieved.",
                orderService.getAdminListing(status, paymentStatus, search, page, size)));
    }

    // GET /api/admin/orders/{id}
    @GetMapping("/api/admin/orders/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Order retrieved.", orderService.getAdminById(id)));
    }

    // PATCH /api/admin/orders/{id}/status
    @PatchMapping("/api/admin/orders/{id}/status")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<OrderResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody OrderStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Order status updated.",
                orderService.updateStatus(id, request)));
    }

    // ── User-facing endpoints (any authenticated user) ────────────────────────

    // POST /api/orders/checkout
    @PostMapping("/api/orders/checkout")
    public ResponseEntity<ApiResponse<OrderResponse>> checkout(
            @Valid @RequestBody CheckoutRequest request,
            @AuthenticationPrincipal User currentUser) {
        OrderResponse response = orderService.checkout(request, currentUser.getEmail());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Order placed successfully.", response));
    }

    // GET /api/orders/my?page=&size=
    @GetMapping("/api/orders/my")
    public ResponseEntity<ApiResponse<PageResponse<OrderSummaryResponse>>> myOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Orders retrieved.",
                orderService.getMyOrders(currentUser.getId(), page, size)));
    }

    // GET /api/orders/my/{id}
    @GetMapping("/api/orders/my/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> myOrderById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Order retrieved.",
                orderService.getMyById(id, currentUser.getId())));
    }
}
