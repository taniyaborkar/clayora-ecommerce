package com.clayora.dto.response;

import com.clayora.entity.Role;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserProfileResponse {
    private Long          id;
    private String        fullName;
    private String        email;
    private Role          role;
    private String        profilePic;
    private LocalDateTime createdAt;
}
