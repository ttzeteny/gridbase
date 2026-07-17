package com.example.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LeagueInviteRequest {
    @NotBlank(message = "Username or email is required")
    private String usernameOrEmail;
}
