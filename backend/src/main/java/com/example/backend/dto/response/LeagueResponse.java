package com.example.backend.dto.response;

import com.example.backend.model.League;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LeagueResponse {
    private Long id;
    private String name;
    private String description;
    private String type;
    private String customTypeLabel;

    @JsonProperty("isPublic")
    private boolean isPublic;

    private String ownerUsername;
    private Long ownerId;
    private String discordUrl;
    private String contactEmail;
    private String joinInstructions;
    private String imageUrl;

    public static LeagueResponse fromEntity(League league) {
        return LeagueResponse.builder()
                .id(league.getId())
                .name(league.getName())
                .description(league.getDescription())
                .type(league.getType().name())
                .customTypeLabel(league.getCustomTypeLabel())
                .isPublic(league.isPublic())
                .ownerUsername(league.getOwner().getUsername())
                .ownerId(league.getOwner().getId())
                .discordUrl(league.getDiscordUrl())
                .contactEmail(league.getContactEmail())
                .joinInstructions(league.getJoinInstructions())
                .imageUrl(league.getImageUrl())
                .build();
    }
}
