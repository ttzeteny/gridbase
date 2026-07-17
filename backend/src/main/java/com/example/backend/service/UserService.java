package com.example.backend.service;

import com.example.backend.dto.request.UserRegisterRequest;
import com.example.backend.dto.request.UserUpdateRequest;
import com.example.backend.exception.EmailAlreadyInUseException;
import com.example.backend.exception.ResourceNotFoundException;
import com.example.backend.exception.UsernameAlreadyInUseException;
import com.example.backend.model.User;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;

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
        if (request.getNationality() != null) {
            user.setNationality(request.getNationality().isBlank() ? null : request.getNationality().trim());
        }
        return userRepository.save(user);
    }

    @Transactional
    public User updateAvatar(Long userId, MultipartFile file) {
        User user = getUserById(userId);
        String url = fileStorageService.storeAvatar(file);
        user.setAvatarUrl(url);
        return userRepository.save(user);
    }
}
