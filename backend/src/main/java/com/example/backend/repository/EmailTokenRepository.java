package com.example.backend.repository;

import com.example.backend.model.EmailToken;
import com.example.backend.model.EmailTokenType;
import com.example.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface EmailTokenRepository extends JpaRepository<EmailToken, Long> {

    Optional<EmailToken> findByTokenHashAndType(String tokenHash, EmailTokenType type);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("delete from EmailToken t where t.user = :user and t.type = :type")
    void deleteByUserAndType(@Param("user") User user, @Param("type") EmailTokenType type);
}
