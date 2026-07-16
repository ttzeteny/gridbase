package com.example.backend.dto.response;

import com.example.backend.model.League;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LeagueResponse {
    private Long id;
    private String name;
    private String description;
    private String type;
    private boolean isPublic;
    private String ownerUsername;
    private String discordUrl;
    private String contactEmail;
    private String joinInstructions;

    public static LeagueResponse fromEntity(League league) {
        return LeagueResponse.builder()
                .id(league.getId())
                .name(league.getName())
                .description(league.getDescription())
                .type(league.getType().name())
                .isPublic(league.isPublic())
                .ownerUsername(league.getOwner().getUsername())
                .discordUrl(league.getDiscordUrl())
                .contactEmail(league.getContactEmail())
                .joinInstructions(league.getJoinInstructions())
                .build();
    }
}
