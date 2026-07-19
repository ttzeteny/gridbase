package com.example.backend.dto.request;

import com.example.backend.model.SessionType;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SessionCreateRequest {

    @NotNull(message = "Session type is required")
    private SessionType type;

    @NotNull(message = "Session start time is required")
    private LocalDateTime startsAt;

    @Min(value = 1, message = "Duration must be at least 1 minute")
    private Integer durationMinutes;

    @Min(value = 1, message = "Lap count must be at least 1")
    private Integer lapCount;
}
