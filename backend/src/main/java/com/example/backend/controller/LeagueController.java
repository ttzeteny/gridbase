package com.example.backend.controller;

import com.example.backend.dto.request.LeagueCreateRequest;
import com.example.backend.dto.response.LeagueResponse;
import com.example.backend.model.League;
import com.example.backend.service.LeagueMemberService;
import com.example.backend.service.LeagueService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leagues")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class LeagueController {

    private final LeagueService leagueService;
    private final LeagueMemberService leagueMemberService;

    @GetMapping
    public ResponseEntity<List<LeagueResponse>> getPublicLeagues() {
        List<LeagueResponse> responses = leagueService.getPublicLeagues().stream()
                .map(LeagueResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    @PostMapping
    public ResponseEntity<LeagueResponse> createLeague(
            @RequestHeader("X-User-Id") Long userId,
            @RequestBody LeagueCreateRequest request) {

        League leagueData = League.builder()
                .name(request.getName())
                .description(request.getDescription())
                .type(request.getType())
                .isPublic(request.isPublic())
                .discordUrl(request.getDiscordUrl())
                .contactEmail(request.getContactEmail())
                .joinInstructions(request.getJoinInstructions())
                .build();

        League createdLeague = leagueService.createLeague(userId, leagueData);
        return ResponseEntity.status(HttpStatus.CREATED).body(LeagueResponse.fromEntity(createdLeague));
    }

    @PostMapping("/{leagueId}/join")
    public ResponseEntity<String> joinLeague(
            @RequestHeader("X-User-Id") Long userId,
            @PathVariable Long leagueId) {

        leagueMemberService.applyToLeague(userId, leagueId);
        return ResponseEntity.ok("Request sent successfully, waiting for approval.");
    }

    @PostMapping("/applications/{membershipId}/approve")
    public ResponseEntity<String> approveApplication(
            @RequestHeader("X-User-Id") Long adminUserId,
            @PathVariable Long membershipId) {

        leagueMemberService.approveApplication(adminUserId, membershipId);
        return ResponseEntity.ok("Driver's request approved successfully.");
    }
}