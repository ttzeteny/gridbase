package com.example.backend.service;

import com.example.backend.dto.request.ResetPasswordRequest;
import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.exception.EmailAlreadyInUseException;
import com.example.backend.exception.EmailNotVerifiedException;
import com.example.backend.exception.InvalidTokenException;
import com.example.backend.exception.UsernameAlreadyInUseException;
import com.example.backend.model.EmailVerificationToken;
import com.example.backend.model.PasswordResetToken;
import com.example.backend.model.User;
import com.example.backend.repository.EmailVerificationTokenRepository;
import com.example.backend.repository.PasswordResetTokenRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final EmailVerificationTokenRepository verificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.mail.verification-expiration-hours:24}")
    private long verificationExpirationHours;

    @Value("${app.mail.reset-expiration-hours:1}")
    private long resetExpirationHours;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public User register(UserRegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new EmailAlreadyInUseException();
        }
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new UsernameAlreadyInUseException();
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail().trim().toLowerCase())
                .password(passwordEncoder.encode(request.getPassword()))
                .emailVerified(false)
                .build();

        User saved = userRepository.save(user);
        issueVerificationEmail(saved);
        return saved;
    }

    @Transactional
    public User verifyEmail(String rawToken) {
        EmailVerificationToken token = verificationTokenRepository.findByTokenHash(hashToken(rawToken))
                .orElseThrow(() -> new InvalidTokenException("Invalid or expired verification link."));

        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new InvalidTokenException("Invalid or expired verification link.");
        }

        User user = token.getUser();
        user.setEmailVerified(true);
        token.setUsedAt(Instant.now());
        verificationTokenRepository.deleteByUser(user);

        User saved = userRepository.save(user);
        try {
            emailService.sendWelcomeEmail(saved.getEmail(), saved.getUsername());
        } catch (Exception ex) {
            // Verification already succeeded; welcome mail is best-effort.
        }
        return saved;
    }

    @Transactional
    public void resendVerification(String email) {
        userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
            if (!user.isEmailVerified()) {
                issueVerificationEmail(user);
            }
        });
    }

    public void ensureEmailVerified(User user) {
        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException();
        }
    }

    @Transactional
    public void forgotPassword(String email) {
        userRepository.findByEmail(email.trim().toLowerCase()).ifPresent(user -> {
            if (!user.isEmailVerified()) {
                return;
            }
            passwordResetTokenRepository.deleteByUser(user);
            String rawToken = generateRawToken();
            PasswordResetToken token = PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(hashToken(rawToken))
                    .expiresAt(Instant.now().plus(resetExpirationHours, ChronoUnit.HOURS))
                    .build();
            passwordResetTokenRepository.save(token);
            emailService.sendPasswordResetEmail(user.getEmail(), user.getUsername(), rawToken);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken token = passwordResetTokenRepository.findByTokenHash(hashToken(request.getToken()))
                .orElseThrow(() -> new InvalidTokenException("Invalid or expired reset link."));

        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new InvalidTokenException("Invalid or expired reset link.");
        }

        User user = token.getUser();
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        token.setUsedAt(Instant.now());
        passwordResetTokenRepository.deleteByUser(user);
        userRepository.save(user);
    }

    private void issueVerificationEmail(User user) {
        verificationTokenRepository.deleteByUser(user);
        String rawToken = generateRawToken();
        EmailVerificationToken token = EmailVerificationToken.builder()
                .user(user)
                .tokenHash(hashToken(rawToken))
                .expiresAt(Instant.now().plus(verificationExpirationHours, ChronoUnit.HOURS))
                .build();
        verificationTokenRepository.save(token);
        emailService.sendVerificationEmail(user.getEmail(), user.getUsername(), rawToken);
    }

    private String generateRawToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
