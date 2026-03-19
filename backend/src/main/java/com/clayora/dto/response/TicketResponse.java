package com.clayora.dto.response;

import com.clayora.entity.TicketPriority;
import com.clayora.entity.TicketStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class TicketResponse {
    private Long                       id;
    private String                     ticketNumber;
    private String                     subject;
    private TicketStatus               status;
    private TicketPriority             priority;
    private String                     userName;
    private String                     userEmail;
    private Long                       userId;
    private List<TicketMessageResponse> messages;
    private LocalDateTime              createdAt;
    private LocalDateTime              updatedAt;
}
