package com.clayora.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class DownloadTokenResponse {

    private String token;           // used in /api/downloads/{token}
    private int downloadsUsed;
    private Integer maxDownloads;   // null = unlimited
    private LocalDateTime expiresAt;
    private boolean expired;        // computed: expiresAt.isBefore(LocalDateTime.now())
}
