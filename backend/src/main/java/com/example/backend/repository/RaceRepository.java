package com.example.backend.repository;

import com.example.backend.model.Race;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RaceRepository extends JpaRepository<Race, Long> {
    List<Race> findBySeasonId(Long seasonId);
}