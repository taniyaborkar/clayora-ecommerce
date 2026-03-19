package com.clayora.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ReviewResponse {
    private Long id;
    private Long productId;
    private Long userId;
    private String userFullName;
    private int rating;
    private String title;
    private String body;
    private boolean approved;
    private LocalDateTime createdAt;
}
