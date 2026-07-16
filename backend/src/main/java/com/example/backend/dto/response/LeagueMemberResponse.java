package com.example.backend.dto.response;

import com.example.backend.model.LeagueMember;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class LeagueMemberResponse {
    private Long id;
    private Long userId;
    private String username;
    private String status;
    private boolean isAdmin;
    private boolean isDriver;

    public static LeagueMemberResponse fromEntity(LeagueMember member) {
        return LeagueMemberResponse.builder()
                .id(member.getId())
                .userId(member.getUser().getId())
                .username(member.getUser().getUsername())
                .status(member.getStatus().name())
                .isAdmin(member.isAdmin())
                .isDriver(member.isDriver())
                .build();
    }
}
