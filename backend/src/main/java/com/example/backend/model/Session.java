package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sessions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SessionType type;

    @Column(name = "starts_at", nullable = false)
    private LocalDateTime startsAt;

    /** Timed session length in minutes. Used for practice/quali, or timed races. */
    @Column(name = "duration_minutes")
    private Integer durationMinutes;

    /** Lap-count race distance. Only used for RACE when not timed. */
    @Column(name = "lap_count")
    private Integer lapCount;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;
}
