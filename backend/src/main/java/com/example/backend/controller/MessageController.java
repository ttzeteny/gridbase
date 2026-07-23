package com.example.backend.controller;

import com.example.backend.dto.response.LeagueMessageResponse;
import com.example.backend.dto.response.UnreadCountResponse;
import com.example.backend.security.SecurityUtils;
import com.example.backend.service.LeagueMessageService;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final LeagueMessageService leagueMessageService;
    private final UserService userService;

    private Long getCurrentUserId() {
        return userService.getUserByEmail(SecurityUtils.getCurrentUserEmail()).getId();
    }

    @GetMapping
    public ResponseEntity<List<LeagueMessageResponse>> getInbox() {
        List<LeagueMessageResponse> messages = leagueMessageService.getInbox(getCurrentUserId()).stream()
                .map(LeagueMessageResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(messages);
    }

    @GetMapping("/unread-count")
    public ResponseEntity<UnreadCountResponse> getUnreadCount() {
        return ResponseEntity.ok(new UnreadCountResponse(
                leagueMessageService.countUnread(getCurrentUserId())));
    }

    @PostMapping("/{messageId}/read")
    public ResponseEntity<LeagueMessageResponse> markRead(@PathVariable Long messageId) {
        return ResponseEntity.ok(LeagueMessageResponse.fromEntity(
                leagueMessageService.markRead(getCurrentUserId(), messageId)));
    }

    @PostMapping("/{messageId}/accept")
    public ResponseEntity<LeagueMessageResponse> accept(@PathVariable Long messageId) {
        return ResponseEntity.ok(LeagueMessageResponse.fromEntity(
                leagueMessageService.acceptInvite(getCurrentUserId(), messageId)));
    }

    @PostMapping("/{messageId}/decline")
    public ResponseEntity<LeagueMessageResponse> decline(@PathVariable Long messageId) {
        return ResponseEntity.ok(LeagueMessageResponse.fromEntity(
                leagueMessageService.declineInvite(getCurrentUserId(), messageId)));
    }

    @PostMapping("/{messageId}/dismiss")
    public ResponseEntity<LeagueMessageResponse> dismiss(@PathVariable Long messageId) {
        return ResponseEntity.ok(LeagueMessageResponse.fromEntity(
                leagueMessageService.dismiss(getCurrentUserId(), messageId)));
    }
}
