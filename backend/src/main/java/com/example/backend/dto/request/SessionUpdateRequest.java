package com.example.backend.dto.request;

import com.example.backend.model.SessionType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SessionUpdateRequest {

    @NotNull(message = "Session type is required")
    private SessionType type;

    @NotNull(message = "Session start time is required")
    private LocalDateTime startsAt;
}
