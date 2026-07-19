package com.example.backend.dto.response;

import com.example.backend.model.League;
import com.example.backend.model.PointAllocation;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class LeagueScoringResponse {
    private Long leagueId;
    private Integer fastestLapBonus;
    private List<AllocationItem> allocations;

    @Data
    @Builder
    public static class AllocationItem {
        private int position;
        private int points;
    }

    public static LeagueScoringResponse from(League league, List<PointAllocation> allocations) {
        return LeagueScoringResponse.builder()
                .leagueId(league.getId())
                .fastestLapBonus(league.getFastestLapBonus())
                .allocations(allocations.stream()
                        .map(a -> AllocationItem.builder()
                                .position(a.getPosition())
                                .points(a.getPoints())
                                .build())
                        .toList())
                .build();
    }
}
