package com.clayora.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CategoryRequest {

    @NotBlank(message = "Category name is required")
    @Size(max = 100, message = "Name must be under 100 characters")
    private String name;

    @Size(max = 255, message = "Description too long")
    private String description;

    private boolean isActive = true;
    private int sortOrder = 0;
}
