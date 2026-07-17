package com.example.backend.service;

import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.League;
import com.example.backend.model.Season;
import com.example.backend.repository.SeasonRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SeasonService {

    private final SeasonRepository seasonRepository;
    private final LeagueService leagueService;
    private final CascadeDeletionService cascadeDeletionService;

    public List<Season> getSeasonsForLeague(Long leagueId) {
        leagueService.getLeagueById(leagueId);
        return seasonRepository.findByLeagueId(leagueId);
    }

    public Season getSeasonById(Long seasonId) {
        return seasonRepository.findById(seasonId)
                .orElseThrow(() -> new ResourceNotFoundException("Season not found"));
    }

    @Transactional
    public Season createSeason(Long leagueId, Long actorUserId, String name, boolean isActive) {
        leagueService.verifyAdminAccess(actorUserId, leagueId);
        League league = leagueService.getLeagueById(leagueId);

        Season season = Season.builder()
                .name(name)
                .isActive(isActive)
                .league(league)
                .build();

        return seasonRepository.save(season);
    }

    @Transactional
    public Season updateSeason(Long seasonId, Long actorUserId, String name, Boolean isActive) {
        Season season = getSeasonById(seasonId);
        leagueService.verifyAdminAccess(actorUserId, season.getLeague().getId());

        if (name != null && !name.isBlank()) {
            season.setName(name);
        }
        if (isActive != null) {
            season.setActive(isActive);
        }
        return seasonRepository.save(season);
    }

    @Transactional
    public void deleteSeason(Long seasonId, Long actorUserId) {
        Season season = getSeasonById(seasonId);
        leagueService.verifyAdminAccess(actorUserId, season.getLeague().getId());
        cascadeDeletionService.deleteSeason(season);
    }
}
