package com.example.backend.repository;

import com.example.backend.model.SessionResultSet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SessionResultSetRepository extends JpaRepository<SessionResultSet, Long> {
    Optional<SessionResultSet> findBySessionId(Long sessionId);

    void deleteBySessionId(Long sessionId);

    List<SessionResultSet> findByUploadedById(Long userId);
}
