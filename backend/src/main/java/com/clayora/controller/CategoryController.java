package com.clayora.controller;

import com.clayora.dto.request.CategoryRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.CategoryResponse;
import com.clayora.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // ── PUBLIC ───────────────────────────────────────────────────

    // GET /api/categories
    @GetMapping("/api/categories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getActive() {
        return ResponseEntity.ok(ApiResponse.ok("Categories retrieved.", categoryService.getAllActive()));
    }

    // ── ADMIN ────────────────────────────────────────────────────

    // GET /api/admin/categories
    @GetMapping("/api/admin/categories")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("Categories retrieved.", categoryService.getAllAdmin()));
    }

    // GET /api/admin/categories/{id}
    @GetMapping("/api/admin/categories/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Category retrieved.", categoryService.getAdminById(id)));
    }

    // POST /api/admin/categories
    @PostMapping(value = "/api/admin/categories", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> create(
            @Valid @RequestPart("data") CategoryRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        CategoryResponse created = categoryService.create(request, image);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created.", created));
    }

    // PUT /api/admin/categories/{id}
    @PutMapping(value = "/api/admin/categories/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<CategoryResponse>> update(
            @PathVariable Long id,
            @Valid @RequestPart("data") CategoryRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image) {
        return ResponseEntity.ok(ApiResponse.ok("Category updated.", categoryService.update(id, request, image)));
    }

    // DELETE /api/admin/categories/{id}
    @DeleteMapping("/api/admin/categories/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        categoryService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Category deleted."));
    }
}
