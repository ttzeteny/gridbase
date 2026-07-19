package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "point_allocations",
        uniqueConstraints = @UniqueConstraint(columnNames = {"league_id", "position"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PointAllocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "league_id", nullable = false)
    private League league;

    @Column(nullable = false)
    private int position;

    @Column(nullable = false)
    private int points;
}
