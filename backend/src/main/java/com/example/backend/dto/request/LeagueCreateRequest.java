package com.example.backend.dto.request;

import com.example.backend.model.LeagueType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class LeagueCreateRequest {

    @NotBlank(message = "League name is required")
    private String name;

    private String description;

    @NotNull(message = "League type is required")
    private LeagueType type;

    /** Required when type is CUSTOM. */
    private String customTypeLabel;

    private boolean isPublic = true;
    private String discordUrl;
    private String contactEmail;
    private String joinInstructions;

    /** When false, owner is admin/organiser only and not on the driver grid. */
    private boolean ownerIsDriver = true;
}
