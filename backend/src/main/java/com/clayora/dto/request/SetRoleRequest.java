package com.clayora.dto.request;

import com.clayora.entity.Role;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SetRoleRequest {
    @NotNull(message = "Role is required")
    private Role role;
}
