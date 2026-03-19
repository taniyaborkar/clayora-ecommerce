package com.clayora.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewRequest {
    @Min(1) @Max(5)
    private int rating;

    @NotBlank @Size(max = 150)
    private String title;

    private String body;
}
