package com.clayora.controller;

import com.clayora.dto.request.FaqRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.FaqResponse;
import com.clayora.service.FaqService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class FaqController {

    private final FaqService faqService;

    // ── Public ────────────────────────────────────────────────────────────────

    // GET /api/faqs  (permitAll — covered by SecurityConfig)
    @GetMapping("/api/faqs")
    public ResponseEntity<ApiResponse<List<FaqResponse>>> getPublished() {
        return ResponseEntity.ok(ApiResponse.ok("FAQs retrieved.", faqService.getPublished()));
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    @GetMapping("/api/admin/faqs")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<FaqResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok("FAQs retrieved.", faqService.getAll()));
    }

    @GetMapping("/api/admin/faqs/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<FaqResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("FAQ retrieved.", faqService.getById(id)));
    }

    @PostMapping("/api/admin/faqs")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<FaqResponse>> create(@Valid @RequestBody FaqRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("FAQ created.", faqService.create(request)));
    }

    @PutMapping("/api/admin/faqs/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<FaqResponse>> update(
            @PathVariable Long id, @Valid @RequestBody FaqRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("FAQ updated.", faqService.update(id, request)));
    }

    @DeleteMapping("/api/admin/faqs/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        faqService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("FAQ deleted."));
    }
}
