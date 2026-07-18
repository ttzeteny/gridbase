package com.example.backend.service;

import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final String mailHost;
    private final String mailUsername;
    private final String mailFrom;
    private final String frontendUrl;

    public EmailService(
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${spring.mail.host:}") String mailHost,
            @Value("${spring.mail.username:}") String mailUsername,
            @Value("${app.mail.from:}") String mailFrom,
            @Value("${app.frontend-url}") String frontendUrl) {
        this.mailSenderProvider = mailSenderProvider;
        this.mailHost = mailHost == null ? "" : mailHost.trim();
        this.mailUsername = mailUsername == null ? "" : mailUsername.trim();
        this.mailFrom = mailFrom == null ? "" : mailFrom.trim();
        this.frontendUrl = trimTrailingSlash(frontendUrl);
    }

    public boolean isMailConfigured() {
        return !mailHost.isBlank();
    }

    public void sendVerificationEmail(String toEmail, String username, String rawToken) {
        String link = frontendUrl + "/verify-email?token=" + rawToken;
        String subject = "Verify your GridBase account";
        String body = """
                Hi %s,

                Thanks for signing up for GridBase.

                Click the link below to verify your email (expires in 24 hours):
                %s

                If you did not create this account, you can ignore this email.
                """.formatted(username, link);
        send(toEmail, subject, body, link);
    }

    public void sendPasswordResetEmail(String toEmail, String username, String rawToken) {
        String link = frontendUrl + "/reset-password?token=" + rawToken;
        String subject = "Reset your GridBase password";
        String body = """
                Hi %s,

                We received a request to reset your GridBase password.

                Click the link below to choose a new password (expires in 1 hour):
                %s

                If you did not request this, you can ignore this email.
                """.formatted(username, link);
        send(toEmail, subject, body, link);
    }

    public void sendWelcomeEmail(String toEmail, String username) {
        String subject = "Welcome to GridBase";
        String body = """
                Hi %s,

                Your email is verified — welcome to GridBase.

                You can sign in and start discovering or creating leagues:
                %s/login

                See you on the grid.
                """.formatted(username, frontendUrl);
        send(toEmail, subject, body, null);
    }

    private void send(String toEmail, String subject, String textBody, String consoleLink) {
        if (!isMailConfigured()) {
            log.warn(
                    "Mail not configured (MAIL_HOST empty). Email to {} — subject: {}{}",
                    toEmail,
                    subject,
                    consoleLink != null ? "\n>>> LINK: " + consoleLink : "");
            return;
        }

        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.error("JavaMailSender bean missing; cannot send email to {}", toEmail);
            if (consoleLink != null) {
                log.warn(">>> LINK: {}", consoleLink);
            }
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(textBody, false);
            if (!mailFrom.isBlank()) {
                helper.setFrom(mailFrom);
            } else if (!mailUsername.isBlank()) {
                helper.setFrom(mailUsername);
            } else {
                helper.setFrom("noreply@localhost");
            }
            mailSender.send(message);
            log.info("Sent email to {} ({})", toEmail, subject);
        } catch (Exception ex) {
            log.error("Failed to send email to {}: {}", toEmail, ex.getMessage(), ex);
            if (consoleLink != null) {
                log.warn("Falling back to console link for {}: {}", toEmail, consoleLink);
                return;
            }
            throw new IllegalStateException("Failed to send email. Please try again later.");
        }
    }

    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) {
            return "http://localhost:5173";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url.trim();
    }
}
