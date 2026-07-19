package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "leagues")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class League {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LeagueType type;

    /** Free-text label when type is CUSTOM. */
    @Column(name = "custom_type_label")
    private String customTypeLabel;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(name = "is_public", nullable = false)
    private boolean isPublic = true;

    @Column(name = "discord_url")
    private String discordUrl;

    @Column(name = "contact_email")
    private String contactEmail;

    @Column(columnDefinition = "TEXT", name = "join_instructions")
    private String joinInstructions;

    @Column(name = "image_url")
    private String imageUrl;

    /** Bonus points for fastest lap in a RACE session; null or 0 = disabled. */
    @Column(name = "fastest_lap_bonus")
    private Integer fastestLapBonus;

    @OneToMany(mappedBy = "league", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("position ASC")
    @Builder.Default
    private List<PointAllocation> pointAllocations = new ArrayList<>();

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}