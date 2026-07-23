package com.example.backend.service;

import com.example.backend.exception.ConflictException;
import com.example.backend.exception.ForbiddenException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.*;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueMessageRepository;
import com.example.backend.repository.SessionResultEntryRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LeagueMemberService {

    private final LeagueMemberRepository leagueMemberRepository;
    private final LeagueMessageRepository leagueMessageRepository;
    private final SessionResultEntryRepository sessionResultEntryRepository;
    private final UserService userService;
    private final LeagueService leagueService;
    private final UserRepository userRepository;
    private final CascadeDeletionService cascadeDeletionService;

    @Transactional
    public LeagueMember applyToLeague(Long userId, Long leagueId) {
        User user = userService.getUserById(userId);
        League league = leagueService.getLeagueById(leagueId);

        Optional<LeagueMember> existingMember = leagueMemberRepository.findByUserIdAndLeagueId(userId, leagueId);
        if (existingMember.isPresent()) {
            MemberStatus status = existingMember.get().getStatus();
            if (status == MemberStatus.APPROVED || status == MemberStatus.PENDING || status == MemberStatus.INVITED) {
                throw new ConflictException("You have already requested to join or already have been accepted");
            }
            if (status == MemberStatus.BANNED) {
                throw new ForbiddenException("You are banned from this league");
            }

            // REJECTED (or any other non-active status): allow reapply on the same membership row
            LeagueMember membership = existingMember.get();
            membership.setStatus(MemberStatus.PENDING);
            membership.setDisplayName(null);
            membership.setNationality(user.getNationality());
            membership.setAdmin(false);
            membership.setDriver(true);
            membership.setGuest(false);
            LeagueMember saved = leagueMemberRepository.save(membership);
            notifyAdminsOfApplication(user, league, saved);
            createSystemMessage(user, league, saved, MessageType.APPLICATION_SENT);
            return saved;
        }

        LeagueMember newMember = LeagueMember.builder()
                .user(user)
                .league(league)
                .nationality(user.getNationality())
                .isAdmin(false)
                .isDriver(true)
                .isGuest(false)
                .status(MemberStatus.PENDING)
                .build();

        LeagueMember saved = leagueMemberRepository.save(newMember);
        notifyAdminsOfApplication(user, league, saved);
        createSystemMessage(user, league, saved, MessageType.APPLICATION_SENT);
        return saved;
    }

    @Transactional
    public LeagueMember inviteUser(Long adminUserId, Long leagueId, String usernameOrEmail) {
        leagueService.verifyAdminAccess(adminUserId, leagueId);
        League league = leagueService.getLeagueById(leagueId);
        User admin = userService.getUserById(adminUserId);

        User invitee = userRepository.findByUsername(usernameOrEmail)
                .or(() -> userRepository.findByEmail(usernameOrEmail))
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (invitee.getId().equals(adminUserId)) {
            throw new ConflictException("You cannot invite yourself");
        }

        Optional<LeagueMember> existing = leagueMemberRepository.findByUserIdAndLeagueId(invitee.getId(), leagueId);
        if (existing.isPresent()) {
            MemberStatus status = existing.get().getStatus();
            if (status == MemberStatus.APPROVED || status == MemberStatus.PENDING || status == MemberStatus.INVITED) {
                throw new ConflictException("This user is already a member or has a pending invite/application");
            }
            LeagueMember membership = existing.get();
            membership.setStatus(MemberStatus.INVITED);
            membership.setDisplayName(null);
            membership.setNationality(invitee.getNationality());
            LeagueMember saved = leagueMemberRepository.save(membership);
            createInviteMessage(admin, invitee, league, saved);
            return saved;
        }

        LeagueMember membership = LeagueMember.builder()
                .user(invitee)
                .league(league)
                .nationality(invitee.getNationality())
                .isAdmin(false)
                .isDriver(true)
                .isGuest(false)
                .status(MemberStatus.INVITED)
                .build();

        LeagueMember saved = leagueMemberRepository.save(membership);
        createInviteMessage(admin, invitee, league, saved);
        return saved;
    }

    @Transactional
    public LeagueMember addGuest(Long adminUserId, Long leagueId, String displayName, String nationality) {
        leagueService.verifyAdminAccess(adminUserId, leagueId);
        League league = leagueService.getLeagueById(leagueId);

        LeagueMember guest = LeagueMember.builder()
                .user(null)
                .league(league)
                .displayName(displayName.trim())
                .nationality(nationality.trim())
                .isAdmin(false)
                .isDriver(true)
                .isGuest(true)
                .status(MemberStatus.APPROVED)
                .build();

        return leagueMemberRepository.save(guest);
    }

    @Transactional
    public void approveApplication(Long adminUserId, Long membershipIdToApprove) {
        LeagueMember membership = getMembershipOrThrow(membershipIdToApprove);
        leagueService.verifyAdminAccess(adminUserId, membership.getLeague().getId());

        if (membership.getStatus() != MemberStatus.PENDING) {
            throw new ConflictException("Only pending applications can be approved");
        }

        membership.setStatus(MemberStatus.APPROVED);
        leagueMemberRepository.save(membership);
        closeApplicationMessages(membership, MessageStatus.ACCEPTED);
        if (membership.getUser() != null) {
            createSystemMessage(
                    membership.getUser(),
                    membership.getLeague(),
                    membership,
                    MessageType.APPLICATION_APPROVED);
        }
    }

    @Transactional
    public void rejectApplication(Long adminUserId, Long membershipIdToReject) {
        LeagueMember membership = getMembershipOrThrow(membershipIdToReject);
        leagueService.verifyAdminAccess(adminUserId, membership.getLeague().getId());

        if (membership.getStatus() != MemberStatus.PENDING) {
            throw new ConflictException("Only pending applications can be rejected");
        }

        membership.setStatus(MemberStatus.REJECTED);
        leagueMemberRepository.save(membership);
        closeApplicationMessages(membership, MessageStatus.DECLINED);
        if (membership.getUser() != null) {
            createSystemMessage(
                    membership.getUser(),
                    membership.getLeague(),
                    membership,
                    MessageType.APPLICATION_REJECTED);
        }
    }

    @Transactional
    public void removeMember(Long adminUserId, Long leagueId, Long membershipId) {
        leagueService.verifyAdminAccess(adminUserId, leagueId);
        LeagueMember member = getMembershipOrThrow(membershipId);

        if (!member.getLeague().getId().equals(leagueId)) {
            throw new ResourceNotFoundException("Membership not found");
        }

        League league = leagueService.getLeagueById(leagueId);
        if (member.getUser() != null && member.getUser().getId().equals(league.getOwner().getId())) {
            throw new ConflictException("The league owner cannot be removed");
        }

        cascadeDeletionService.deleteMember(member);
    }

    @Transactional
    public LeagueMember updateDriverStatus(
            Long actorUserId, Long leagueId, Long membershipId, boolean isDriver) {
        LeagueMember member = getMembershipOrThrow(membershipId);
        if (!member.getLeague().getId().equals(leagueId)) {
            throw new ResourceNotFoundException("Membership not found");
        }

        League league = leagueService.getLeagueById(leagueId);
        boolean isOwnerMembership =
                member.getUser() != null && member.getUser().getId().equals(league.getOwner().getId());
        boolean isSelf =
                member.getUser() != null && member.getUser().getId().equals(actorUserId);

        if (isOwnerMembership && isSelf) {
            // Owner may toggle their own driver flag
        } else {
            leagueService.verifyAdminAccess(actorUserId, leagueId);
            if (isOwnerMembership) {
                throw new ForbiddenException("Only the owner can change their own driver status");
            }
        }

        if (!isDriver && sessionResultEntryRepository.existsByLeagueMemberId(membershipId)) {
            throw new IllegalArgumentException(
                    "Cannot opt out of driving while this member has recorded session results");
        }

        member.setDriver(isDriver);
        return leagueMemberRepository.save(member);
    }

    public List<LeagueMember> getPendingApplications(Long leagueId, Long adminUserId) {
        leagueService.verifyAdminAccess(adminUserId, leagueId);
        return leagueMemberRepository.findByLeagueIdAndStatus(leagueId, MemberStatus.PENDING);
    }

    public List<LeagueMember> getApprovedMembers(Long leagueId) {
        return leagueMemberRepository.findByLeagueIdAndStatus(leagueId, MemberStatus.APPROVED);
    }

    public LeagueMember getMembershipOrThrow(Long membershipId) {
        return leagueMemberRepository.findById(membershipId)
                .orElseThrow(() -> new ResourceNotFoundException("Membership not found"));
    }

    private void notifyAdminsOfApplication(User applicant, League league, LeagueMember membership) {
        List<LeagueMember> admins = leagueMemberRepository
                .findByLeagueIdAndIsAdminTrueAndStatus(league.getId(), MemberStatus.APPROVED);

        for (LeagueMember adminMembership : admins) {
            if (adminMembership.getUser() == null) {
                continue;
            }
            LeagueMessage message = LeagueMessage.builder()
                    .type(MessageType.JOIN_APPLICATION)
                    .league(league)
                    .fromUser(applicant)
                    .toUser(adminMembership.getUser())
                    .relatedMembership(membership)
                    .status(MessageStatus.UNREAD)
                    .build();
            leagueMessageRepository.save(message);
        }
    }

    private void createInviteMessage(User admin, User invitee, League league, LeagueMember membership) {
        LeagueMessage message = LeagueMessage.builder()
                .type(MessageType.LEAGUE_INVITE)
                .league(league)
                .fromUser(admin)
                .toUser(invitee)
                .relatedMembership(membership)
                .status(MessageStatus.UNREAD)
                .build();
        leagueMessageRepository.save(message);
    }

    private void createSystemMessage(User recipient, League league, LeagueMember membership, MessageType type) {
        LeagueMessage message = LeagueMessage.builder()
                .type(type)
                .league(league)
                .fromUser(null)
                .toUser(recipient)
                .relatedMembership(membership)
                .status(MessageStatus.UNREAD)
                .build();
        leagueMessageRepository.save(message);
    }

    private void closeApplicationMessages(LeagueMember membership, MessageStatus status) {
        List<LeagueMessage> messages = leagueMessageRepository.findByRelatedMembershipId(membership.getId());
        for (LeagueMessage message : messages) {
            if (message.getType() == MessageType.JOIN_APPLICATION
                    && (message.getStatus() == MessageStatus.UNREAD || message.getStatus() == MessageStatus.READ)) {
                message.setStatus(status);
                leagueMessageRepository.save(message);
            }
        }
    }
}
