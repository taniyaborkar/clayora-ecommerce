package com.clayora.dto.request;

import com.clayora.entity.TicketStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TicketStatusRequest {
    @NotNull(message = "Status is required")
    private TicketStatus status;
}
