package com.example.backend.repository;

import com.example.backend.model.League;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeagueRepository extends JpaRepository<League, Long> {
    List<League> findByIsPublicTrue();

    List<League> findByOwnerId(Long ownerId);
}