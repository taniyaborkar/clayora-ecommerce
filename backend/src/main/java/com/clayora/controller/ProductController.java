package com.clayora.controller;

import com.clayora.dto.request.ProductRequest;
import com.clayora.dto.request.ProductStatusRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.ProductResponse;
import com.clayora.dto.response.ProductSummaryResponse;
import com.clayora.entity.ProductStatus;
import com.clayora.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // ── PUBLIC ───────────────────────────────────────────────────

    // GET /api/products?categoryId=&search=&minPrice=&maxPrice=&page=&size=&sort=
    @GetMapping("/api/products")
    public ResponseEntity<ApiResponse<PageResponse<ProductSummaryResponse>>> listing(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "newest") String sort) {

        return ResponseEntity.ok(ApiResponse.ok("Products retrieved.",
                productService.getPublicListing(categoryId, search, minPrice, maxPrice, page, size, sort)));
    }

    // GET /api/products/featured
    @GetMapping("/api/products/featured")
    public ResponseEntity<ApiResponse<List<ProductSummaryResponse>>> featured() {
        return ResponseEntity.ok(ApiResponse.ok("Featured products.", productService.getFeatured()));
    }

    // GET /api/products/{slug}
    @GetMapping("/api/products/{slug}")
    public ResponseEntity<ApiResponse<ProductResponse>> getBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("Product retrieved.", productService.getPublicBySlug(slug)));
    }

    // ── ADMIN ────────────────────────────────────────────────────

    // GET /api/admin/products?categoryId=&search=&status=&page=&size=
    @GetMapping("/api/admin/products")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<ProductSummaryResponse>>> adminListing(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(ApiResponse.ok("Products retrieved.",
                productService.getAdminListing(categoryId, search, status, page, size)));
    }

    // GET /api/admin/products/{id}
    @GetMapping("/api/admin/products/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Product retrieved.", productService.getAdminById(id)));
    }

    // POST /api/admin/products  (multipart: data JSON part + files)
    @PostMapping(value = "/api/admin/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> create(
            @Valid @RequestPart("data") ProductRequest request,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail,
            @RequestPart(value = "images", required = false) List<MultipartFile> images,
            @RequestPart(value = "digitalFile", required = false) MultipartFile digitalFile) {

        ProductResponse created = productService.create(request, thumbnail, images, digitalFile);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Product created.", created));
    }

    // PUT /api/admin/products/{id}
    @PutMapping(value = "/api/admin/products/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> update(
            @PathVariable Long id,
            @Valid @RequestPart("data") ProductRequest request,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail,
            @RequestPart(value = "images", required = false) List<MultipartFile> images,
            @RequestPart(value = "digitalFile", required = false) MultipartFile digitalFile) {

        return ResponseEntity.ok(ApiResponse.ok("Product updated.",
                productService.update(id, request, thumbnail, images, digitalFile)));
    }

    // PATCH /api/admin/products/{id}/status
    @PatchMapping("/api/admin/products/{id}/status")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<ProductResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ProductStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated.",
                productService.updateStatus(id, request)));
    }

    // DELETE /api/admin/products/{id}
    @DeleteMapping("/api/admin/products/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted."));
    }
}
