package com.example.backend.controller;

import com.example.backend.dto.request.ForgotPasswordRequest;
import com.example.backend.dto.request.LoginRequest;
import com.example.backend.dto.request.ResetPasswordRequest;
import com.example.backend.dto.request.ResendVerificationRequest;
import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.dto.request.VerifyEmailRequest;
import com.example.backend.dto.response.AuthResponse;
import com.example.backend.dto.response.MessageResponse;
import com.example.backend.dto.response.UserResponse;
import com.example.backend.model.User;
import com.example.backend.security.JwtService;
import com.example.backend.security.SecurityUtils;
import com.example.backend.security.UserDetailsServiceImpl;
import com.example.backend.service.AuthService;
import com.example.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final AuthService authService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsServiceImpl userDetailsService;

    @PostMapping("/register")
    public ResponseEntity<MessageResponse> register(@Valid @RequestBody UserRegisterRequest request) {
        AuthService.RegistrationResult result = authService.register(request);
        authService.sendVerificationEmail(result.user(), result.rawVerificationToken());
        return ResponseEntity.status(HttpStatus.CREATED).body(MessageResponse.builder()
                .message("Account created. Check your email to verify your account.")
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userDetailsService.loadUserEntityByEmail(authentication.getName());
        authService.assertEmailVerified(user);

        return ResponseEntity.ok(toAuthResponse(user));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<MessageResponse> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        authService.verifyEmail(request);
        return ResponseEntity.ok(MessageResponse.builder()
                .message("Email verified. You can log in now.")
                .build());
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<MessageResponse> resendVerification(
            @Valid @RequestBody ResendVerificationRequest request) {
        authService.resendVerification(request);
        return ResponseEntity.ok(MessageResponse.builder()
                .message("If an account needs verification, a new email has been sent.")
                .build());
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(MessageResponse.builder()
                .message("If an account exists for that email, a reset link has been sent.")
                .build());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(MessageResponse.builder()
                .message("Password updated. You can log in now.")
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me() {
        String email = SecurityUtils.getCurrentUserEmail();
        User user = userService.getUserByEmail(email);
        return ResponseEntity.ok(UserResponse.fromEntity(user));
    }

    private AuthResponse toAuthResponse(User user) {
        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .user(UserResponse.fromEntity(user))
                .build();
    }
}
