package com.example.backend.dto.request;

import com.example.backend.model.LeagueType;
import lombok.Data;

@Data
public class LeagueCreateRequest {
    private String name;
    private String description;
    private LeagueType type;
    private boolean isPublic;
    private String discordUrl;
    private String contactEmail;
    private String joinInstructions;
}