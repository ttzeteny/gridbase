package com.example.backend.service;

import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.model.MemberStatus;
import com.example.backend.model.User;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeagueService {

    private final LeagueRepository leagueRepository;
    private final LeagueMemberRepository leagueMemberRepository;
    private final UserService userService;

    public List<League> getPublicLeagues() {
        return leagueRepository.findByIsPublicTrue();
    }

    public League getLeagueById(Long id) {
        return leagueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("League not found"));
    }

    public League getPublicLeagueById(Long id) {
        League league = getLeagueById(id);
        if (!league.isPublic()) {
            throw new ResourceNotFoundException("League not found");
        }
        return league;
    }

    @Transactional
    public League createLeague(Long ownerId, League leagueData) {
        User owner = userService.getUserById(ownerId);
        leagueData.setOwner(owner);

        League savedLeague = leagueRepository.save(leagueData);

        LeagueMember ownerMembership = LeagueMember.builder()
                .user(owner)
                .league(savedLeague)
                .isAdmin(true)
                .isDriver(true)
                .status(MemberStatus.APPROVED)
                .build();

        leagueMemberRepository.save(ownerMembership);

        return savedLeague;
    }
}
