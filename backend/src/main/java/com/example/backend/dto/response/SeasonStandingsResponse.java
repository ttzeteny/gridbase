package com.example.backend.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class SeasonStandingsResponse {
    private Long seasonId;
    private String seasonName;
    private Long leagueId;
    private List<StandingEntry> entries;

    @Data
    @Builder
    public static class StandingEntry {
        private int rank;
        private Long leagueMemberId;
        private String displayName;
        private String nationality;
        private String avatarUrl;
        private int points;
        private int wins;
        private Integer bestFinish;
        private int racesCounted;
    }
}
