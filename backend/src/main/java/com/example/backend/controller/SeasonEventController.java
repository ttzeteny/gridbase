package com.example.backend.controller;

import com.example.backend.dto.request.EventCreateRequest;
import com.example.backend.dto.request.EventUpdateRequest;
import com.example.backend.dto.request.SeasonCreateRequest;
import com.example.backend.dto.request.SessionCreateRequest;
import com.example.backend.dto.request.SessionResultsRequest;
import com.example.backend.dto.request.SessionUpdateRequest;
import com.example.backend.dto.response.EventResponse;
import com.example.backend.dto.response.SeasonResponse;
import com.example.backend.dto.response.SeasonStandingsResponse;
import com.example.backend.dto.response.SessionResponse;
import com.example.backend.security.SecurityUtils;
import com.example.backend.service.EventService;
import com.example.backend.service.SeasonService;
import com.example.backend.service.StandingsService;
import com.example.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class SeasonEventController {

    private final SeasonService seasonService;
    private final EventService eventService;
    private final StandingsService standingsService;
    private final UserService userService;

    private Long getCurrentUserId() {
        return userService.getUserByEmail(SecurityUtils.getCurrentUserEmail()).getId();
    }

    @PutMapping("/api/seasons/{seasonId}")
    public ResponseEntity<SeasonResponse> updateSeason(
            @PathVariable Long seasonId,
            @Valid @RequestBody SeasonCreateRequest request) {
        var season = seasonService.updateSeason(
                seasonId, getCurrentUserId(), request.getName(), request.isActive());
        return ResponseEntity.ok(SeasonResponse.fromEntity(season));
    }

    @DeleteMapping("/api/seasons/{seasonId}")
    public ResponseEntity<Void> deleteSeason(@PathVariable Long seasonId) {
        seasonService.deleteSeason(seasonId, getCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/seasons/{seasonId}/standings")
    public ResponseEntity<SeasonStandingsResponse> getStandings(@PathVariable Long seasonId) {
        return ResponseEntity.ok(standingsService.getStandings(seasonId, getCurrentUserIdOrNull()));
    }

    @GetMapping("/api/seasons/{seasonId}/events")
    public ResponseEntity<List<EventResponse>> getEvents(@PathVariable Long seasonId) {
        return ResponseEntity.ok(eventService.getEventsForSeason(seasonId, getCurrentUserIdOrNull()));
    }

    @PostMapping("/api/seasons/{seasonId}/events")
    public ResponseEntity<EventResponse> createEvent(
            @PathVariable Long seasonId,
            @Valid @RequestBody EventCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.createEvent(seasonId, getCurrentUserId(), request));
    }

    @GetMapping("/api/events/{eventId}")
    public ResponseEntity<EventResponse> getEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(eventService.getEventResponse(eventId, getCurrentUserIdOrNull()));
    }

    @PutMapping("/api/events/{eventId}")
    public ResponseEntity<EventResponse> updateEvent(
            @PathVariable Long eventId,
            @Valid @RequestBody EventUpdateRequest request) {
        return ResponseEntity.ok(eventService.updateEvent(eventId, getCurrentUserId(), request));
    }

    @DeleteMapping("/api/events/{eventId}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long eventId) {
        eventService.deleteEvent(eventId, getCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/api/events/{eventId}/sessions")
    public ResponseEntity<EventResponse> addSession(
            @PathVariable Long eventId,
            @Valid @RequestBody SessionCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(eventService.addSession(eventId, getCurrentUserId(), request));
    }

    @PutMapping("/api/sessions/{sessionId}")
    public ResponseEntity<EventResponse> updateSession(
            @PathVariable Long sessionId,
            @Valid @RequestBody SessionUpdateRequest request) {
        return ResponseEntity.ok(eventService.updateSession(sessionId, getCurrentUserId(), request));
    }

    @DeleteMapping("/api/sessions/{sessionId}")
    public ResponseEntity<EventResponse> deleteSession(@PathVariable Long sessionId) {
        return ResponseEntity.ok(eventService.deleteSession(sessionId, getCurrentUserId()));
    }

    @PostMapping("/api/sessions/{sessionId}/results")
    public ResponseEntity<SessionResponse> uploadResults(
            @PathVariable Long sessionId,
            @Valid @RequestBody SessionResultsRequest request) {
        return ResponseEntity.ok(eventService.uploadResults(sessionId, getCurrentUserId(), request));
    }

    @DeleteMapping("/api/sessions/{sessionId}/results")
    public ResponseEntity<SessionResponse> deleteResults(@PathVariable Long sessionId) {
        return ResponseEntity.ok(eventService.deleteResults(sessionId, getCurrentUserId()));
    }

    private Long getCurrentUserIdOrNull() {
        try {
            return getCurrentUserId();
        } catch (Exception e) {
            return null;
        }
    }
}
