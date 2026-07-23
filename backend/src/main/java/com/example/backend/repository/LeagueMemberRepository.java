package com.example.backend.repository;

import com.example.backend.model.LeagueMember;
import com.example.backend.model.MemberStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface LeagueMemberRepository extends JpaRepository<LeagueMember, Long> {

    List<LeagueMember> findByLeagueId(Long leagueId);

    Optional<LeagueMember> findByUserIdAndLeagueId(Long userId, Long leagueId);

    List<LeagueMember> findByLeagueIdAndStatus(Long leagueId, MemberStatus status);

    List<LeagueMember> findByUserIdAndStatus(Long userId, MemberStatus status);

    List<LeagueMember> findByUserId(Long userId);

    List<LeagueMember> findByLeagueIdAndIsAdminTrueAndStatus(Long leagueId, MemberStatus status);

    void deleteByLeagueId(Long leagueId);
}