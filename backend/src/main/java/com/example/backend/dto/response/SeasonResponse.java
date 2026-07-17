package com.example.backend.dto.response;

import com.example.backend.model.Season;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SeasonResponse {
    private Long id;
    private String name;

    @JsonProperty("isActive")
    private boolean isActive;

    private Long leagueId;

    public static SeasonResponse fromEntity(Season season) {
        return SeasonResponse.builder()
                .id(season.getId())
                .name(season.getName())
                .isActive(season.isActive())
                .leagueId(season.getLeague().getId())
                .build();
    }
}
