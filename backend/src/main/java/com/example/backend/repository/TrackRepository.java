package com.example.backend.repository;

import com.example.backend.model.Track;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TrackRepository extends JpaRepository<Track, Long> {
    List<Track> findByNameIgnoreCase(String name);

    Optional<Track> findByNameIgnoreCaseAndPlatform(String name, String platform);

    long countByIsCatalogTrue();

    @Query("""
            SELECT t FROM Track t
            WHERE t.isCatalog = true
              AND (:q IS NULL OR :q = '' OR LOWER(t.name) LIKE LOWER(CONCAT('%', CAST(:q AS string), '%')))
              AND (:platform IS NULL OR :platform = '' OR t.platform = :platform)
            ORDER BY t.name ASC
            """)
    List<Track> searchCatalog(@Param("q") String q, @Param("platform") String platform);
}
