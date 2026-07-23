package com.example.backend.service;

import com.example.backend.exception.ConflictException;
import com.example.backend.exception.ForbiddenException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.*;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueMessageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeagueMessageService {

    private final LeagueMessageRepository leagueMessageRepository;
    private final LeagueMemberRepository leagueMemberRepository;

    public List<LeagueMessage> getInbox(Long userId) {
        return leagueMessageRepository.findByToUserIdOrderByCreatedAtDesc(userId);
    }

    public long countUnread(Long userId) {
        return leagueMessageRepository.countByToUserIdAndStatus(userId, MessageStatus.UNREAD);
    }

    @Transactional
    public LeagueMessage markRead(Long userId, Long messageId) {
        LeagueMessage message = getOwnedMessage(userId, messageId);
        if (message.getStatus() == MessageStatus.UNREAD) {
            message.setStatus(MessageStatus.READ);
            return leagueMessageRepository.save(message);
        }
        return message;
    }

    @Transactional
    public LeagueMessage acceptInvite(Long userId, Long messageId) {
        LeagueMessage message = getOwnedMessage(userId, messageId);
        if (message.getType() != MessageType.LEAGUE_INVITE) {
            throw new ConflictException("Only league invites can be accepted");
        }
        if (message.getStatus() == MessageStatus.ACCEPTED || message.getStatus() == MessageStatus.DECLINED) {
            throw new ConflictException("This invite has already been handled");
        }

        LeagueMember membership = message.getRelatedMembership();
        if (membership == null) {
            throw new ResourceNotFoundException("Invite membership not found");
        }
        if (membership.getStatus() != MemberStatus.INVITED) {
            throw new ConflictException("This invite is no longer valid");
        }

        membership.setStatus(MemberStatus.APPROVED);
        leagueMemberRepository.save(membership);

        message.setStatus(MessageStatus.ACCEPTED);
        return leagueMessageRepository.save(message);
    }

    @Transactional
    public LeagueMessage declineInvite(Long userId, Long messageId) {
        LeagueMessage message = getOwnedMessage(userId, messageId);
        if (message.getType() != MessageType.LEAGUE_INVITE) {
            throw new ConflictException("Only league invites can be declined");
        }
        if (message.getStatus() == MessageStatus.ACCEPTED || message.getStatus() == MessageStatus.DECLINED) {
            throw new ConflictException("This invite has already been handled");
        }

        LeagueMember membership = message.getRelatedMembership();
        if (membership != null && membership.getStatus() == MemberStatus.INVITED) {
            membership.setStatus(MemberStatus.REJECTED);
            leagueMemberRepository.save(membership);
        }

        message.setStatus(MessageStatus.DECLINED);
        return leagueMessageRepository.save(message);
    }

    @Transactional
    public LeagueMessage dismiss(Long userId, Long messageId) {
        LeagueMessage message = getOwnedMessage(userId, messageId);
        if (message.getType() != MessageType.JOIN_APPLICATION) {
            throw new ConflictException("Only application notifications can be dismissed this way");
        }
        message.setStatus(MessageStatus.DISMISSED);
        return leagueMessageRepository.save(message);
    }

    private LeagueMessage getOwnedMessage(Long userId, Long messageId) {
        LeagueMessage message = leagueMessageRepository.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        if (!message.getToUser().getId().equals(userId)) {
            throw new ForbiddenException("You cannot access this message");
        }
        return message;
    }
}
