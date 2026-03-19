package com.clayora.controller;

import com.clayora.dto.request.CreateTicketRequest;
import com.clayora.dto.request.TicketReplyRequest;
import com.clayora.dto.request.TicketStatusRequest;
import com.clayora.dto.response.ApiResponse;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.TicketResponse;
import com.clayora.dto.response.TicketSummaryResponse;
import com.clayora.entity.TicketStatus;
import com.clayora.entity.User;
import com.clayora.service.TicketService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    // ── User endpoints ────────────────────────────────────────────────────────

    @PostMapping("/api/tickets")
    public ResponseEntity<ApiResponse<TicketResponse>> createTicket(
            @Valid @RequestBody CreateTicketRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Ticket created.", ticketService.createTicket(request, currentUser.getId())));
    }

    @GetMapping("/api/tickets/my")
    public ResponseEntity<ApiResponse<PageResponse<TicketSummaryResponse>>> getMyTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Tickets retrieved.",
                ticketService.getMyTickets(currentUser.getId(), page, size)));
    }

    @GetMapping("/api/tickets/my/{id}")
    public ResponseEntity<ApiResponse<TicketResponse>> getMyById(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Ticket retrieved.",
                ticketService.getMyById(id, currentUser.getId())));
    }

    @PostMapping("/api/tickets/my/{id}/reply")
    public ResponseEntity<ApiResponse<TicketResponse>> replyAsUser(
            @PathVariable Long id,
            @Valid @RequestBody TicketReplyRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Reply added.",
                ticketService.replyAsUser(id, currentUser.getId(), request)));
    }

    // ── Admin endpoints ───────────────────────────────────────────────────────

    @GetMapping("/api/admin/tickets")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PageResponse<TicketSummaryResponse>>> getAdminListing(
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok("Tickets retrieved.",
                ticketService.getAdminListing(status, page, size)));
    }

    @GetMapping("/api/admin/tickets/{id}")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<TicketResponse>> getAdminById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Ticket retrieved.", ticketService.getAdminById(id)));
    }

    @PostMapping("/api/admin/tickets/{id}/reply")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<TicketResponse>> replyAsStaff(
            @PathVariable Long id,
            @Valid @RequestBody TicketReplyRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok("Reply sent.",
                ticketService.replyAsStaff(id, currentUser.getId(), request)));
    }

    @PatchMapping("/api/admin/tickets/{id}/status")
    @PreAuthorize("hasAnyRole('EDITOR','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<TicketResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody TicketStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated.", ticketService.updateStatus(id, request)));
    }
}
