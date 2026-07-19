package com.example.backend.controller;

import com.example.backend.dto.request.*;
import com.example.backend.dto.response.LeagueMemberResponse;
import com.example.backend.dto.response.LeagueResponse;
import com.example.backend.dto.response.LeagueScoringResponse;
import com.example.backend.dto.response.SeasonResponse;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.security.SecurityUtils;
import com.example.backend.service.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/leagues")
@RequiredArgsConstructor
public class LeagueController {

    private final LeagueService leagueService;
    private final LeagueMemberService leagueMemberService;
    private final UserService userService;
    private final FileStorageService fileStorageService;
    private final SeasonService seasonService;
    private final ScoringService scoringService;

    private Long getCurrentUserId() {
        String email = SecurityUtils.getCurrentUserEmail();
        return userService.getUserByEmail(email).getId();
    }

    private Long getCurrentUserIdOrNull() {
        try {
            return getCurrentUserId();
        } catch (Exception e) {
            return null;
        }
    }

    @GetMapping
    public ResponseEntity<List<LeagueResponse>> getPublicLeagues() {
        List<LeagueResponse> responses = leagueService.getPublicLeagues().stream()
                .map(LeagueResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<LeagueResponse>> getMyLeagues() {
        List<LeagueResponse> responses = leagueService.getLeaguesForUser(getCurrentUserId()).stream()
                .map(LeagueResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{leagueId}")
    public ResponseEntity<LeagueResponse> getLeagueById(@PathVariable Long leagueId) {
        League league = leagueService.getLeagueForViewer(leagueId, getCurrentUserIdOrNull());
        return ResponseEntity.ok(LeagueResponse.fromEntity(league));
    }

    @PostMapping
    public ResponseEntity<LeagueResponse> createLeague(@Valid @RequestBody LeagueCreateRequest request) {
        League leagueData = League.builder()
                .name(request.getName())
                .description(request.getDescription())
                .type(request.getType())
                .customTypeLabel(request.getCustomTypeLabel())
                .isPublic(request.isPublic())
                .discordUrl(request.getDiscordUrl())
                .contactEmail(request.getContactEmail())
                .joinInstructions(request.getJoinInstructions())
                .build();

        League createdLeague = leagueService.createLeague(
                getCurrentUserId(), leagueData, request.isOwnerIsDriver());
        return ResponseEntity.status(HttpStatus.CREATED).body(LeagueResponse.fromEntity(createdLeague));
    }

    @PutMapping("/{leagueId}")
    public ResponseEntity<LeagueResponse> updateLeague(
            @PathVariable Long leagueId,
            @Valid @RequestBody LeagueUpdateRequest request) {
        League updates = League.builder()
                .name(request.getName())
                .description(request.getDescription())
                .type(request.getType())
                .customTypeLabel(request.getCustomTypeLabel())
                .isPublic(request.isPublic())
                .discordUrl(request.getDiscordUrl())
                .contactEmail(request.getContactEmail())
                .joinInstructions(request.getJoinInstructions())
                .build();
        League updated = leagueService.updateLeague(leagueId, getCurrentUserId(), updates);
        return ResponseEntity.ok(LeagueResponse.fromEntity(updated));
    }

    @PostMapping(value = "/{leagueId}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<LeagueResponse> uploadLeagueImage(
            @PathVariable Long leagueId,
            @RequestParam("file") MultipartFile file) {
        String url = fileStorageService.storeLeagueImage(file);
        League updated = leagueService.updateLeagueImage(leagueId, getCurrentUserId(), url);
        return ResponseEntity.ok(LeagueResponse.fromEntity(updated));
    }

    @DeleteMapping("/{leagueId}")
    public ResponseEntity<Void> deleteLeague(@PathVariable Long leagueId) {
        leagueService.deleteLeague(leagueId, getCurrentUserId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{leagueId}/members/{membershipId}")
    public ResponseEntity<Void> removeMember(
            @PathVariable Long leagueId,
            @PathVariable Long membershipId) {
        leagueMemberService.removeMember(getCurrentUserId(), leagueId, membershipId);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{leagueId}/members/{membershipId}")
    public ResponseEntity<LeagueMemberResponse> updateMemberDriver(
            @PathVariable Long leagueId,
            @PathVariable Long membershipId,
            @Valid @RequestBody MemberDriverUpdateRequest request) {
        LeagueMember updated = leagueMemberService.updateDriverStatus(
                getCurrentUserId(), leagueId, membershipId, request.isDriver());
        return ResponseEntity.ok(LeagueMemberResponse.fromEntity(updated));
    }

    @PostMapping("/{leagueId}/join")
    public ResponseEntity<String> joinLeague(@PathVariable Long leagueId) {
        leagueMemberService.applyToLeague(getCurrentUserId(), leagueId);
        return ResponseEntity.ok("Request sent successfully, waiting for approval.");
    }

    @GetMapping("/{leagueId}/members")
    public ResponseEntity<List<LeagueMemberResponse>> getMembers(@PathVariable Long leagueId) {
        leagueService.getLeagueForViewer(leagueId, getCurrentUserIdOrNull());
        List<LeagueMemberResponse> members = leagueMemberService.getApprovedMembers(leagueId).stream()
                .map(LeagueMemberResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(members);
    }

    @PostMapping("/{leagueId}/invite")
    public ResponseEntity<LeagueMemberResponse> inviteUser(
            @PathVariable Long leagueId,
            @Valid @RequestBody LeagueInviteRequest request) {
        LeagueMember member = leagueMemberService.inviteUser(
                getCurrentUserId(), leagueId, request.getUsernameOrEmail());
        return ResponseEntity.status(HttpStatus.CREATED).body(LeagueMemberResponse.fromEntity(member));
    }

    @PostMapping("/{leagueId}/guests")
    public ResponseEntity<LeagueMemberResponse> addGuest(
            @PathVariable Long leagueId,
            @Valid @RequestBody GuestDriverRequest request) {
        LeagueMember guest = leagueMemberService.addGuest(
                getCurrentUserId(), leagueId, request.getDisplayName(), request.getNationality());
        return ResponseEntity.status(HttpStatus.CREATED).body(LeagueMemberResponse.fromEntity(guest));
    }

    @GetMapping("/{leagueId}/applications")
    public ResponseEntity<List<LeagueMemberResponse>> getPendingApplications(@PathVariable Long leagueId) {
        List<LeagueMemberResponse> applications = leagueMemberService
                .getPendingApplications(leagueId, getCurrentUserId()).stream()
                .map(LeagueMemberResponse::fromEntity)
                .toList();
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

    @GetMapping("/{leagueId}/scoring")
    public ResponseEntity<LeagueScoringResponse> getScoring(@PathVariable Long leagueId) {
        return ResponseEntity.ok(scoringService.getScoring(leagueId, getCurrentUserIdOrNull()));
    }

    @PutMapping("/{leagueId}/scoring")
    public ResponseEntity<LeagueScoringResponse> updateScoring(
            @PathVariable Long leagueId,
            @Valid @RequestBody LeagueScoringRequest request) {
        return ResponseEntity.ok(scoringService.updateScoring(leagueId, getCurrentUserId(), request));
    }

    @GetMapping("/{leagueId}/seasons")
    public ResponseEntity<List<SeasonResponse>> getSeasons(@PathVariable Long leagueId) {
        leagueService.getLeagueForViewer(leagueId, getCurrentUserIdOrNull());
        List<SeasonResponse> seasons = seasonService.getSeasonsForLeague(leagueId).stream()
                .map(SeasonResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(seasons);
    }

    @PostMapping("/{leagueId}/seasons")
    public ResponseEntity<SeasonResponse> createSeason(
            @PathVariable Long leagueId,
            @Valid @RequestBody SeasonCreateRequest request) {
        var season = seasonService.createSeason(
                leagueId, getCurrentUserId(), request.getName(), request.isActive());
        return ResponseEntity.status(HttpStatus.CREATED).body(SeasonResponse.fromEntity(season));
    }
}
