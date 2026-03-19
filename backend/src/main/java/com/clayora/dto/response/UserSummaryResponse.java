package com.clayora.dto.response;

import com.clayora.entity.Role;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserSummaryResponse {
    private Long          id;
    private String        fullName;
    private String        email;
    private Role          role;
    private boolean       blocked;
    private String        profilePic;
    private LocalDateTime createdAt;
}
