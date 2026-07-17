package com.example.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tracks", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"name", "platform"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Track {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String location;

    private Integer lengthInMeters;

    /** Platform code matching league types, e.g. IRACING, ACC, MULTI. */
    @Column(length = 32)
    private String platform;

    /** Default false so Hibernate can add the column on tables that already have rows. */
    @Column(name = "is_catalog", nullable = false, columnDefinition = "boolean not null default false")
    @Builder.Default
    private boolean isCatalog = false;
}
