package com.clayora.service;

import com.clayora.dto.request.CreateTicketRequest;
import com.clayora.dto.request.TicketReplyRequest;
import com.clayora.dto.request.TicketStatusRequest;
import com.clayora.dto.response.PageResponse;
import com.clayora.dto.response.TicketMessageResponse;
import com.clayora.dto.response.TicketResponse;
import com.clayora.dto.response.TicketSummaryResponse;
import com.clayora.entity.*;
import com.clayora.exception.ResourceNotFoundException;
import com.clayora.repository.SupportTicketRepository;
import com.clayora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TicketService {

    private final SupportTicketRepository ticketRepository;
    private final UserRepository          userRepository;

    // ── User ──────────────────────────────────────────────────────────────────

    @Transactional
    public TicketResponse createTicket(CreateTicketRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String ticketNumber = "TKT-"
                + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                + "-"
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        SupportTicket ticket = SupportTicket.builder()
                .ticketNumber(ticketNumber)
                .user(user)
                .subject(request.getSubject().trim())
                .build();

        // First message = the opening message from user
        TicketMessage opening = TicketMessage.builder()
                .ticket(ticket)
                .sender(user)
                .message(request.getMessage().trim())
                .isStaffReply(false)
                .build();
        ticket.getMessages().add(opening);

        return toResponse(ticketRepository.save(ticket));
    }

    public PageResponse<TicketSummaryResponse> getMyTickets(Long userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SupportTicket> tPage = ticketRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
        return toPageResponse(tPage);
    }

    public TicketResponse getMyById(Long ticketId, Long userId) {
        SupportTicket ticket = findById(ticketId);
        if (!ticket.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Ticket not found with id: " + ticketId);
        }
        return toResponse(ticket);
    }

    @Transactional
    public TicketResponse replyAsUser(Long ticketId, Long userId, TicketReplyRequest request) {
        SupportTicket ticket = findById(ticketId);
        if (!ticket.getUser().getId().equals(userId)) {
            throw new ResourceNotFoundException("Ticket not found with id: " + ticketId);
        }
        if (ticket.getStatus() == TicketStatus.CLOSED) {
            throw new IllegalStateException("Cannot reply to a closed ticket.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ticket.getMessages().add(TicketMessage.builder()
                .ticket(ticket)
                .sender(user)
                .message(request.getMessage().trim())
                .isStaffReply(false)
                .build());

        return toResponse(ticketRepository.save(ticket));
    }

    // ── Admin ─────────────────────────────────────────────────────────────────

    public PageResponse<TicketSummaryResponse> getAdminListing(TicketStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<SupportTicket> tPage = (status != null)
                ? ticketRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                : ticketRepository.findByOrderByCreatedAtDesc(pageable);
        return toPageResponse(tPage);
    }

    public TicketResponse getAdminById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public TicketResponse replyAsStaff(Long ticketId, Long staffId, TicketReplyRequest request) {
        SupportTicket ticket = findById(ticketId);
        User staff = userRepository.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ticket.getMessages().add(TicketMessage.builder()
                .ticket(ticket)
                .sender(staff)
                .message(request.getMessage().trim())
                .isStaffReply(true)
                .build());

        if (ticket.getStatus() == TicketStatus.OPEN) {
            ticket.setStatus(TicketStatus.IN_PROGRESS);
        }

        return toResponse(ticketRepository.save(ticket));
    }

    @Transactional
    public TicketResponse updateStatus(Long id, TicketStatusRequest request) {
        SupportTicket ticket = findById(id);
        ticket.setStatus(request.getStatus());
        return toResponse(ticketRepository.save(ticket));
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private SupportTicket findById(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ticket not found with id: " + id));
    }

    private PageResponse<TicketSummaryResponse> toPageResponse(Page<SupportTicket> page) {
        return PageResponse.<TicketSummaryResponse>builder()
                .content(page.getContent().stream().map(this::toSummary).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .first(page.isFirst())
                .last(page.isLast())
                .build();
    }

    private TicketSummaryResponse toSummary(SupportTicket t) {
        return TicketSummaryResponse.builder()
                .id(t.getId())
                .ticketNumber(t.getTicketNumber())
                .subject(t.getSubject())
                .status(t.getStatus())
                .priority(t.getPriority())
                .userName(t.getUser().getFullName())
                .userEmail(t.getUser().getEmail())
                .messageCount(t.getMessages().size())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }

    private TicketResponse toResponse(SupportTicket t) {
        return TicketResponse.builder()
                .id(t.getId())
                .ticketNumber(t.getTicketNumber())
                .subject(t.getSubject())
                .status(t.getStatus())
                .priority(t.getPriority())
                .userName(t.getUser().getFullName())
                .userEmail(t.getUser().getEmail())
                .userId(t.getUser().getId())
                .messages(t.getMessages().stream().map(m -> TicketMessageResponse.builder()
                        .id(m.getId())
                        .message(m.getMessage())
                        .staffReply(m.isStaffReply())
                        .senderName(m.getSender().getFullName())
                        .createdAt(m.getCreatedAt())
                        .build()).toList())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .build();
    }
}
