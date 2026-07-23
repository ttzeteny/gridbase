package com.example.backend.service;

import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.dto.request.UserUpdateRequest;
import com.example.backend.exception.EmailAlreadyInUseException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.exception.UsernameAlreadyInUseException;
import com.example.backend.model.League;
import com.example.backend.model.LeagueMember;
import com.example.backend.model.SessionResultSet;
import com.example.backend.model.User;
import com.example.backend.repository.LeagueMemberRepository;
import com.example.backend.repository.LeagueMessageRepository;
import com.example.backend.repository.LeagueRepository;
import com.example.backend.repository.SessionResultSetRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;
    private final CascadeDeletionService cascadeDeletionService;
    private final LeagueRepository leagueRepository;
    private final LeagueMemberRepository leagueMemberRepository;
    private final LeagueMessageRepository leagueMessageRepository;
    private final SessionResultSetRepository sessionResultSetRepository;

    public User createUser(UserRegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new EmailAlreadyInUseException();
        }
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new UsernameAlreadyInUseException();
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        return userRepository.save(user);
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<User> searchUsers(String query) {
        if (query == null || query.isBlank()) {
            return List.of();
        }
        String q = query.trim();
        return userRepository.findByUsernameContainingIgnoreCaseOrEmailContainingIgnoreCase(q, q)
                .stream()
                .limit(20)
                .toList();
    }

    @Transactional
    public User updateProfile(Long userId, UserUpdateRequest request) {
        User user = getUserById(userId);

        if (request.getUsername() != null) {
            String newUsername = request.getUsername().trim();
            if (newUsername.length() < 3 || newUsername.length() > 50) {
                throw new IllegalArgumentException("Username must be between 3 and 50 characters");
            }
            if (!newUsername.equals(user.getUsername())) {
                if (userRepository.findByUsername(newUsername).isPresent()) {
                    throw new UsernameAlreadyInUseException();
                }
                user.setUsername(newUsername);
            }
        }

        if (request.getNationality() != null) {
            user.setNationality(request.getNationality().isBlank() ? null : request.getNationality().trim());
        }
        return userRepository.save(user);
    }

    @Transactional
    public User updateAvatar(Long userId, MultipartFile file) {
        User user = getUserById(userId);
        String previousUrl = user.getAvatarUrl();
        String url = fileStorageService.storeAvatar(file);
        user.setAvatarUrl(url);
        User saved = userRepository.save(user);
        fileStorageService.deleteIfExists(previousUrl);
        return saved;
    }

    @Transactional
    public User removeAvatar(Long userId) {
        User user = getUserById(userId);
        String previousUrl = user.getAvatarUrl();
        user.setAvatarUrl(null);
        User saved = userRepository.save(user);
        fileStorageService.deleteIfExists(previousUrl);
        return saved;
    }

    @Transactional
    public void deleteAccount(Long userId) {
        User user = getUserById(userId);

        for (League league : new ArrayList<>(leagueRepository.findByOwnerId(userId))) {
            cascadeDeletionService.deleteLeague(league);
        }

        for (LeagueMember member : new ArrayList<>(leagueMemberRepository.findByUserId(userId))) {
            cascadeDeletionService.deleteMember(member);
        }

        for (SessionResultSet resultSet : sessionResultSetRepository.findByUploadedById(userId)) {
            User leagueOwner = resultSet.getSession()
                    .getEvent()
                    .getSeason()
                    .getLeague()
                    .getOwner();
            resultSet.setUploadedBy(leagueOwner);
            sessionResultSetRepository.save(resultSet);
        }
        sessionResultSetRepository.flush();

        leagueMessageRepository.deleteByToUserIdOrFromUserId(userId, userId);
        leagueMessageRepository.flush();

        String avatarUrl = user.getAvatarUrl();
        userRepository.delete(user);
        userRepository.flush();
        fileStorageService.deleteIfExists(avatarUrl);
    }
}
