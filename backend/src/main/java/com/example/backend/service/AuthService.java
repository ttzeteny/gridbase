package com.example.backend.service;

import com.example.backend.dto.request.ForgotPasswordRequest;
import com.example.backend.dto.request.ResetPasswordRequest;
import com.example.backend.dto.request.ResendVerificationRequest;
import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.dto.request.VerifyEmailRequest;
import com.example.backend.exception.EmailAlreadyInUseException;
import com.example.backend.exception.EmailNotVerifiedException;
import com.example.backend.exception.UsernameAlreadyInUseException;
import com.example.backend.model.EmailToken;
import com.example.backend.model.EmailTokenType;
import com.example.backend.model.User;
import com.example.backend.repository.EmailTokenRepository;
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
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final EmailTokenRepository emailTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    @Value("${app.mail.verify-token-expiry-hours}")
    private long verifyTokenExpiryHours;

    @Value("${app.mail.reset-token-expiry-hours}")
    private long resetTokenExpiryHours;

    public record RegistrationResult(User user, String rawVerificationToken) {}

    @Transactional
    public RegistrationResult register(UserRegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail().trim().toLowerCase()).isPresent()) {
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

        user = userRepository.save(user);
        String rawToken = createToken(user, EmailTokenType.EMAIL_VERIFICATION, verifyTokenExpiryHours);
        return new RegistrationResult(user, rawToken);
    }

    public void sendVerificationEmail(User user, String rawToken) {
        emailService.sendVerificationEmail(user, rawToken);
    }

    public void assertEmailVerified(User user) {
        if (!user.isEmailVerified()) {
            throw new EmailNotVerifiedException();
        }
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {
        EmailToken token = requireValidToken(request.getToken(), EmailTokenType.EMAIL_VERIFICATION);
        User user = token.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);
        emailTokenRepository.deleteByUserAndType(user, EmailTokenType.EMAIL_VERIFICATION);
    }

    /**
     * Always succeeds with the same outcome from the caller's perspective.
     * Sends mail only when an unverified account exists.
     */
    @Transactional
    public void resendVerification(ResendVerificationRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Optional<User> maybeUser = userRepository.findByEmail(email);
        if (maybeUser.isEmpty()) {
            return;
        }
        User user = maybeUser.get();
        if (user.isEmailVerified()) {
            return;
        }
        String rawToken = createToken(user, EmailTokenType.EMAIL_VERIFICATION, verifyTokenExpiryHours);
        emailService.sendVerificationEmail(user, rawToken);
    }

    /**
     * Always succeeds with the same outcome from the caller's perspective.
     * Sends mail only when an account exists.
     */
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Optional<User> maybeUser = userRepository.findByEmail(email);
        if (maybeUser.isEmpty()) {
            return;
        }
        User user = maybeUser.get();
        String rawToken = createToken(user, EmailTokenType.PASSWORD_RESET, resetTokenExpiryHours);
        emailService.sendPasswordResetEmail(user, rawToken);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        EmailToken token = requireValidToken(request.getToken(), EmailTokenType.PASSWORD_RESET);
        User user = token.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        emailTokenRepository.deleteByUserAndType(user, EmailTokenType.PASSWORD_RESET);
    }

    private String createToken(User user, EmailTokenType type, long expiryHours) {
        emailTokenRepository.deleteByUserAndType(user, type);

        String rawToken = generateRawToken();
        EmailToken token = EmailToken.builder()
                .user(user)
                .tokenHash(hashToken(rawToken))
                .type(type)
                .expiresAt(Instant.now().plus(expiryHours, ChronoUnit.HOURS))
                .build();
        emailTokenRepository.save(token);
        return rawToken;
    }

    private EmailToken requireValidToken(String rawToken, EmailTokenType type) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException("Invalid or expired token.");
        }
        EmailToken token = emailTokenRepository.findByTokenHashAndType(hashToken(rawToken.trim()), type)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired token."));

        if (token.getUsedAt() != null || token.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Invalid or expired token.");
        }
        return token;
    }

    private static String generateRawToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String hashToken(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
