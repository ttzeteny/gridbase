package com.example.backend.dto.response;

import com.example.backend.model.Track;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class TrackResponse {
    private Long id;
    private String name;
    private String location;
    private Integer lengthInMeters;
    private String platform;

    @JsonProperty("isCatalog")
    private boolean isCatalog;

    public static TrackResponse fromEntity(Track track) {
        return TrackResponse.builder()
                .id(track.getId())
                .name(track.getName())
                .location(track.getLocation())
                .lengthInMeters(track.getLengthInMeters())
                .platform(track.getPlatform())
                .isCatalog(track.isCatalog())
                .build();
    }
}
