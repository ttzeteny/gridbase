package com.example.backend.dto.response;

import com.example.backend.model.Session;
import com.example.backend.model.SessionResultEntry;
import com.example.backend.model.SessionResultSet;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class SessionResponse {
    private Long id;
    private String type;
    private LocalDateTime startsAt;
    private Integer durationMinutes;
    private Integer lapCount;
    private int sortOrder;
    private boolean hasResults;
    private List<SessionResultEntryResponse> results;

    public static SessionResponse fromEntity(Session session, SessionResultSet resultSet,
                                             List<SessionResultEntry> entries) {
        return SessionResponse.builder()
                .id(session.getId())
                .type(session.getType().name())
                .startsAt(session.getStartsAt())
                .durationMinutes(session.getDurationMinutes())
                .lapCount(session.getLapCount())
                .sortOrder(session.getSortOrder())
                .hasResults(resultSet != null)
                .results(entries == null ? List.of() : entries.stream()
                        .map(SessionResultEntryResponse::fromEntity)
                        .toList())
                .build();
    }
}
