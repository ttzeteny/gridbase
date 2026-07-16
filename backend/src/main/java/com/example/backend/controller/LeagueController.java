package com.example.backend.controller;

import com.example.backend.dto.request.LeagueCreateRequest;
import com.example.backend.dto.response.LeagueMemberResponse;
import com.example.backend.dto.response.LeagueResponse;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.security.SecurityUtils;
import com.example.backend.service.LeagueMemberService;
import com.example.backend.service.LeagueService;
import com.example.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/leagues")
@RequiredArgsConstructor
public class LeagueController {

    private final LeagueService leagueService;
    private final LeagueMemberService leagueMemberService;
    private final UserService userService;

    private Long getCurrentUserId() {
        String email = SecurityUtils.getCurrentUserEmail();
        return userService.getUserByEmail(email).getId();
    }

    @GetMapping
    public ResponseEntity<List<LeagueResponse>> getPublicLeagues() {
        List<LeagueResponse> responses = leagueService.getPublicLeagues().stream()
                .map(LeagueResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{leagueId}")
    public ResponseEntity<LeagueResponse> getLeagueById(@PathVariable Long leagueId) {
        League league = leagueService.getPublicLeagueById(leagueId);
        return ResponseEntity.ok(LeagueResponse.fromEntity(league));
    }

    @PostMapping
    public ResponseEntity<LeagueResponse> createLeague(@Valid @RequestBody LeagueCreateRequest request) {
        League leagueData = League.builder()
                .name(request.getName())
                .description(request.getDescription())
                .type(request.getType())
                .isPublic(request.isPublic())
                .discordUrl(request.getDiscordUrl())
                .contactEmail(request.getContactEmail())
                .joinInstructions(request.getJoinInstructions())
                .build();

        League createdLeague = leagueService.createLeague(getCurrentUserId(), leagueData);
        return ResponseEntity.status(HttpStatus.CREATED).body(LeagueResponse.fromEntity(createdLeague));
    }

    @PostMapping("/{leagueId}/join")
    public ResponseEntity<String> joinLeague(@PathVariable Long leagueId) {
        leagueMemberService.applyToLeague(getCurrentUserId(), leagueId);
        return ResponseEntity.ok("Request sent successfully, waiting for approval.");
    }

    @GetMapping("/{leagueId}/applications")
    public ResponseEntity<List<LeagueMemberResponse>> getPendingApplications(@PathVariable Long leagueId) {
        List<LeagueMemberResponse> applications = leagueMemberService
                .getPendingApplications(leagueId, getCurrentUserId()).stream()
                .map(LeagueMemberResponse::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(applications);
    }

    @PostMapping("/applications/{membershipId}/approve")
    public ResponseEntity<String> approveApplication(@PathVariable Long membershipId) {
        leagueMemberService.approveApplication(getCurrentUserId(), membershipId);
        return ResponseEntity.ok("Driver's request approved successfully.");
    }

    @PostMapping("/applications/{membershipId}/reject")
    public ResponseEntity<String> rejectApplication(@PathVariable Long membershipId) {
        leagueMemberService.rejectApplication(getCurrentUserId(), membershipId);
        return ResponseEntity.ok("Driver's request rejected.");
    }
}
