package com.clayora.dto.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class FaqResponse {
    private Long          id;
    private String        question;
    private String        answer;
    private String        category;
    private int           sortOrder;
    private boolean       published;
    private LocalDateTime createdAt;
}
