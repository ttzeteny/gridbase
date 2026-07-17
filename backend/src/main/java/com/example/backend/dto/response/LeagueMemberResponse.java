package com.example.backend.dto.response;

import com.example.backend.model.LeagueMember;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LeagueMemberResponse {
    private Long id;
    private Long userId;
    private String username;
    private String displayName;
    private String nationality;
    private String avatarUrl;
    private String status;

    @JsonProperty("isAdmin")
    private boolean isAdmin;

    @JsonProperty("isDriver")
    private boolean isDriver;

    @JsonProperty("isGuest")
    private boolean isGuest;

    public static LeagueMemberResponse fromEntity(LeagueMember member) {
        return LeagueMemberResponse.builder()
                .id(member.getId())
                .userId(member.getUser() != null ? member.getUser().getId() : null)
                .username(member.getUser() != null ? member.getUser().getUsername() : null)
                .displayName(member.resolveDisplayName())
                .nationality(member.resolveNationality())
                .avatarUrl(member.resolveAvatarUrl())
                .status(member.getStatus().name())
                .isAdmin(member.isAdmin())
                .isDriver(member.isDriver())
                .isGuest(member.isGuest())
                .build();
    }
}
