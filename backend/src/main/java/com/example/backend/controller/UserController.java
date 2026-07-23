package com.example.backend.controller;

import com.example.backend.dto.request.UserUpdateRequest;
import com.example.backend.dto.response.UserResponse;
import com.example.backend.security.SecurityUtils;
import com.example.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    private Long getCurrentUserId() {
        return userService.getUserByEmail(SecurityUtils.getCurrentUserEmail()).getId();
    }

    @GetMapping("/search")
    public ResponseEntity<List<UserResponse>> search(@RequestParam("q") String q) {
        List<UserResponse> users = userService.searchUsers(q).stream()
                .map(UserResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(users);
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateMe(@Valid @RequestBody UserUpdateRequest request) {
        return ResponseEntity.ok(UserResponse.fromEntity(
                userService.updateProfile(getCurrentUserId(), request)));
    }

    @PostMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponse> uploadAvatar(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(UserResponse.fromEntity(
                userService.updateAvatar(getCurrentUserId(), file)));
    }

    @DeleteMapping("/me/avatar")
    public ResponseEntity<UserResponse> removeAvatar() {
        return ResponseEntity.ok(UserResponse.fromEntity(
                userService.removeAvatar(getCurrentUserId())));
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteMe() {
        userService.deleteAccount(getCurrentUserId());
        return ResponseEntity.noContent().build();
    }
}
