package com.clayora.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class FaqRequest {

    @NotBlank(message = "Question is required")
    @Size(max = 500, message = "Question must be at most 500 characters")
    private String question;

    @NotBlank(message = "Answer is required")
    private String answer;

    @Size(max = 100, message = "Category must be at most 100 characters")
    private String category;    // defaults to "General" if blank

    private int sortOrder;

    private boolean published = true;
}
