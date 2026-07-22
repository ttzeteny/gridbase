package com.example.backend.service;

import com.example.backend.exception.MailDeliveryException;
import com.example.backend.model.User;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Value("${app.mail.from}")
    private String fromAddress;

    public void sendVerificationEmail(User user, String rawToken) {
        String link = trimTrailingSlash(frontendUrl) + "/verify-email?token=" + rawToken;
        String subject = "Verify your GridBase account";
        String body = """
                Hi %s,

                Thanks for signing up for GridBase. Please verify your email by opening this link:

                %s

                This link expires in 24 hours. If you did not create an account, you can ignore this email.
                """.formatted(user.getUsername(), link);
        send(user.getEmail(), subject, body);
    }

    public void sendPasswordResetEmail(User user, String rawToken) {
        String link = trimTrailingSlash(frontendUrl) + "/reset-password?token=" + rawToken;
        String subject = "Reset your GridBase password";
        String body = """
                Hi %s,

                We received a request to reset your GridBase password. Open this link to choose a new password:

                %s

                This link expires in 1 hour. If you did not request a reset, you can ignore this email.
                """.formatted(user.getUsername(), link);
        send(user.getEmail(), subject, body);
    }

    private void send(String to, String subject, String textBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(fromAddress);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(textBody, false);
            mailSender.send(message);
        } catch (MessagingException | RuntimeException ex) {
            log.error("Failed to send email to {}", to, ex);
            throw new MailDeliveryException(
                    "We could not send the email. Please try again or use resend verification.",
                    ex);
        }
    }

    private static String trimTrailingSlash(String url) {
        if (url == null || url.isBlank()) {
            return "";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
