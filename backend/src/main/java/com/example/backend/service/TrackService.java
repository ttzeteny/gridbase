package com.example.backend.service;

import com.example.backend.dto.response.TrackResponse;
import com.example.backend.model.Track;
import com.example.backend.repository.TrackRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TrackService {

    private final TrackRepository trackRepository;

    public List<TrackResponse> searchCatalog(String q, String platform) {
        String query = q == null ? "" : q.trim();
        String plat = platform == null || platform.isBlank() ? null : platform.trim();
        return trackRepository.searchCatalog(query, plat).stream()
                .map(TrackResponse::fromEntity)
                .toList();
    }

    /**
     * Resolve a track for an event: prefer catalog match by name (any platform),
     * otherwise create a non-catalog custom track.
     */
    public Track resolveOrCreate(String trackName, String trackLocation) {
        String name = trackName.trim();
        List<Track> matches = trackRepository.findByNameIgnoreCase(name);
        if (!matches.isEmpty()) {
            return matches.stream()
                    .filter(Track::isCatalog)
                    .findFirst()
                    .orElse(matches.get(0));
        }
        return trackRepository.save(Track.builder()
                .name(name)
                .location(blankToNull(trackLocation))
                .platform(null)
                .isCatalog(false)
                .build());
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
