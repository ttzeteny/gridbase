package com.example.backend.repository;

import com.example.backend.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SessionRepository extends JpaRepository<Session, Long> {
    List<Session> findByEventIdOrderBySortOrderAsc(Long eventId);

    List<Session> findByEventId(Long eventId);
}
