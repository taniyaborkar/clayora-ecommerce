package com.clayora.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class TicketMessageResponse {
    private Long          id;
    private String        message;
    private boolean       staffReply;
    private String        senderName;
    private LocalDateTime createdAt;
}
