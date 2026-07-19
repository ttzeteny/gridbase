package com.example.backend.service;

import com.example.backend.dto.request.EventCreateRequest;
import com.example.backend.dto.request.EventUpdateRequest;
import com.example.backend.dto.request.SessionCreateRequest;
import com.example.backend.dto.request.SessionResultsRequest;
import com.example.backend.dto.request.SessionUpdateRequest;
import com.example.backend.dto.response.EventResponse;
import com.example.backend.dto.response.SessionResponse;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.*;
import com.example.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final TrackRepository trackRepository;
    private final SeasonService seasonService;
    private final LeagueService leagueService;
    private final LeagueMemberRepository leagueMemberRepository;
    private final SessionResultSetRepository sessionResultSetRepository;
    private final SessionResultEntryRepository sessionResultEntryRepository;
    private final UserService userService;
    private final CascadeDeletionService cascadeDeletionService;
    private final TrackService trackService;

    @Transactional
    public EventResponse createEvent(Long seasonId, Long actorUserId, EventCreateRequest request) {
        Season season = seasonService.getSeasonById(seasonId);
        Long leagueId = season.getLeague().getId();
        leagueService.verifyAdminAccess(actorUserId, leagueId);

        if (request.getSessions() == null || request.getSessions().isEmpty()) {
            throw new IllegalArgumentException("At least one session is required");
        }

        Track track = trackService.resolveOrCreate(request.getTrackName(), request.getTrackLocation());
        if (request.getTrackLocation() != null && !request.getTrackLocation().isBlank()
                && (track.getLocation() == null || track.getLocation().isBlank())) {
            track.setLocation(request.getTrackLocation().trim());
            trackRepository.save(track);
        }

        Event event = Event.builder()
                .name(request.getName())
                .season(season)
                .track(track)
                .notes(request.getNotes())
                .build();

        Event saved = eventRepository.save(event);

        int order = 0;
        for (EventCreateRequest.SessionCreateItem item : request.getSessions()) {
            Integer duration = normalizePositive(item.getDurationMinutes());
            Integer laps = normalizePositive(item.getLapCount());
            validateSessionLength(item.getType(), duration, laps);
            Session session = Session.builder()
                    .event(saved)
                    .type(item.getType())
                    .startsAt(item.getStartsAt())
                    .durationMinutes(duration)
                    .lapCount(laps)
                    .sortOrder(order++)
                    .build();
            sessionRepository.save(session);
        }

        return getEventResponse(saved.getId(), actorUserId);
    }

    @Transactional
    public EventResponse updateEvent(Long eventId, Long actorUserId, EventUpdateRequest request) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        leagueService.verifyAdminAccess(actorUserId, event.getSeason().getLeague().getId());

        if (request.getName() != null && !request.getName().isBlank()) {
            event.setName(request.getName());
        }
        event.setNotes(request.getNotes());

        if (request.getTrackName() != null && !request.getTrackName().isBlank()) {
            Track track = trackService.resolveOrCreate(request.getTrackName(), request.getTrackLocation());
            if (request.getTrackLocation() != null && !request.getTrackLocation().isBlank()
                    && (track.getLocation() == null || track.getLocation().isBlank())) {
                track.setLocation(request.getTrackLocation().trim());
                trackRepository.save(track);
            }
            event.setTrack(track);
        }

        eventRepository.save(event);
        return getEventResponse(eventId, actorUserId);
    }

    @Transactional
    public EventResponse addSession(Long eventId, Long actorUserId, SessionCreateRequest request) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        leagueService.verifyAdminAccess(actorUserId, event.getSeason().getLeague().getId());

        int nextOrder = sessionRepository.findByEventIdOrderBySortOrderAsc(eventId).stream()
                .mapToInt(Session::getSortOrder)
                .max()
                .orElse(-1) + 1;

        Integer duration = normalizePositive(request.getDurationMinutes());
        Integer laps = normalizePositive(request.getLapCount());
        validateSessionLength(request.getType(), duration, laps);

        Session session = Session.builder()
                .event(event)
                .type(request.getType())
                .startsAt(request.getStartsAt())
                .durationMinutes(duration)
                .lapCount(laps)
                .sortOrder(nextOrder)
                .build();
        sessionRepository.save(session);

        return getEventResponse(eventId, actorUserId);
    }

    @Transactional
    public EventResponse updateSession(Long sessionId, Long actorUserId, SessionUpdateRequest request) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        Long eventId = session.getEvent().getId();
        leagueService.verifyAdminAccess(actorUserId, session.getEvent().getSeason().getLeague().getId());

        if (request.getType() != null) {
            session.setType(request.getType());
        }
        if (request.getStartsAt() != null) {
            session.setStartsAt(request.getStartsAt());
        }

        Integer duration = normalizePositive(request.getDurationMinutes());
        Integer laps = normalizePositive(request.getLapCount());
        validateSessionLength(session.getType(), duration, laps);
        session.setDurationMinutes(duration);
        session.setLapCount(laps);

        sessionRepository.save(session);

        return getEventResponse(eventId, actorUserId);
    }

    @Transactional
    public void deleteEvent(Long eventId, Long actorUserId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        leagueService.verifyAdminAccess(actorUserId, event.getSeason().getLeague().getId());
        cascadeDeletionService.deleteEvent(event);
    }

    @Transactional
    public EventResponse deleteSession(Long sessionId, Long actorUserId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        Long eventId = session.getEvent().getId();
        leagueService.verifyAdminAccess(actorUserId, session.getEvent().getSeason().getLeague().getId());
        cascadeDeletionService.deleteSession(session);
        return getEventResponse(eventId, actorUserId);
    }

    @Transactional
    public SessionResponse deleteResults(Long sessionId, Long actorUserId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));
        leagueService.verifyAdminAccess(actorUserId, session.getEvent().getSeason().getLeague().getId());
        cascadeDeletionService.deleteResultsForSession(sessionId);
        return SessionResponse.fromEntity(session, null, List.of());
    }

    public EventResponse getEventResponse(Long eventId) {
        return getEventResponse(eventId, null);
    }

    public EventResponse getEventResponse(Long eventId, Long viewerUserId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));

        Long leagueId = event.getSeason().getLeague().getId();
        leagueService.getLeagueForViewer(leagueId, viewerUserId);

        List<Session> sessions = sessionRepository.findByEventIdOrderBySortOrderAsc(eventId);
        List<SessionResponse> sessionResponses = new ArrayList<>();

        for (Session session : sessions) {
            SessionResultSet resultSet = sessionResultSetRepository.findBySessionId(session.getId()).orElse(null);
            List<SessionResultEntry> entries = resultSet == null
                    ? List.of()
                    : sessionResultEntryRepository.findByResultSetIdOrderByPositionAsc(resultSet.getId());
            sessionResponses.add(SessionResponse.fromEntity(session, resultSet, entries));
        }

        return EventResponse.fromEntity(event, sessionResponses);
    }

    public List<EventResponse> getEventsForSeason(Long seasonId, Long viewerUserId) {
        Season season = seasonService.getSeasonById(seasonId);
        leagueService.getLeagueForViewer(season.getLeague().getId(), viewerUserId);
        return eventRepository.findBySeasonId(seasonId).stream()
                .map(e -> getEventResponse(e.getId(), viewerUserId))
                .toList();
    }

    @Transactional
    public SessionResponse uploadResults(Long sessionId, Long actorUserId, SessionResultsRequest request) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found"));

        Long leagueId = session.getEvent().getSeason().getLeague().getId();
        leagueService.verifyAdminAccess(actorUserId, leagueId);
        User uploader = userService.getUserById(actorUserId);

        cascadeDeletionService.deleteResultsForSession(sessionId);

        SessionResultSet resultSet = SessionResultSet.builder()
                .session(session)
                .uploadedBy(uploader)
                .build();
        SessionResultSet savedSet = sessionResultSetRepository.save(resultSet);

        List<SessionResultEntry> entries = new ArrayList<>();
        for (SessionResultsRequest.ResultEntryItem item : request.getEntries()) {
            LeagueMember member = leagueMemberRepository.findById(item.getLeagueMemberId())
                    .orElseThrow(() -> new ResourceNotFoundException("League member not found"));
            if (!member.getLeague().getId().equals(leagueId)) {
                throw new IllegalArgumentException("Driver does not belong to this league");
            }
            if (member.getStatus() != MemberStatus.APPROVED) {
                throw new IllegalArgumentException("Only approved drivers can appear in results");
            }
            if (!member.isDriver()) {
                throw new IllegalArgumentException("Only drivers can appear in results");
            }

            SessionResultEntry entry = SessionResultEntry.builder()
                    .resultSet(savedSet)
                    .leagueMember(member)
                    .position(item.getPosition())
                    .fastestLap(item.getFastestLap())
                    .interval(item.getInterval())
                    .build();
            entries.add(sessionResultEntryRepository.save(entry));
        }

        entries.sort((a, b) -> Integer.compare(a.getPosition(), b.getPosition()));
        return SessionResponse.fromEntity(session, savedSet, entries);
    }

    private static Integer normalizePositive(Integer value) {
        return value != null && value > 0 ? value : null;
    }

    private static void validateSessionLength(SessionType type, Integer durationMinutes, Integer lapCount) {
        if (type == SessionType.RACE) {
            boolean hasDuration = durationMinutes != null;
            boolean hasLaps = lapCount != null;
            if (hasDuration == hasLaps) {
                throw new IllegalArgumentException(
                        "Race sessions require exactly one of: duration in minutes, or lap count");
            }
            return;
        }
        if (durationMinutes == null) {
            throw new IllegalArgumentException("This session type requires a duration in minutes");
        }
        if (lapCount != null) {
            throw new IllegalArgumentException("Only race sessions can use a lap count");
        }
    }
}
