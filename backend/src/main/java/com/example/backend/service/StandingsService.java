package com.example.backend.service;

import com.example.backend.dto.response.SeasonStandingsResponse;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.*;
import com.example.backend.repository.EventRepository;
import com.example.backend.repository.PointAllocationRepository;
import com.example.backend.repository.SeasonRepository;
import com.example.backend.repository.SessionRepository;
import com.example.backend.repository.SessionResultEntryRepository;
import com.example.backend.repository.SessionResultSetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class StandingsService {

    private final SeasonRepository seasonRepository;
    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final SessionResultSetRepository sessionResultSetRepository;
    private final SessionResultEntryRepository sessionResultEntryRepository;
    private final PointAllocationRepository pointAllocationRepository;
    private final LeagueService leagueService;

    @Transactional(readOnly = true)
    public SeasonStandingsResponse getStandings(Long seasonId, Long viewerUserId) {
        Season season = seasonRepository.findById(seasonId)
                .orElseThrow(() -> new ResourceNotFoundException("Season not found"));
        League league = season.getLeague();
        leagueService.getLeagueForViewer(league.getId(), viewerUserId);

        Map<Integer, Integer> pointsByPosition = new HashMap<>();
        for (PointAllocation allocation :
                pointAllocationRepository.findByLeagueIdOrderByPositionAsc(league.getId())) {
            pointsByPosition.put(allocation.getPosition(), allocation.getPoints());
        }
        int fastestLapBonus = league.getFastestLapBonus() != null && league.getFastestLapBonus() > 0
                ? league.getFastestLapBonus()
                : 0;

        Map<Long, Accumulator> totals = new HashMap<>();

        for (Event event : eventRepository.findBySeasonId(seasonId)) {
            for (Session session : sessionRepository.findByEventId(event.getId())) {
                if (session.getType() != SessionType.RACE) {
                    continue;
                }
                Optional<SessionResultSet> resultSetOpt =
                        sessionResultSetRepository.findBySessionId(session.getId());
                if (resultSetOpt.isEmpty()) {
                    continue;
                }
                List<SessionResultEntry> entries =
                        sessionResultEntryRepository.findByResultSetIdOrderByPositionAsc(
                                resultSetOpt.get().getId());
                if (entries.isEmpty()) {
                    continue;
                }

                applyRaceResults(entries, pointsByPosition, fastestLapBonus, totals);
            }
        }

        List<SeasonStandingsResponse.StandingEntry> standings = new ArrayList<>();
        List<Accumulator> sorted = new ArrayList<>(totals.values());
        sorted.sort((a, b) -> {
            int byPoints = Integer.compare(b.points, a.points);
            if (byPoints != 0) {
                return byPoints;
            }
            int byWins = Integer.compare(b.wins, a.wins);
            if (byWins != 0) {
                return byWins;
            }
            int aBest = a.bestFinish == null ? Integer.MAX_VALUE : a.bestFinish;
            int bBest = b.bestFinish == null ? Integer.MAX_VALUE : b.bestFinish;
            int byBest = Integer.compare(aBest, bBest);
            if (byBest != 0) {
                return byBest;
            }
            return a.displayName.compareToIgnoreCase(b.displayName);
        });

        int rank = 1;
        for (Accumulator acc : sorted) {
            standings.add(SeasonStandingsResponse.StandingEntry.builder()
                    .rank(rank++)
                    .leagueMemberId(acc.leagueMemberId)
                    .displayName(acc.displayName)
                    .nationality(acc.nationality)
                    .avatarUrl(acc.avatarUrl)
                    .points(acc.points)
                    .wins(acc.wins)
                    .bestFinish(acc.bestFinish)
                    .racesCounted(acc.racesCounted)
                    .build());
        }

        return SeasonStandingsResponse.builder()
                .seasonId(season.getId())
                .seasonName(season.getName())
                .leagueId(league.getId())
                .entries(standings)
                .build();
    }

    private void applyRaceResults(
            List<SessionResultEntry> entries,
            Map<Integer, Integer> pointsByPosition,
            int fastestLapBonus,
            Map<Long, Accumulator> totals) {

        SessionResultEntry flWinner = null;
        if (fastestLapBonus > 0) {
            flWinner = resolveFastestLapWinner(entries);
        }

        for (SessionResultEntry entry : entries) {
            LeagueMember member = entry.getLeagueMember();
            Accumulator acc = totals.computeIfAbsent(member.getId(), id -> Accumulator.from(member));
            int racePoints = pointsByPosition.getOrDefault(entry.getPosition(), 0);
            if (flWinner != null && flWinner.getId().equals(entry.getId())) {
                racePoints += fastestLapBonus;
            }
            acc.points += racePoints;
            acc.racesCounted++;
            if (entry.getPosition() == 1) {
                acc.wins++;
            }
            if (acc.bestFinish == null || entry.getPosition() < acc.bestFinish) {
                acc.bestFinish = entry.getPosition();
            }
        }
    }

    /**
     * Best parseable fastest lap wins. On a tied lap time, lowest finishing position wins.
     * Returns null if nobody has a parseable lap or there is an unresolved tie with no position edge.
     */
    static SessionResultEntry resolveFastestLapWinner(List<SessionResultEntry> entries) {
        SessionResultEntry best = null;
        Long bestMillis = null;

        for (SessionResultEntry entry : entries) {
            Long millis = parseLapTimeMillis(entry.getFastestLap());
            if (millis == null) {
                continue;
            }
            if (best == null
                    || millis < bestMillis
                    || (millis.equals(bestMillis) && entry.getPosition() < best.getPosition())) {
                best = entry;
                bestMillis = millis;
            }
        }
        return best;
    }

    /**
     * Parses lap times such as {@code 1:23.456}, {@code 1:23.4}, or {@code 83.456}.
     */
    static Long parseLapTimeMillis(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String value = raw.trim();
        try {
            if (value.contains(":")) {
                String[] parts = value.split(":");
                if (parts.length != 2) {
                    return null;
                }
                int minutes = Integer.parseInt(parts[0].trim());
                double seconds = Double.parseDouble(parts[1].trim());
                return Math.round((minutes * 60 + seconds) * 1000);
            }
            return Math.round(Double.parseDouble(value) * 1000);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static final class Accumulator {
        final Long leagueMemberId;
        final String displayName;
        final String nationality;
        final String avatarUrl;
        int points;
        int wins;
        Integer bestFinish;
        int racesCounted;

        private Accumulator(Long leagueMemberId, String displayName, String nationality, String avatarUrl) {
            this.leagueMemberId = leagueMemberId;
            this.displayName = displayName;
            this.nationality = nationality;
            this.avatarUrl = avatarUrl;
        }

        static Accumulator from(LeagueMember member) {
            return new Accumulator(
                    member.getId(),
                    member.resolveDisplayName(),
                    member.resolveNationality(),
                    member.resolveAvatarUrl());
        }
    }
}
