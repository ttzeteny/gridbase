package com.example.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SeasonCreateRequest {
    @NotBlank(message = "Season name is required")
    private String name;

    private boolean isActive = true;
}
