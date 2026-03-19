package com.clayora.dto.response;

import com.clayora.entity.TicketPriority;
import com.clayora.entity.TicketStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class TicketSummaryResponse {
    private Long           id;
    private String         ticketNumber;
    private String         subject;
    private TicketStatus   status;
    private TicketPriority priority;
    private String         userName;
    private String         userEmail;
    private int            messageCount;
    private LocalDateTime  createdAt;
    private LocalDateTime  updatedAt;
}
