package com.example.backend.dto.response;

import com.example.backend.model.SessionResultEntry;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SessionResultEntryResponse {
    private Long id;
    private Long leagueMemberId;
    private String displayName;
    private String nationality;
    private String avatarUrl;
    private int position;
    private String fastestLap;
    private String interval;

    public static SessionResultEntryResponse fromEntity(SessionResultEntry entry) {
        return SessionResultEntryResponse.builder()
                .id(entry.getId())
                .leagueMemberId(entry.getLeagueMember().getId())
                .displayName(entry.getLeagueMember().resolveDisplayName())
                .nationality(entry.getLeagueMember().resolveNationality())
                .avatarUrl(entry.getLeagueMember().resolveAvatarUrl())
                .position(entry.getPosition())
                .fastestLap(entry.getFastestLap())
                .interval(entry.getInterval())
                .build();
    }
}
