package com.example.backend.controller;

import com.example.backend.dto.response.TrackResponse;
import com.example.backend.service.TrackService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tracks")
@RequiredArgsConstructor
public class TrackController {

    private final TrackService trackService;

    @GetMapping
    public ResponseEntity<List<TrackResponse>> searchTracks(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String platform) {
        return ResponseEntity.ok(trackService.searchCatalog(q, platform));
    }
}
