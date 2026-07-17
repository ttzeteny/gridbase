package com.example.backend.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Makes track schema changes safe for existing Neon/Postgres rows.
 * Hibernate ddl-auto cannot add NOT NULL columns without a default when the table already has data.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
@Slf4j
public class TrackSchemaFixer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        jdbcTemplate.execute("ALTER TABLE tracks ADD COLUMN IF NOT EXISTS platform varchar(32)");

        Boolean hasCatalog = jdbcTemplate.queryForObject(
                """
                SELECT EXISTS (
                  SELECT 1 FROM information_schema.columns
                  WHERE table_schema = 'public'
                    AND table_name = 'tracks'
                    AND column_name = 'is_catalog'
                )
                """,
                Boolean.class);

        if (Boolean.FALSE.equals(hasCatalog)) {
            jdbcTemplate.execute(
                    "ALTER TABLE tracks ADD COLUMN is_catalog boolean NOT NULL DEFAULT false");
            log.info("Added tracks.is_catalog with default false");
        } else {
            jdbcTemplate.execute("UPDATE tracks SET is_catalog = false WHERE is_catalog IS NULL");
            jdbcTemplate.execute("ALTER TABLE tracks ALTER COLUMN is_catalog SET DEFAULT false");
            jdbcTemplate.execute("ALTER TABLE tracks ALTER COLUMN is_catalog SET NOT NULL");
        }

        // Remove MULTI placeholder tracks that leaked into every platform picker
        int removed = jdbcTemplate.update(
                """
                DELETE FROM tracks
                WHERE is_catalog = true
                  AND platform = 'MULTI'
                  AND name IN ('Custom / Local Kart Track', 'Indoor Kart Circuit')
                """);
        if (removed > 0) {
            log.info("Removed {} MULTI placeholder catalog tracks", removed);
        }
    }
}
