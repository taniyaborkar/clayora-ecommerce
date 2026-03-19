package com.clayora.controller;

import com.clayora.dto.request.CouponRequest;
import com.clayora.dto.request.CouponValidateRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.CouponResponse;
import com.clayora.dto.response.CouponValidateResponse;
import com.clayora.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    // GET /api/admin/coupons
    @GetMapping("/api/admin/coupons")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Coupons retrieved.", couponService.getAllAdmin()));
    }

    // GET /api/admin/coupons/{id}
    @GetMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon retrieved.", couponService.getAdminById(id)));
    }

    // POST /api/admin/coupons
    @PostMapping("/api/admin/coupons")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> create(@Valid @RequestBody CouponRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Coupon created.", couponService.create(request)));
    }

    // PUT /api/admin/coupons/{id}
    @PutMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody CouponRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon updated.", couponService.update(id, request)));
    }

    // DELETE /api/admin/coupons/{id}
    @DeleteMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        couponService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Coupon deleted."));
    }

    // POST /api/coupons/validate
    @PostMapping("/api/coupons/validate")
    public ResponseEntity<ApiResponse<CouponValidateResponse>> validate(
            @Valid @RequestBody CouponValidateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Coupon validated.",
                couponService.validateCoupon(request.getCode(), request.getSubtotal())));
    }
}
