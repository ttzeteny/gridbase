package com.example.backend.repository;

import com.example.backend.model.PointAllocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PointAllocationRepository extends JpaRepository<PointAllocation, Long> {
    List<PointAllocation> findByLeagueIdOrderByPositionAsc(Long leagueId);

    void deleteByLeagueId(Long leagueId);
}
