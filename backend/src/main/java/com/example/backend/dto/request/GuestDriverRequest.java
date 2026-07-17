package com.example.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class GuestDriverRequest {
    @NotBlank(message = "Display name is required")
    private String displayName;

    @NotBlank(message = "Nationality is required")
    private String nationality;
}
