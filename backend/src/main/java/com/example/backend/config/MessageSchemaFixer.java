package com.example.backend.config;

import com.example.backend.model.MessageType;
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
 * Fixes league_messages schema drift that Hibernate ddl-auto=update cannot repair:
 * - from_user_id used to be required; GridBase system messages store null.
 * - league_messages_type_check was generated from an older MessageType enum and rejects
 *   APPLICATION_SENT / APPLICATION_APPROVED / APPLICATION_REJECTED.
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
@RequiredArgsConstructor
@Slf4j
public class MessageSchemaFixer implements ApplicationRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(ApplicationArguments args) {
        jdbcTemplate.execute("ALTER TABLE league_messages ALTER COLUMN from_user_id DROP NOT NULL");

        jdbcTemplate.execute("ALTER TABLE league_messages DROP CONSTRAINT IF EXISTS league_messages_type_check");
        String allowedTypes = Arrays.stream(MessageType.values())
                .map(t -> "'" + t.name() + "'")
                .collect(Collectors.joining(", "));
        jdbcTemplate.execute(
                "ALTER TABLE league_messages ADD CONSTRAINT league_messages_type_check CHECK (type IN ("
                        + allowedTypes + "))");

        log.info("Message schema check complete (from_user_id nullable, type check refreshed for {} types)",
                MessageType.values().length);
    }
}
