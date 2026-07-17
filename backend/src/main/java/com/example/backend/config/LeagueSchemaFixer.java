package com.example.backend.config;

import com.example.backend.model.LeagueType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.stream.Collectors;

/**
 * Fixes league/league_members schema drift that Hibernate ddl-auto=update cannot repair:
 * - league_members.user_id used to be required, but guest drivers are stored with a null user.
 * - leagues_type_check was generated from an older, shorter LeagueType enum and rejects new values
 *   (e.g. IRACING, LMU, GT7, AC_EVO, F1_25, F1_26, TRACKDAY) added since.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
@Slf4j
public class LeagueSchemaFixer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        jdbcTemplate.execute("ALTER TABLE league_members ALTER COLUMN user_id DROP NOT NULL");

        jdbcTemplate.execute("ALTER TABLE leagues DROP CONSTRAINT IF EXISTS leagues_type_check");
        String allowedTypes = Arrays.stream(LeagueType.values())
                .map(t -> "'" + t.name() + "'")
                .collect(Collectors.joining(", "));
        jdbcTemplate.execute(
                "ALTER TABLE leagues ADD CONSTRAINT leagues_type_check CHECK (type IN (" + allowedTypes + "))");

        log.info("League schema check complete (user_id nullable, type check refreshed for {} types)",
                LeagueType.values().length);
    }
}
