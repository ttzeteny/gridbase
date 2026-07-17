package com.example.backend.repository;

import com.example.backend.model.SessionResultEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SessionResultEntryRepository extends JpaRepository<SessionResultEntry, Long> {
    List<SessionResultEntry> findByResultSetIdOrderByPositionAsc(Long resultSetId);

    void deleteByResultSetId(Long resultSetId);

    void deleteByLeagueMemberId(Long leagueMemberId);

    boolean existsByLeagueMemberId(Long leagueMemberId);
}
