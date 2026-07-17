package com.example.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class EventUpdateRequest {

    @NotBlank(message = "Event name is required")
    private String name;

    @NotBlank(message = "Track name is required")
    private String trackName;

    private String trackLocation;

    private String notes;
}
