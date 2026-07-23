package com.example.backend.repository;

import com.example.backend.model.LeagueMessage;
import com.example.backend.model.MessageStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LeagueMessageRepository extends JpaRepository<LeagueMessage, Long> {
    List<LeagueMessage> findByToUserIdOrderByCreatedAtDesc(Long toUserId);

    long countByToUserIdAndStatus(Long toUserId, MessageStatus status);

    List<LeagueMessage> findByRelatedMembershipId(Long membershipId);

    List<LeagueMessage> findByRelatedMembershipIdAndStatusIn(Long membershipId, List<MessageStatus> statuses);

    void deleteByRelatedMembershipId(Long membershipId);

    void deleteByLeagueId(Long leagueId);

    void deleteByToUserIdOrFromUserId(Long toUserId, Long fromUserId);
}
