package com.example.backend.service;

import com.example.backend.model.Event;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.model.Season;
import com.example.backend.model.Session;
import com.example.backend.repository.EventRepository;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueMessageRepository;
import com.example.backend.repository.LeagueRepository;
import com.example.backend.repository.PointAllocationRepository;
import com.example.backend.repository.SeasonRepository;
import com.example.backend.repository.SessionRepository;
import com.example.backend.repository.SessionResultEntryRepository;
import com.example.backend.repository.SessionResultSetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Centralizes bottom-up cascade deletes across the League -> Season -> Event ->
 * Session -> ResultSet -> ResultEntry hierarchy. Depends only on repositories so
 * that any higher-level service can reuse it without introducing circular beans.
 * Authorization checks stay in the calling service.
 */
@Service
@RequiredArgsConstructor
public class CascadeDeletionService {

    private final LeagueRepository leagueRepository;
    private final SeasonRepository seasonRepository;
    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final SessionResultSetRepository sessionResultSetRepository;
    private final SessionResultEntryRepository sessionResultEntryRepository;
    private final LeagueMemberRepository leagueMemberRepository;
    private final LeagueMessageRepository leagueMessageRepository;
    private final PointAllocationRepository pointAllocationRepository;

    @Transactional
    public void deleteResultsForSession(Long sessionId) {
        sessionResultSetRepository.findBySessionId(sessionId).ifPresent(set -> {
            sessionResultEntryRepository.deleteByResultSetId(set.getId());
            sessionResultSetRepository.delete(set);
            sessionResultSetRepository.flush();
        });
    }

    @Transactional
    public void deleteSession(Session session) {
        deleteResultsForSession(session.getId());
        sessionRepository.delete(session);
        sessionRepository.flush();
    }

    @Transactional
    public void deleteEvent(Event event) {
        for (Session session : sessionRepository.findByEventId(event.getId())) {
            deleteSession(session);
        }
        eventRepository.delete(event);
        eventRepository.flush();
    }

    @Transactional
    public void deleteSeason(Season season) {
        for (Event event : eventRepository.findBySeasonId(season.getId())) {
            deleteEvent(event);
        }
        seasonRepository.delete(season);
        seasonRepository.flush();
    }

    @Transactional
    public void deleteMember(LeagueMember member) {
        sessionResultEntryRepository.deleteByLeagueMemberId(member.getId());
        leagueMessageRepository.deleteByRelatedMembershipId(member.getId());
        leagueMemberRepository.delete(member);
        leagueMemberRepository.flush();
    }

    @Transactional
    public void deleteLeague(League league) {
        Long leagueId = league.getId();

        leagueMessageRepository.deleteByLeagueId(leagueId);
        leagueMessageRepository.flush();

        List<Season> seasons = seasonRepository.findByLeagueId(leagueId);
        for (Season season : seasons) {
            deleteSeason(season);
        }

        leagueMemberRepository.deleteByLeagueId(leagueId);
        leagueMemberRepository.flush();

        pointAllocationRepository.deleteByLeagueId(leagueId);
        pointAllocationRepository.flush();

        leagueRepository.delete(league);
        leagueRepository.flush();
    }
}
