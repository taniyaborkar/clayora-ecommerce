package com.clayora.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TicketReplyRequest {
    @NotBlank(message = "Message is required")
    private String message;
}
