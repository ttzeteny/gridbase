package com.example.backend.dto.response;

import com.example.backend.model.LeagueMessage;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class LeagueMessageResponse {
    private Long id;
    private String type;
    private String status;
    private Long leagueId;
    private String leagueName;
    private Long fromUserId;
    private String fromUsername;
    private String fromAvatarUrl;
    private Long toUserId;
    private Long relatedMembershipId;
    private LocalDateTime createdAt;

    public static LeagueMessageResponse fromEntity(LeagueMessage message) {
        boolean systemSender = message.getFromUser() == null;
        return LeagueMessageResponse.builder()
                .id(message.getId())
                .type(message.getType().name())
                .status(message.getStatus().name())
                .leagueId(message.getLeague().getId())
                .leagueName(message.getLeague().getName())
                .fromUserId(systemSender ? null : message.getFromUser().getId())
                .fromUsername(systemSender ? "GridBase" : message.getFromUser().getUsername())
                .fromAvatarUrl(systemSender ? null : message.getFromUser().getAvatarUrl())
                .toUserId(message.getToUser().getId())
                .relatedMembershipId(message.getRelatedMembership() != null
                        ? message.getRelatedMembership().getId()
                        : null)
                .createdAt(message.getCreatedAt())
                .build();
    }
}
