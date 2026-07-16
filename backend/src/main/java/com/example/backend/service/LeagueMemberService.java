package com.example.backend.service;

import com.example.backend.exception.ConflictException;
import com.example.backend.exception.ForbiddenException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.model.MemberStatus;
import com.example.backend.model.User;
import com.example.backend.repository.LeagueMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LeagueMemberService {

    private final LeagueMemberRepository leagueMemberRepository;
    private final UserService userService;
    private final LeagueService leagueService;

    @Transactional
    public LeagueMember applyToLeague(Long userId, Long leagueId) {
        User user = userService.getUserById(userId);
        League league = leagueService.getLeagueById(leagueId);

        Optional<LeagueMember> existingMember = leagueMemberRepository.findByUserIdAndLeagueId(userId, leagueId);
        if (existingMember.isPresent()) {
            throw new ConflictException("You have already requested to join or already have been accepted");
        }

        LeagueMember newMember = LeagueMember.builder()
                .user(user)
                .league(league)
                .isAdmin(false)
                .isDriver(true)
                .status(MemberStatus.PENDING)
                .build();

        return leagueMemberRepository.save(newMember);
    }

    @Transactional
    public void approveApplication(Long adminUserId, Long membershipIdToApprove) {
        LeagueMember membership = getMembershipOrThrow(membershipIdToApprove);
        verifyAdminAccess(adminUserId, membership.getLeague().getId());

        membership.setStatus(MemberStatus.APPROVED);
        leagueMemberRepository.save(membership);
    }

    @Transactional
    public void rejectApplication(Long adminUserId, Long membershipIdToReject) {
        LeagueMember membership = getMembershipOrThrow(membershipIdToReject);
        verifyAdminAccess(adminUserId, membership.getLeague().getId());

        membership.setStatus(MemberStatus.REJECTED);
        leagueMemberRepository.save(membership);
    }

    public List<LeagueMember> getPendingApplications(Long leagueId, Long adminUserId) {
        verifyAdminAccess(adminUserId, leagueId);
        return leagueMemberRepository.findByLeagueIdAndStatus(leagueId, MemberStatus.PENDING);
    }

    private LeagueMember getMembershipOrThrow(Long membershipId) {
        return leagueMemberRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
    }

    private void verifyAdminAccess(Long adminUserId, Long leagueId) {
        LeagueMember adminMembership = leagueMemberRepository
                .findByUserIdAndLeagueId(adminUserId, leagueId)
                .orElseThrow(() -> new ForbiddenException("You are not a member of this league"));

        if (!adminMembership.isAdmin()) {
            throw new ForbiddenException("You don't have permission to manage applications");
        }
    }
}
