package com.example.backend.service;

import com.example.backend.dto.request.LeagueScoringRequest;
import com.example.backend.dto.response.LeagueScoringResponse;
import com.example.backend.model.League;
import com.example.backend.model.PointAllocation;
import com.example.backend.repository.LeagueRepository;
import com.example.backend.repository.PointAllocationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ScoringService {

    private final LeagueRepository leagueRepository;
    private final PointAllocationRepository pointAllocationRepository;
    private final LeagueService leagueService;

    @Transactional(readOnly = true)
    public LeagueScoringResponse getScoring(Long leagueId, Long viewerUserId) {
        League league = leagueService.getLeagueForViewer(leagueId, viewerUserId);
        List<PointAllocation> allocations =
                pointAllocationRepository.findByLeagueIdOrderByPositionAsc(leagueId);
        return LeagueScoringResponse.from(league, allocations);
    }

    @Transactional
    public LeagueScoringResponse updateScoring(Long leagueId, Long actorUserId, LeagueScoringRequest request) {
        League league = leagueService.getLeagueById(leagueId);
        leagueService.verifyAdminAccess(actorUserId, leagueId);

        validateAllocations(request.getAllocations());

        Integer bonus = request.getFastestLapBonus();
        league.setFastestLapBonus(bonus != null && bonus > 0 ? bonus : null);
        leagueRepository.save(league);

        pointAllocationRepository.deleteByLeagueId(leagueId);
        pointAllocationRepository.flush();

        List<PointAllocation> saved = request.getAllocations().stream()
                .sorted((a, b) -> Integer.compare(a.getPosition(), b.getPosition()))
                .map(item -> pointAllocationRepository.save(PointAllocation.builder()
                        .league(league)
                        .position(item.getPosition())
                        .points(item.getPoints())
                        .build()))
                .toList();

        return LeagueScoringResponse.from(league, saved);
    }

    private void validateAllocations(List<LeagueScoringRequest.AllocationItem> allocations) {
        Set<Integer> seen = new HashSet<>();
        for (LeagueScoringRequest.AllocationItem item : allocations) {
            if (!seen.add(item.getPosition())) {
                throw new IllegalArgumentException("Duplicate position in scoring allocations: " + item.getPosition());
            }
        }
    }
}
