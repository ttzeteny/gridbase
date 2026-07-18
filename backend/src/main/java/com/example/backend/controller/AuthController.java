package com.example.backend.controller;

import com.example.backend.dto.request.EmailRequest;
import com.example.backend.dto.request.LoginRequest;
import com.example.backend.dto.request.ResetPasswordRequest;
import com.example.backend.dto.request.TokenRequest;
import com.example.backend.dto.request.UserRegisterRequest;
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
        authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(MessageResponse.builder()
                .message("Account created. Check your email for a verification link.")
                .build());
    }

    @PostMapping("/verify-email")
    public ResponseEntity<AuthResponse> verifyEmail(@Valid @RequestBody TokenRequest request) {
        User user = authService.verifyEmail(request.getToken());
        return ResponseEntity.ok(toAuthResponse(user));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<MessageResponse> resendVerification(@Valid @RequestBody EmailRequest request) {
        authService.resendVerification(request.getEmail());
        return ResponseEntity.ok(MessageResponse.builder()
                .message("If that email needs verification, we sent a new link.")
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userDetailsService.loadUserEntityByEmail(authentication.getName());
        authService.ensureEmailVerified(user);

        return ResponseEntity.ok(toAuthResponse(user));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody EmailRequest request) {
        authService.forgotPassword(request.getEmail());
        return ResponseEntity.ok(MessageResponse.builder()
                .message("If an account exists for that email, we sent a reset link.")
                .build());
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(MessageResponse.builder()
                .message("Password updated. You can log in with your new password.")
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
