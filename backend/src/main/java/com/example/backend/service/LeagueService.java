package com.example.backend.service;

import com.example.backend.exception.ForbiddenException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.model.LeagueType;
import com.example.backend.model.MemberStatus;
import com.example.backend.model.User;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeagueService {

    private final LeagueRepository leagueRepository;
    private final LeagueMemberRepository leagueMemberRepository;
    private final UserService userService;
    private final CascadeDeletionService cascadeDeletionService;

    public List<League> getPublicLeagues() {
        return leagueRepository.findByIsPublicTrue();
    }

    public League getLeagueById(Long id) {
        return leagueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("League not found"));
    }

    public League getPublicLeagueById(Long id) {
        League league = getLeagueById(id);
        if (!league.isPublic()) {
            throw new ResourceNotFoundException("League not found");
        }
        return league;
    }

    @Transactional
    public League createLeague(Long ownerId, League leagueData, boolean ownerIsDriver) {
        applyCustomTypeLabel(leagueData);
        User owner = userService.getUserById(ownerId);
        leagueData.setOwner(owner);

        League savedLeague = leagueRepository.save(leagueData);

        LeagueMember ownerMembership = LeagueMember.builder()
                .user(owner)
                .league(savedLeague)
                .displayName(owner.getUsername())
                .nationality(owner.getNationality())
                .isAdmin(true)
                .isDriver(ownerIsDriver)
                .isGuest(false)
                .status(MemberStatus.APPROVED)
                .build();

        leagueMemberRepository.save(ownerMembership);

        return savedLeague;
    }

    public List<League> getLeaguesForUser(Long userId) {
        return leagueMemberRepository.findByUserIdAndStatus(userId, MemberStatus.APPROVED).stream()
                .map(LeagueMember::getLeague)
                .toList();
    }

    public League getLeagueForViewer(Long leagueId, Long viewerUserId) {
        League league = getLeagueById(leagueId);
        if (league.isPublic()) {
            return league;
        }
        if (viewerUserId == null) {
            throw new ResourceNotFoundException("League not found");
        }
        boolean isMember = leagueMemberRepository.findByUserIdAndLeagueId(viewerUserId, leagueId)
                .filter(m -> m.getStatus() == MemberStatus.APPROVED || m.getStatus() == MemberStatus.INVITED)
                .isPresent();
        if (!isMember) {
            throw new ResourceNotFoundException("League not found");
        }
        return league;
    }

    @Transactional
    public League updateLeague(Long leagueId, Long actorUserId, League updates) {
        League league = getLeagueById(leagueId);
        verifyAdminAccess(actorUserId, leagueId);

        if (updates.getName() != null) {
            league.setName(updates.getName());
        }
        // Always apply description so clearing the field persists (empty string → null)
        league.setDescription(
                updates.getDescription() != null && !updates.getDescription().isBlank()
                        ? updates.getDescription()
                        : null);
        if (updates.getType() != null) {
            league.setType(updates.getType());
        }
        applyCustomTypeLabelFromUpdate(league, updates.getCustomTypeLabel());
        league.setPublic(updates.isPublic());
        league.setDiscordUrl(updates.getDiscordUrl());
        league.setContactEmail(updates.getContactEmail());
        league.setJoinInstructions(updates.getJoinInstructions());

        return leagueRepository.save(league);
    }

    @Transactional
    public League updateLeagueImage(Long leagueId, Long actorUserId, String imageUrl) {
        League league = getLeagueById(leagueId);
        verifyAdminAccess(actorUserId, leagueId);
        league.setImageUrl(imageUrl);
        return leagueRepository.save(league);
    }

    @Transactional
    public void deleteLeague(Long leagueId, Long actorUserId) {
        League league = getLeagueById(leagueId);
        if (!league.getOwner().getId().equals(actorUserId)) {
            throw new ForbiddenException("Only the league owner can delete this league");
        }
        cascadeDeletionService.deleteLeague(league);
    }

    public void verifyAdminAccess(Long adminUserId, Long leagueId) {
        LeagueMember adminMembership = leagueMemberRepository
                .findByUserIdAndLeagueId(adminUserId, leagueId)
                .orElseThrow(() -> new com.example.backend.exception.ForbiddenException(
                        "You are not a member of this league"));

        if (!adminMembership.isAdmin() || adminMembership.getStatus() != MemberStatus.APPROVED) {
            throw new com.example.backend.exception.ForbiddenException(
                    "You don't have permission to manage this league");
        }
    }

    public boolean isApprovedAdmin(Long userId, Long leagueId) {
        return leagueMemberRepository.findByUserIdAndLeagueId(userId, leagueId)
                .filter(m -> m.isAdmin() && m.getStatus() == MemberStatus.APPROVED)
                .isPresent();
    }

    private void applyCustomTypeLabel(League league) {
        if (league.getType() == LeagueType.CUSTOM) {
            String label = league.getCustomTypeLabel();
            if (label == null || label.isBlank()) {
                throw new IllegalArgumentException("Custom type label is required when type is CUSTOM");
            }
            league.setCustomTypeLabel(label.trim());
        } else {
            league.setCustomTypeLabel(null);
        }
    }

    private void applyCustomTypeLabelFromUpdate(League league, String customTypeLabel) {
        if (league.getType() == LeagueType.CUSTOM) {
            String label = customTypeLabel != null ? customTypeLabel : league.getCustomTypeLabel();
            if (label == null || label.isBlank()) {
                throw new IllegalArgumentException("Custom type label is required when type is CUSTOM");
            }
            league.setCustomTypeLabel(label.trim());
        } else {
            league.setCustomTypeLabel(null);
        }
    }
}
