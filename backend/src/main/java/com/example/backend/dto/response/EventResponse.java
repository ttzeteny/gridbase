package com.example.backend.dto.response;

import com.example.backend.model.Event;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class EventResponse {
    private Long id;
    private String name;
    private Long seasonId;
    private Long leagueId;
    private String trackName;
    private String trackLocation;
    private String notes;
    private List<SessionResponse> sessions;

    public static EventResponse fromEntity(Event event, List<SessionResponse> sessions) {
        return EventResponse.builder()
                .id(event.getId())
                .name(event.getName())
                .seasonId(event.getSeason().getId())
                .leagueId(event.getSeason().getLeague().getId())
                .trackName(event.getTrack().getName())
                .trackLocation(event.getTrack().getLocation())
                .notes(event.getNotes())
                .sessions(sessions)
                .build();
    }
}
