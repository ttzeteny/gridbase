package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "league_members", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "league_id"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LeagueMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "league_id", nullable = false)
    private League league;

    @Column(name = "display_name")
    private String displayName;

    private String nationality;

    @Column(name = "is_admin", nullable = false)
    private boolean isAdmin = false;

    @Column(name = "is_driver", nullable = false)
    private boolean isDriver = true;

    @Column(name = "is_guest", nullable = false)
    private boolean isGuest = false;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberStatus status = MemberStatus.PENDING;

    @Column(name = "joined_at")
    private LocalDateTime joinedAt;

    @PrePersist
    protected void onJoin() {
        joinedAt = LocalDateTime.now();
    }

    public String resolveDisplayName() {
        // Registered members always follow the live account username.
        // displayName is only authoritative for guest drivers.
        if (!isGuest && user != null) {
            return user.getUsername();
        }
        if (displayName != null && !displayName.isBlank()) {
            return displayName;
        }
        if (user != null) {
            return user.getUsername();
        }
        return "Unknown";
    }

    public String resolveAvatarUrl() {
        if (user != null) {
            return user.getAvatarUrl();
        }
        return null;
    }

    public String resolveNationality() {
        if (nationality != null && !nationality.isBlank()) {
            return nationality;
        }
        if (user != null) {
            return user.getNationality();
        }
        return null;
    }
}
