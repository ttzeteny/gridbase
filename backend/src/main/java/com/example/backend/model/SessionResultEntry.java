package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "session_result_entries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SessionResultEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "result_set_id", nullable = false)
    private SessionResultSet resultSet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "league_member_id", nullable = false)
    private LeagueMember leagueMember;

    @Column(nullable = false)
    private int position;

    @Column(name = "fastest_lap")
    private String fastestLap;

    private String interval;
}
