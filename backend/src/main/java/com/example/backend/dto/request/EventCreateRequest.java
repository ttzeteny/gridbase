package com.example.backend.dto.request;

import com.example.backend.model.SessionType;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class EventCreateRequest {

    @NotBlank(message = "Event name is required")
    private String name;

    @NotBlank(message = "Track name is required")
    private String trackName;

    private String trackLocation;

    private String notes;

    @NotEmpty(message = "At least one session is required")
    @Valid
    private List<SessionCreateItem> sessions;

    @Data
    public static class SessionCreateItem {
        @NotNull(message = "Session type is required")
        private SessionType type;

        @NotNull(message = "Session start time is required")
        private LocalDateTime startsAt;

        @Min(value = 1, message = "Duration must be at least 1 minute")
        private Integer durationMinutes;

        @Min(value = 1, message = "Lap count must be at least 1")
        private Integer lapCount;
    }
}
